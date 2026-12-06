'use strict';
/* =====================================================================
   INDUSTRY PULSE ENGINE: reads publishers' own RSS and Atom feeds and keeps only industry
   intelligence (innovation, research, technology adoption, standards and events in fire
   investigation, firefighting, forensic science and emergency response).

   It follows the rules of the earlier navigator's news engine:
     - an item is kept only with a valid date, a title and a link on the publisher's own domain
     - relevance filters: on topic for the sector; a technology, innovation, research or standards
       signal where the source requires one; incident reports, casualty and court stories and
       product announcements are dropped (rules in public/data/pulse.js)
     - duplicates are removed (the same link, or near-identical headlines across sources)
     - recent items first; the window widens when too few remain
     - when a source fails, its last verified items stay, marked as cached; when every source
       fails, the last good result is served with the time of the last successful refresh
   Headlines keep the publisher's own wording; no article text is copied.

   Runtimes: scripts/pulse-refresh.js (the scheduled GitHub Action, every 6 hours, writes
   public/data/pulse-feed.json for the public site) and server/index.js (every 30 minutes,
   served at GET /api/pulse). No dependencies: Node 20's fetch only.
   ===================================================================== */
const crypto = require('crypto');
const PULSE = require('../public/data/pulse.js');

const UA = 'FAIN-Pulse/1.0 (industry intelligence portal; reads public RSS and Atom feeds)';
const MAX_BYTES = 3 * 1024 * 1024;
const DAY = 86400000;

/* ------------------------------------------------------------------ text */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', hellip: '…', eacute: 'é' };
function decode(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => (n.toLowerCase() in ENT ? ENT[n.toLowerCase()] : m))
    .replace(/\u2014/g, ', ') // headlines keep their wording; the portal's typography uses no long dashes
    .replace(/\s+/g, ' ').trim();
}

/* ------------------------------------------------------------------ feeds */
function parseFeed(xml) {
  const text = String(xml || '');
  const blocks = [...text.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(m => m[0]);
  return blocks.map(b => {
    const tag = n => { const m = b.match(new RegExp(`<${n}\\b[^>]*>([\\s\\S]*?)<\\/${n}>`, 'i')); return m ? decode(m[1]) : ''; };
    let link = tag('link');
    if (!link || !/^https?:/i.test(link)) {
      const alt = b.match(/<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/i) || b.match(/<link\b[^>]*href=["']([^"']+)/i);
      link = alt ? decode(alt[1]) : (tag('guid').match(/^https?:\S+$/) || [''])[0];
    }
    const raw = tag('pubDate') || tag('dc:date') || tag('published') || tag('updated') || tag('prism:coverDate');
    const t = Date.parse(raw);
    return { title: tag('title'), link: link.trim(), date: Number.isNaN(t) ? null : new Date(t).toISOString() };
  });
}
const isFeed = text => /<(rss|feed|rdf:RDF)\b/i.test(String(text).slice(0, 4000));
/* feed autodiscovery from a publisher's page: <link rel="alternate" type="application/rss+xml"> */
function discover(html, base) {
  return [...String(html).matchAll(/<link\b[^>]*>/gi)].map(m => m[0])
    .filter(t => /rel=["'][^"']*alternate/i.test(t) && /type=["']application\/(rss|atom)\+xml/i.test(t))
    .map(t => { const h = (t.match(/href=["']([^"']+)/i) || [])[1]; try { return h ? new URL(decode(h), base).href : null; } catch { return null; } })
    .filter(Boolean);
}

/* ------------------------------------------------------------------ links and duplicates */
function hostOf(u) { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; } }
const onDomain = (u, domains) => { const h = hostOf(u); return !!h && domains.some(d => h === d || h.endsWith('.' + d)); };
function canonical(u) {
  try {
    const x = new URL(u);
    [...x.searchParams.keys()].filter(k => /^(utm_|fbclid|gclid|mc_|ref$|source$)/i.test(k)).forEach(k => x.searchParams.delete(k));
    x.hash = '';
    return (x.hostname.toLowerCase().replace(/^www\./, '') + x.pathname.replace(/\/+$/, '') + (x.search || '')).toLowerCase();
  } catch { return String(u).toLowerCase(); }
}
const STOP = new Set('the and for with from into over that this their about after more than new how why what when who are was were has have will its not but can our your'.split(' '));
const tokens = s => new Set(String(s).toLowerCase().replace(/[^a-z0-9؀-ۿ ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)));
function similarity(a, b) {
  const A = tokens(a), B = tokens(b); if (!A.size || !B.size) return 0;
  let n = 0; A.forEach(w => { if (B.has(w)) n++; });
  return n / (A.size + B.size - n);
}
const isDuplicate = (a, b) => canonical(a.url) === canonical(b.url) || similarity(a.title, b.title) >= 0.8;

/* ------------------------------------------------------------------ relevance, category and tags */
function compile(rules) {
  return { topic: new RegExp(rules.topic, 'i'), tech: new RegExp(rules.tech, 'i'), exclude: new RegExp(rules.exclude, 'i'), product: new RegExp(rules.product, 'i') };
}
function relevance(item, source, R) {
  const t = item.title;
  if (R.exclude.test(t)) return 'incident-or-off-topic';
  if (R.product.test(t)) return 'product-announcement';
  if (source.scope === 'general' && !R.topic.test(t)) return 'off-sector';
  if (source.requireTech && !R.tech.test(t)) return 'no-technology-signal';
  return null;
}
const CAT = [
  ['events-standards', /\b(conference|summit|symposium|congress|expo|webinar|workshop|call for (?:papers|abstracts)|standards?|codes?|regulat\w*|guidance|guidelines?|directive|legislation|rulemaking|nfpa \d+|iso(?:\/iec)? \d+)\b/i],
  ['emerging-use-cases', /\b(pilot\w*|trial\w*|testing|tests|proof of concept|prototype\w*|first[- ]of[- ]its[- ]kind|explor\w*|could|new approach)\b/i],
  ['implementations', /\b(deploy\w*|rolls? out|rolled out|adopt\w*|implement\w*|in service|goes live|operational|equips?|now uses?|now using|introduces?)\b/i],
  ['research-innovation', /\b(study|studies|research\w*|paper|report finds|experiment\w*|model\w*|simulat\w*|laborator\w*|scientists?|engineers?|innovat\w*)\b/i]
];
const categorise = (item, source) => (CAT.find(([, re]) => re.test(item.title)) || [source.category || 'industry-news'])[0];
const TECH = {
  'ai-ml': /\b(ai|artificial intelligence|machine learning|deep learning|neural)\b/i,
  genai: /\b(generative|large language|llm|chatbot|deepfakes?|synthetic media)\b/i,
  agentic: /\b(agentic|ai agents?|autonomous agents?)\b/i,
  predictive: /\b(predict\w*|forecast\w*|risk model\w*|early warning)\b/i,
  cv: /\b(computer vision|image analysis|video analytics|cameras?|imaging)\b/i,
  twins: /\b(digital twins?)\b/i,
  iot: /\b(sensors?|iot|internet of things|connected devices?|smart buildings?)\b/i,
  drones: /\b(drones?|uas|uavs?|unmanned|robot\w*)\b/i,
  geo: /\b(gis|satellite\w*|geospatial|earth observation|mapping)\b/i,
  forensics: /\b(forensic\w*|digital evidence|laborator\w*|dna)\b/i
};
const DOMAIN = {
  'emergency-response': /\b(firefight\w*|incident command|emergency|rescue|dispatch|first responders?|wildfire\w*|wildland)\b/i,
  'origin-cause': /\b(origin|cause|fire investigat\w*|burn patterns?|fire dynamics|reconstruct\w*)\b/i,
  'arson-intelligence': /\b(arson\w*|serial fires?)\b/i,
  'digital-forensics': /\b(digital forensic\w*|digital evidence|cctv|video evidence|deepfakes?)\b/i,
  'insurance-fraud': /\b(insurance|fraud|claims?)\b/i,
  'prevention-risk': /\b(prevention|risk|inspection\w*|fire safety|building safety|smoke alarms?|codes?)\b/i,
  'ai-agentic': /\b(ai|artificial intelligence|generative|agentic|machine learning)\b/i
};
const tagsOf = title => ({ technologies: Object.keys(TECH).filter(k => TECH[k].test(title)), domains: Object.keys(DOMAIN).filter(k => DOMAIN[k].test(title)) });

/* ------------------------------------------------------------------ fetching */
async function fetchText(url, { fetchImpl = globalThis.fetch, timeoutMs = 20000 } = {}) {
  const res = await fetchImpl(url, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8' }, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const len = Number(res.headers && res.headers.get ? res.headers.get('content-length') : 0);
  if (len > MAX_BYTES) throw new Error('response too large');
  const text = await res.text();
  return { text: text.length > MAX_BYTES ? text.slice(0, MAX_BYTES) : text, url: res.url || url };
}
/* a source: its listed feeds in order, then any feed its page advertises */
async function readSource(source, opts = {}) {
  const tried = [], errors = [];
  const attempt = async u => {
    if (tried.includes(u)) return null; tried.push(u);
    try { const r = await fetchText(u, opts); if (!isFeed(r.text)) { errors.push(`${u}: not a feed`); return null; } return { feed: r.url, entries: parseFeed(r.text) }; }
    catch (e) { errors.push(`${u}: ${String(e && e.message).slice(0, 120)}`); return null; }
  };
  for (const f of source.feeds || []) { const r = await attempt(f); if (r && r.entries.some(e => e.date)) return { ok: true, ...r }; }
  if (source.url) {
    try {
      const page = await fetchText(source.url, opts);
      for (const f of discover(page.text, page.url).slice(0, 4)) { const r = await attempt(f); if (r && r.entries.some(e => e.date)) return { ok: true, ...r }; }
      if (!errors.length) errors.push('no feed advertised');
    } catch (e) { errors.push(`${source.url}: ${String(e && e.message).slice(0, 120)}`); }
  }
  return { ok: false, error: errors.slice(-3).join('; ') || 'no feed found' };
}

/* ------------------------------------------------------------------ one refresh */
async function pool(list, n, fn) {
  const out = new Array(list.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}
function select(fresh, R, rules, now) {
  const pri = Object.fromEntries(PULSE.sources.map(s => [s.id, s.priority]));
  const inWindow = days => fresh.filter(x => now - Date.parse(x.date) <= days * DAY);
  let items = inWindow(rules.windowDays);
  if (items.length < rules.minItems) items = inWindow(rules.widenDays);
  const bySource = {};
  items.sort((a, b) => b.date.localeCompare(a.date)).forEach(x => { (bySource[x.source] = bySource[x.source] || []).push(x); });
  items = Object.values(bySource).flatMap(xs => xs.slice(0, rules.perSource));
  const kept = [];
  items.sort((a, b) => (pri[a.source] - pri[b.source]) || b.date.localeCompare(a.date)).forEach(x => { if (!kept.some(k => isDuplicate(k, x))) kept.push(x); });
  return kept.sort((a, b) => b.date.localeCompare(a.date)).slice(0, rules.maxItems);
}

/**
 * Refresh every automatic source and merge with the previous snapshot.
 * @param {{ previous?: object, now?: number, fetchImpl?: Function, sources?: object[], log?: Function, timeoutMs?: number }} o
 */
async function refresh(o = {}) {
  const now = o.now || Date.now(), iso = new Date(now).toISOString(), rules = PULSE.rules, R = compile(rules);
  const prev = o.previous && o.previous.schema === 'fain.pulse-feed/1' ? o.previous : { sources: [], items: [] };
  const sources = (o.sources || PULSE.sources).slice().sort((a, b) => a.priority - b.priority);
  const prevSrc = id => (prev.sources || []).find(s => s.id === id) || {};
  const log = o.log || (() => {});
  const results = await pool(sources, 4, async s => (s.access === 'feed' ? readSource(s, o) : null));

  const status = [], fresh = [];
  sources.forEach((s, i) => {
    const r = results[i], p = prevSrc(s.id);
    if (s.access !== 'feed') { status.push({ id: s.id, name: s.name, access: s.access, status: 'curated', feed: null, lastAttempt: null, lastSuccess: null, fetched: 0, kept: 0 }); return; }
    if (r && r.ok) {
      let fetched = 0; const reasons = {};
      for (const e of r.entries) {
        if (!e.title || e.title.length < 12 || !e.date || !e.link) continue;
        if (Date.parse(e.date) > now + DAY) continue;
        if (!onDomain(e.link, s.domains)) { reasons['off-domain'] = (reasons['off-domain'] || 0) + 1; continue; }
        fetched++;
        const why = relevance(e, s, R); if (why) { reasons[why] = (reasons[why] || 0) + 1; continue; }
        fresh.push({ id: crypto.createHash('sha1').update(canonical(e.link)).digest('hex').slice(0, 12), source: s.id, publisher: s.org, title: e.title, url: e.link, date: e.date, category: categorise(e, s), tags: tagsOf(e.title) });
      }
      status.push({ id: s.id, name: s.name, access: 'feed', status: 'ok', feed: r.feed, lastAttempt: iso, lastSuccess: iso, fetched, kept: 0, filtered: reasons });
      log('source_ok', { id: s.id, feed: r.feed, entries: r.entries.length, fetched });
    } else {
      const old = (prev.items || []).filter(x => x.source === s.id).map(x => ({ ...x, cached: true }));
      fresh.push(...old);
      status.push({ id: s.id, name: s.name, access: 'feed', status: old.length ? 'cached' : 'failed', feed: p.feed || null, lastAttempt: iso, lastSuccess: p.lastSuccess || null, fetched: 0, kept: 0, error: r ? r.error : 'not attempted' });
      log('source_failed', { id: s.id, error: r && r.error, cached: old.length });
    }
  });
  const items = select(fresh, R, rules, now);
  status.forEach(s => { s.kept = items.filter(x => x.source === s.id).length; });
  const ok = status.filter(s => s.status === 'ok').length, feeds = status.filter(s => s.access === 'feed').length;
  const anyOk = ok > 0;
  return {
    schema: 'fain.pulse-feed/1',
    generatedAt: iso,
    lastSuccessfulRefresh: anyOk ? iso : prev.lastSuccessfulRefresh || null,
    status: !items.length ? 'empty' : ok === feeds ? 'live' : anyOk ? 'partial' : 'cached',
    sources: status,
    items
  };
}

/* the previous snapshot: a file path or a URL (the deployed site's own copy); never throws */
async function loadPrevious(where, opts = {}) {
  if (!where) return null;
  try {
    if (/^https?:/i.test(where)) { const r = await fetchText(where, opts); return JSON.parse(r.text); }
    return JSON.parse(require('fs').readFileSync(where, 'utf8'));
  } catch { return null; }
}

module.exports = { refresh, loadPrevious, parseFeed, discover, decode, canonical, similarity, isDuplicate, relevance, categorise, tagsOf, compile, onDomain, readSource };
