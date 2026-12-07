'use strict';
/* Acquisition of external documents. Only registry entries with ingestion "permitted" (open access,
   with a recorded licence that allows reuse) are fetched; nothing else is ever downloaded. The
   fetcher identifies itself generically, honours robots.txt, waits between requests to a host,
   never retries a refusal or a challenge page, and never fetches the hosts that restrict automated
   access. Each file is checksummed; an unchanged file is not processed again.

   Before a document enters the knowledge base it is screened:
     - protective markings (restricted, official-sensitive, law enforcement sensitive and the like):
       held for a person to review, never indexed automatically
     - instruction-like text aimed at an AI assistant (prompt injection): held for review
     - too little text (a scanned PDF needing OCR) or a title that does not match the registry:
       recorded as failed, for a person to check
   Accepted documents are written to RAG_DATA_DIR/processed/<id>.json; held ones to review/<id>.json. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Registry = require('../registry');
const Extract = require('./extract');
const { chunkSections } = require('./chunk');
const { suspicious } = require('../search/assemble');
const { tokens } = require('../search/text');

const UA = 'kb-acquire/2.0';
const MAX_BYTES = 80 * 1024 * 1024;
const GAP_MS = 1500;
const MARKINGS = /\b(LAW ENFORCEMENT SENSITIVE|FOR OFFICIAL USE ONLY|OFFICIAL[- ]SENSITIVE|NOT FOR PUBLIC (RELEASE|DISTRIBUTION)|RESTRICTED DISTRIBUTION|CONTROLLED UNCLASSIFIED INFORMATION|\bCUI\b|SECRET\b|CONFIDENTIAL\b(?! (informant|source)s? (is|are)))/;
const MARKINGS_AR = /(سري للغاية|سري|محظور النشر|للاستخدام الرسمي فقط|مقيد التداول)/;

const lastHit = new Map(), robotsCache = new Map();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function polite(host) { const t = lastHit.get(host) || 0, wait = t + GAP_MS - Date.now(); if (wait > 0) await sleep(wait); lastHit.set(host, Date.now()); }

async function fetchWithTimeout(url, opts = {}, ms = 60e3) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, { redirect: 'follow', ...opts, signal: ac.signal, headers: { 'User-Agent': UA, Accept: 'application/pdf,text/html;q=0.9,*/*;q=0.5', ...(opts.headers || {}) } }); }
  finally { clearTimeout(t); }
}

/* redirects are followed one hop at a time so that a hop to a sign-in or cookie gate, to a host that
   restricts automated access, or to a path its robots.txt disallows is recognised and stopped */
const GATE = /(^|\.)(idp|login|signin|sso|auth)\.|\/(authorize|login|signin|sso|shibboleth|saml)\b/i;
async function follow(url, hops = 8) {
  let u = url;
  for (let i = 0; i <= hops; i++) {
    let res;
    try { res = await fetchWithTimeout(u, { redirect: 'manual' }); }
    catch (err) { err.message = `${err.name === 'AbortError' ? 'timeout' : err.message} (${new URL(u).host})`; err.name = 'FetchError'; throw err; }
    if (res.status < 300 || res.status > 399 || !res.headers.get('location')) return { res, url: u };
    const next = new URL(res.headers.get('location'), u);
    if (GATE.test(next.hostname + next.pathname)) return { gate: next.hostname };
    if (blockedHost(next.hostname)) return { refused: next.hostname };
    if (!(await allowed(next.href))) return { robots: next.hostname };
    await polite(next.host); u = next.href;
  }
  throw new Error('too many redirects');
}

/* robots.txt: the rules for "*" (and for our agent name), longest match wins */
async function allowed(u) {
  const url = new URL(u), key = url.origin;
  if (!robotsCache.has(key)) {
    let rules = [];
    try {
      await polite(url.host);
      const r = await fetchWithTimeout(`${key}/robots.txt`, {}, 15e3);
      if (r.ok) {
        let applies = false;
        for (const raw of (await r.text()).split(/\r?\n/)) {
          const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
          const [k, ...v] = line.split(':'), val = v.join(':').trim(), kk = k.trim().toLowerCase();
          if (kk === 'user-agent') applies = val === '*' || UA.toLowerCase().startsWith(val.toLowerCase());
          else if (applies && (kk === 'disallow' || kk === 'allow') && val) rules.push({ allow: kk === 'allow', path: val });
        }
      }
    } catch { rules = []; }
    robotsCache.set(key, rules);
  }
  const p = url.pathname + url.search;
  const match = robotsCache.get(key).filter(r => { const re = new RegExp('^' + r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')); return re.test(p); })
    .sort((a, b) => b.path.length - a.path.length)[0];
  return !match || match.allow;
}

/* sites that refused automated access while the registry was being verified (bot protection or
   403/429 responses): they are not contacted again, and their documents stay catalogue records */
const REFUSED = ['www.mdpi.com', 'www.fema.gov', 'hmicfrs.justiceinspectorates.gov.uk', 'www.nicb.org', 'www.insurancefraudbureau.org', 'www.eiopa.europa.eu'];
const blockedHost = h => [...Registry.NO_FETCH, ...REFUSED].some(x => h === x || h.endsWith('.' + x));

function screen(e, extracted) {
  const all = extracted.sections.map(s => s.text).join('\n');
  const head = all.slice(0, 6000) + '\n' + all.slice(-3000);
  const reasons = [];
  if (MARKINGS.test(head) || MARKINGS_AR.test(head)) reasons.push('protective marking found; a person must confirm the document is for public release');
  const sus = extracted.sections.filter(s => suspicious(s.text)).length;
  if (sus) reasons.push(`${sus} passage(s) read like instructions to an AI assistant`);
  /* title check: most of the registry title's words should appear early in the document */
  const want = new Set(tokens(e.title).filter(t => t.length > 3)), have = new Set(tokens(all.slice(0, 20000)));
  const overlap = want.size ? [...want].filter(t => have.has(t)).length / want.size : 1;
  return { hold: reasons, overlap: +overlap.toFixed(2), chars: all.length };
}

async function one(e, cfg, log, { dryRun }) {
  const url = e.download_url || e.url, u = new URL(url);
  if (blockedHost(u.hostname)) return { id: e.id, status: 'skipped', reason: 'host restricts automated access' };
  if (!(await allowed(url))) return { id: e.id, status: 'blocked', reason: 'robots.txt disallows this path' };
  if (dryRun) return { id: e.id, status: 'would-fetch', url };
  await polite(u.host);
  let hop;
  try { hop = await follow(url); } catch (err) { return { id: e.id, status: 'failed', reason: `network: ${err.name === 'AbortError' ? 'timeout' : err.message}` }; }
  if (hop.refused) return { id: e.id, status: 'skipped', reason: 'redirected to a host that restricts automated access' };
  if (hop.gate) return { id: e.id, status: 'blocked', reason: `redirected to a sign-in or cookie gate at ${hop.gate} (not bypassed)` };
  if (hop.robots) return { id: e.id, status: 'blocked', reason: `robots.txt at ${hop.robots} disallows the redirected path` };
  const res = hop.res, final = new URL(hop.url);
  if (res.status === 401 || res.status === 403 || res.status === 429) return { id: e.id, status: 'blocked', reason: `HTTP ${res.status} (access refused; not retried)` };
  if (!res.ok) return { id: e.id, status: 'failed', reason: `HTTP ${res.status}` };
  const len = Number(res.headers.get('content-length') || 0);
  if (len > MAX_BYTES) return { id: e.id, status: 'failed', reason: `file too large (${len} bytes)` };
  const buf = Buffer.from(await res.arrayBuffer());
  return processFile(e, cfg, buf, { type: res.headers.get('content-type'), sourceUrl: final.href, via: 'fetch' });
}

/* everything after the download: checksum, extraction, screening, and the processed or review file.
   Shared by the fetcher and by a person submitting a file they downloaded under its licence. */
async function processFile(e, cfg, buf, { type = '', sourceUrl, via }) {
  if (buf.length > MAX_BYTES) return { id: e.id, status: 'failed', reason: 'file too large' };
  type = String(type || '').toLowerCase();
  const isPdf = type.includes('pdf') || buf.subarray(0, 5).toString() === '%PDF-';
  const isHtml = !isPdf && (type.includes('html') || /^\s*<(!doctype|html)/i.test(buf.subarray(0, 200).toString()));
  if (isHtml && /captcha|cf-chl|challenge-platform|access denied|are you a robot/i.test(buf.subarray(0, 20000).toString())) return { id: e.id, status: 'blocked', reason: 'challenge page (not bypassed)' };
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  const ext = isPdf ? 'pdf' : isHtml ? 'html' : 'txt';
  fs.mkdirSync(cfg.rawDir, { recursive: true });
  const outFile = path.join(cfg.dataDir, 'processed', `${e.id}.json`), reviewFile = path.join(cfg.dataDir, 'review', `${e.id}.json`);
  if (fs.existsSync(outFile) && JSON.parse(fs.readFileSync(outFile, 'utf8')).doc.sourceChecksum === sha) return { id: e.id, status: 'unchanged', sha256: sha };
  /* a held file that has not changed is screened again (the screen may have been refined), not re-processed */
  if (fs.existsSync(reviewFile)) {
    const prev = JSON.parse(fs.readFileSync(reviewFile, 'utf8'));
    if (prev.doc.sourceChecksum === sha) {
      const again = screen(e, { sections: prev.chunks.map(c => ({ text: c.text })) });
      if (again.hold.length) return { id: e.id, status: 'held-for-review', reason: again.hold.join('; '), chunks: prev.chunks.length, sha256: sha };
      prev.screening = { ...prev.screening, hold: [], rescreened: new Date().toISOString() };
      fs.mkdirSync(path.dirname(outFile), { recursive: true }); fs.writeFileSync(outFile, JSON.stringify(prev)); fs.rmSync(reviewFile);
      return { id: e.id, status: 'acquired', chunks: prev.chunks.length, pages: prev.doc.pages, format: prev.doc.format, sha256: sha, note: 'released after re-screening' };
    }
  }
  fs.writeFileSync(path.join(cfg.rawDir, `${e.id}.${ext}`), buf);
  let ex;
  try { ex = isPdf ? await Extract.pdf(buf) : isHtml ? Extract.html(buf.toString('utf8'), { url: sourceUrl }) : Extract.plain(buf.toString('utf8')); }
  catch (err) { return { id: e.id, status: 'failed', reason: `extraction: ${err.message}` }; }
  const sc = screen(e, ex);
  if (sc.chars < 1200) return { id: e.id, status: 'failed', reason: isPdf ? `too little text extracted (${sc.chars} characters; a scanned PDF may need OCR)` : `the page held too little text (${sc.chars} characters): a landing, redirect or access page, not the document`, sha256: sha };
  /* a submitted file whose text does not match the registry title is held: it may be the wrong file */
  if (via === 'upload' && sc.overlap < 0.5) sc.hold.push(`the registry title's words were not found early in the file (overlap ${sc.overlap}); a person must confirm it is the right document`);
  const lang = (e.language || 'en').split(',')[0];
  const chunks = chunkSections(ex.sections, { lang }).map(c => ({ ...c, id: `ext:${e.id}#${c.ord}`, title: e.title }));
  const doc = Registry.kbDoc(e, cfg, { retrieval: 'full-text', checksum: sha, sourceChecksum: sha, sourceUrl, format: ext, pages: ex.pages, bytes: buf.length, acquired: new Date().toISOString(), acquiredBy: via, titleMatch: sc.overlap });
  const record = { doc, chunks, screening: sc };
  if (sc.hold.length) {
    fs.mkdirSync(path.dirname(reviewFile), { recursive: true }); fs.writeFileSync(reviewFile, JSON.stringify(record));
    return { id: e.id, status: 'held-for-review', reason: sc.hold.join('; '), chunks: chunks.length, pages: ex.pages, sha256: sha };
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true }); fs.writeFileSync(outFile, JSON.stringify(record));
  if (fs.existsSync(reviewFile)) fs.rmSync(reviewFile);
  return { id: e.id, status: 'acquired', chunks: chunks.length, pages: ex.pages, format: ext, bytes: buf.length, sha256: sha, titleMatch: sc.overlap, ...(sc.overlap < 0.5 ? { warning: 'title words not found early in the text; check the file' } : {}) };
}

async function run(cfg, { ids = null, log = console, dryRun = false, concurrency = 3 } = {}) {
  const reg = Registry.load(cfg);
  const todo = reg.entries.filter(e => e.ingestion === 'permitted' && e.retrieval === 'full-text' && (!ids || ids.includes(e.id)));
  const results = [], queue = [...todo];
  /* a few hosts in parallel, one request at a time per host */
  const byHost = new Map(); for (const e of queue) { const h = new URL(e.download_url || e.url).host; if (!byHost.has(h)) byHost.set(h, []); byHost.get(h).push(e); }
  const lanes = [...byHost.values()];
  await Promise.all(Array.from({ length: Math.min(concurrency, lanes.length) }, async () => {
    while (lanes.length) { const lane = lanes.shift(); for (const e of lane) { const r = await one(e, cfg, log, { dryRun }).catch(err => ({ id: e.id, status: 'failed', reason: err.message })); results.push(r); log.info('acquire', { id: r.id, status: r.status, reason: r.reason }); } }
  }));
  if (!dryRun) record(cfg, results);
  const count = results.reduce((o, r) => ((o[r.status] = (o[r.status] || 0) + 1), o), {});
  return { attempted: todo.length, count, results };
}

/* the acquisition log keeps the latest result per document; a held document stays held, and the
   review list is regenerated from the review folder */
function record(cfg, results) {
  fs.mkdirSync(cfg.dataDir, { recursive: true });
  const rdir = path.join(cfg.dataDir, 'review');
  const review = fs.existsSync(rdir) ? fs.readdirSync(rdir).filter(f => f.endsWith('.json')).map(f => { const r = JSON.parse(fs.readFileSync(path.join(rdir, f), 'utf8')); return { id: r.doc.registryId, title: r.doc.title.en, reasons: r.screening.hold }; }) : [];
  fs.writeFileSync(path.join(cfg.dataDir, 'review.json'), JSON.stringify(review, null, 1));
  const file = path.join(cfg.dataDir, 'acquisition.json');
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { results: {} };
  for (const r of results) prev.results[r.id] = { ...r, at: new Date().toISOString() };
  prev.updated = new Date().toISOString();
  fs.writeFileSync(file, JSON.stringify(prev, null, 1));
}

/* A person submits a file they downloaded themselves, under its licence, for an open document whose
   host does not serve automated clients (publisher platforms, sign-in or cookie gates). The same
   rules apply as for fetched files: only entries the registry permits for full text, the same
   screening, and the review queue. A file whose text does not match the registry title is held. */
async function submit(cfg, id, buf, type) {
  const e = Registry.load(cfg).entries.find(x => x.id === id);
  if (!e) return { id, status: 'refused', reason: 'not in the registry' };
  if (e.ingestion !== 'permitted' || e.retrieval !== 'full-text') return { id, status: 'refused', reason: 'the registry does not permit full-text ingestion of this document' };
  if (!buf || !buf.length) return { id, status: 'refused', reason: 'empty file' };
  const r = await processFile(e, cfg, buf, { type, sourceUrl: e.download_url || e.url, via: 'upload' }).catch(err => ({ id, status: 'failed', reason: err.message }));
  record(cfg, [{ ...r, via: 'upload' }]);
  return r;
}

/* a person approves a held document after reading it */
function approve(cfg, id) {
  const from = path.join(cfg.dataDir, 'review', `${id}.json`), to = path.join(cfg.dataDir, 'processed', `${id}.json`);
  if (!/^[a-z0-9][a-z0-9.-]*$/.test(id) || !fs.existsSync(from)) return false;
  const r = JSON.parse(fs.readFileSync(from, 'utf8')); r.screening.approvedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, JSON.stringify(r)); fs.rmSync(from);
  return true;
}
module.exports = { run, approve, submit, screen, allowed, GATE, MAX_BYTES };
