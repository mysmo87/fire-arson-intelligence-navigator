'use strict';
/* =====================================================================
   INDUSTRY PULSE ENGINE: hybrid source ingestion for industry intelligence (innovation, research,
   technology adoption, standards and events in fire investigation, firefighting, forensic science
   and emergency response). Not an incident news feed.

   Each source names the adapter that reads it, always by a permitted route:
     feed      the publisher's own RSS, Atom, RDF or JSON Feed: the listed feeds first, then any feed
               the publisher's page advertises (<link rel="alternate">)
     crossref  the Crossref REST API (api.crossref.org), the public metadata service that publishers
               register their articles with: a journal's latest works by ISSN, linked through doi.org
     json      an official JSON endpoint the publisher provides, mapped field by field
     curated   no permitted automated access: items are found and verified by hand (data/pulse.js)
   Access restrictions are respected: a refused or blocked source is reported, never worked around,
   and no page is scraped.

   Rules, the same for every adapter:
     - an item is kept only with a valid date, a title and a link on the publisher's own domain
       (doi.org for Crossref)
     - relevance filters: on topic for the sector; a technology, innovation, research or standards
       signal where the source requires one; incident reports, casualty and court stories and
       product announcements are dropped (rules in public/data/pulse.js); unrelated commercial
       branding and product marketing are dropped by context, never for a generic technical word
       (server/wording.js)
     - duplicates are removed (the same link, or near-identical headlines across sources)
     - recent items first; the window widens when too few remain
     - source health: every source's last attempt, last success, consecutive failures and health
       (healthy, degraded, down) are carried from one refresh to the next
     - last-known-good content: when a source fails, its last verified items stay, marked as cached;
       when every source fails, the last good result is served with the time of the last success
   Headlines keep the publisher's own wording; no article text is copied.

   Runtimes: scripts/pulse-refresh.js (the scheduled GitHub Action, every 6 hours, writes
   public/data/pulse-feed.json for the public site) and server/index.js (every 30 minutes,
   served at GET /api/pulse). No dependencies: Node 20's fetch only.
   ===================================================================== */
const crypto = require('crypto');
const PULSE = require('../public/data/pulse.js');
const WORDING = require('./wording');

const UA = 'FAIN-Pulse/2.0 (industry intelligence portal; reads public feeds and official APIs)';
const MAX_BYTES = 3 * 1024 * 1024;
const DAY = 86400000;
const DOWN_AFTER = 3; // consecutive failures before a source counts as down (18 hours on the public site)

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
const isoOf = raw => { const t = Date.parse(raw); return Number.isNaN(t) ? null : new Date(t).toISOString(); };

/* ------------------------------------------------------------------ feeds: RSS, Atom, RDF, JSON Feed */
function parseFeed(xml) {
  const text = String(xml || '');
  const json = parseJsonFeed(text); if (json) return json;
  const blocks = [...text.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(m => m[0]);
  return blocks.map(b => {
    const tag = n => { const m = b.match(new RegExp(`<${n}\\b[^>]*>([\\s\\S]*?)<\\/${n}>`, 'i')); return m ? decode(m[1]) : ''; };
    let link = tag('link');
    if (!link || !/^https?:/i.test(link)) {
      const alt = b.match(/<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/i) || b.match(/<link\b[^>]*href=["']([^"']+)/i);
      link = alt ? decode(alt[1]) : (tag('guid').match(/^https?:\S+$/) || [''])[0];
    }
    const raw = tag('pubDate') || tag('dc:date') || tag('published') || tag('updated') || tag('prism:coverDate');
    return { title: tag('title'), link: link.trim(), date: isoOf(raw) };
  });
}
function parseJsonFeed(text) {
  if (!/^\s*\{/.test(text)) return null;
  try {
    const j = JSON.parse(text);
    if (!j || !/^https:\/\/jsonfeed\.org\/version\//.test(j.version || '') || !Array.isArray(j.items)) return null;
    return j.items.map(x => ({ title: decode(x.title), link: String(x.url || x.external_url || '').trim(), date: isoOf(x.date_published || x.date_modified) }));
  } catch { return null; }
}
const isFeed = text => /<(rss|feed|rdf:RDF)\b/i.test(String(text).slice(0, 4000)) || !!parseJsonFeed(String(text));
/* feed autodiscovery from a publisher's page: <link rel="alternate" type="application/rss+xml"> */
function discover(html, base) {
  return [...String(html).matchAll(/<link\b[^>]*>/gi)].map(m => m[0])
    .filter(t => /rel=["'][^"']*alternate/i.test(t) && /type=["']application\/(rss\+xml|atom\+xml|feed\+json)/i.test(t))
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
  return {
    topic: new RegExp(rules.topic, 'i'), tech: new RegExp(rules.tech, 'i'), exclude: new RegExp(rules.exclude, 'i'), product: new RegExp(rules.product, 'i'),
    innovation: new RegExp(rules.innovation || rules.tech, 'i')
  };
}
/* requireTech: true asks for any technology, research or standards signal; 'strict' (journals, whose
   every title is research) asks for a technology or innovation signal in the title itself */
const MATCH = new Map();
const matchOf = s => { if (!s.match) return null; if (!MATCH.has(s.match)) MATCH.set(s.match, new RegExp(s.match, 'i')); return MATCH.get(s.match); };
/* match: a source-specific topic (a forensic science journal keeps only its fire and explosion papers) */
function relevance(item, source, R) {
  const t = item.title;
  if (R.exclude.test(t)) return 'incident-or-off-topic';
  if (WORDING.commercial(t)) return 'commercial-branding';
  if (R.product.test(t)) return 'product-announcement';
  if (source.scope === 'general' && !R.topic.test(t)) return 'off-sector';
  if (matchOf(source) && !matchOf(source).test(t)) return 'off-sector';
  if (source.requireTech === 'strict' && !R.innovation.test(t)) return 'no-technology-signal';
  if (source.requireTech === true && !R.tech.test(t)) return 'no-technology-signal';
  return null;
}
const CAT = [
  ['events-standards', /\b(conference|summit|symposium|congress|expo|webinar|workshop|call for (?:papers|abstracts)|standards?|codes?|regulat\w*|guidance|guidelines?|directive|legislation|rulemaking|nfpa \d+|iso(?:\/iec)? \d+)\b/i],
  ['emerging-use-cases', /\b(pilot\w*|trial\w*|testing|tests|proof of concept|prototype\w*|first[- ]of[- ]its[- ]kind|explor\w*|could|new approach)\b/i],
  ['implementations', /\b(deploy\w*|rolls? out|rolled out|adopt\w*|implement\w*|in service|goes live|operational|equips?|now uses?|now using|introduces?)\b/i],
  ['research-innovation', /\b(study|studies|research\w*|paper|report finds|experiment\w*|model\w*|simulat\w*|laborator\w*|scientists?|engineers?|innovat\w*)\b/i]
];
/* a source with fixedCategory (a peer-reviewed journal) keeps its own category */
const categorise = (item, source) => (source.fixedCategory ? source.category : (CAT.find(([, re]) => re.test(item.title)) || [source.category || 'industry-news'])[0]);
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
const errText = e => String(e && e.message).slice(0, 120);
async function fetchText(url, { fetchImpl = globalThis.fetch, timeoutMs = 20000, accept } = {}) {
  const res = await fetchImpl(url, { headers: { 'user-agent': UA, accept: accept || 'application/rss+xml, application/atom+xml, application/feed+json, application/xml, text/xml, text/html;q=0.8, */*;q=0.1' }, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const len = Number(res.headers && res.headers.get ? res.headers.get('content-length') : 0);
  if (len > MAX_BYTES) throw new Error('response too large');
  const text = await res.text();
  return { text: text.length > MAX_BYTES ? text.slice(0, MAX_BYTES) : text, url: res.url || url };
}
const fetchJson = async (url, opts) => { const r = await fetchText(url, { ...opts, accept: 'application/json' }); return { json: JSON.parse(r.text), url: r.url }; };

/* ------------------------------------------------------------------ adapters
   read(source, opts) -> { ok: true, endpoint, entries: [{ title, link, date }] } | { ok: false, error } */

/* feed: the listed feeds in order, then any feed the publisher's page advertises */
async function readFeed(source, opts = {}) {
  const tried = [], errors = [];
  const attempt = async u => {
    if (tried.includes(u)) return null; tried.push(u);
    try { const r = await fetchText(u, opts); if (!isFeed(r.text)) { errors.push(`${u}: not a feed`); return null; } return { endpoint: r.url, entries: parseFeed(r.text) }; }
    catch (e) { errors.push(`${u}: ${errText(e)}`); return null; }
  };
  /* allFeeds: a publisher's several topic feeds, read together (any that answers is enough) */
  if (source.allFeeds) {
    const got = [];
    for (const f of source.feeds || []) { const r = await attempt(f); if (r && r.entries.some(e => e.date)) got.push(r); }
    if (got.length) return { ok: true, endpoint: got.map(r => r.endpoint).join(' '), entries: got.flatMap(r => r.entries), partial: errors.length ? errors.slice(-3).join('; ') : null };
    return { ok: false, error: errors.slice(-3).join('; ') || 'no feed found' };
  }
  for (const f of source.feeds || []) { const r = await attempt(f); if (r && r.entries.some(e => e.date)) return { ok: true, ...r }; }
  if (source.url && source.discover !== false) {
    try {
      const page = await fetchText(source.url, opts);
      for (const f of discover(page.text, page.url).slice(0, 4)) { const r = await attempt(f); if (r && r.entries.some(e => e.date)) return { ok: true, ...r }; }
      if (!errors.length) errors.push('no feed advertised');
    } catch (e) { errors.push(`${source.url}: ${errText(e)}`); }
  }
  return { ok: false, error: errors.slice(-3).join('; ') || 'no feed found' };
}

/* crossref: a journal's latest registered works, by ISSN (print or electronic, tried in order) */
const crossrefDate = d => {
  const p = d && d['date-parts'] && d['date-parts'][0]; if (!p || !p[0] || !p[1]) return null; // a year alone is too vague to date an item
  return new Date(Date.UTC(p[0], p[1] - 1, p[2] || 1)).toISOString();
};
/* a journal by ISSN, or a publisher's registered works by DOI prefix (`prefix:10.nnnn`); future-dated issues are left out */
function crossrefUrl(key, source, now, rules) {
  const from = new Date(now - (rules.widenDays || 365) * DAY).toISOString().slice(0, 10), until = new Date(now).toISOString().slice(0, 10);
  const pre = /^prefix:/.test(key), types = pre ? '' : ',type:journal-article';
  const q = new URLSearchParams({ sort: 'published', order: 'desc', rows: String(source.rows || 40), filter: `from-pub-date:${from},until-pub-date:${until}${types}`, select: 'DOI,title,published,type' });
  return pre ? `https://api.crossref.org/prefixes/${encodeURIComponent(key.slice(7))}/works?${q}` : `https://api.crossref.org/journals/${encodeURIComponent(key)}/works?${q}`;
}
const parseCrossref = json => ((json && json.message && json.message.items) || [])
  .map(w => ({ title: decode((w.title || [])[0]), link: w.DOI ? 'https://doi.org/' + w.DOI : '', date: crossrefDate(w.published) }));
async function readCrossref(source, opts = {}) {
  const errors = [], now = opts.now || Date.now();
  const keys = [...(source.issn || []), ...(source.prefix ? ['prefix:' + source.prefix] : [])];
  for (const k of keys) {
    const u = crossrefUrl(k, source, now, PULSE.rules), label = /^prefix:/.test(k) ? `DOI prefix ${k.slice(7)}` : `ISSN ${k}`;
    try { const r = await fetchJson(u, opts); const entries = parseCrossref(r.json); if (entries.some(e => e.date)) return { ok: true, endpoint: u, entries }; errors.push(`${label}: no dated works`); }
    catch (e) { errors.push(`${label}: ${errText(e)}`); }
  }
  return { ok: false, error: errors.slice(-3).join('; ') || 'no ISSN configured' };
}

/* json: an official endpoint, mapped field by field (dotted paths, e.g. title.rendered) */
const pick = (o, p) => (p ? String(p).split('.').reduce((a, k) => (a == null ? a : a[k]), o) : undefined);
function parseJson(json, map, base) {
  const list = map.items ? pick(json, map.items) : json;
  return (Array.isArray(list) ? list : []).map(x => {
    let link = String(pick(x, map.link) || '').trim();
    try { link = link ? new URL(link, base).href : ''; } catch { link = ''; }
    return { title: decode(pick(x, map.title)), link, date: isoOf(pick(x, map.date)) };
  });
}
async function readJson(source, opts = {}) {
  const errors = [];
  for (const u of source.endpoints || []) {
    try { const r = await fetchJson(u, opts); const entries = parseJson(r.json, source.map || {}, source.url || r.url); if (entries.some(e => e.date)) return { ok: true, endpoint: r.url, entries }; errors.push(`${u}: no dated items`); }
    catch (e) { errors.push(`${u}: ${errText(e)}`); }
  }
  return { ok: false, error: errors.slice(-3).join('; ') || 'no endpoint configured' };
}

const ADAPTERS = { feed: readFeed, crossref: readCrossref, json: readJson };
const adapterOf = s => s.adapter || (s.access === 'curated' ? 'curated' : 'feed');
const isAutomatic = s => adapterOf(s) !== 'curated';
/* the domains an item's link may point to: the publisher's, and doi.org for registered articles */
const linkDomains = s => (adapterOf(s) === 'crossref' ? ['doi.org', ...(s.domains || [])] : s.domains || []);
/* a source, by its adapter; kept as readSource for callers of the first engine */
async function readSource(source, opts = {}) {
  const read = ADAPTERS[adapterOf(source)];
  if (!read) return { ok: false, error: `unknown adapter ${adapterOf(source)}` };
  return read(source, opts);
}

/* ------------------------------------------------------------------ source health */
const healthOf = (ok, failures) => (ok ? 'healthy' : failures >= DOWN_AFTER ? 'down' : 'degraded');

/* ------------------------------------------------------------------ one refresh */
async function pool(list, n, fn) {
  const out = new Array(list.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}
function select(fresh, sources, rules, now) {
  const pri = Object.fromEntries(sources.map(s => [s.id, s.priority]));
  const inWindow = days => fresh.filter(x => now - Date.parse(x.date) <= days * DAY);
  let items = inWindow(rules.windowDays);
  if (items.length < rules.minItems) items = inWindow(rules.widenDays);
  const bySource = {};
  items.sort((a, b) => b.date.localeCompare(a.date)).forEach(x => { (bySource[x.source] = bySource[x.source] || []).push(x); });
  const cap = Object.fromEntries(sources.map(s => [s.id, s.perSource || rules.perSource]));
  items = Object.values(bySource).flatMap(xs => xs.slice(0, cap[xs[0].source] || rules.perSource));
  const kept = [];
  items.sort((a, b) => ((pri[a.source] || 9) - (pri[b.source] || 9)) || b.date.localeCompare(a.date)).forEach(x => { if (!kept.some(k => isDuplicate(k, x))) kept.push(x); });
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
  /* publishers' feeds four at a time; the shared Crossref API one request at a time, as its etiquette asks */
  const read = async s => (isAutomatic(s) ? readSource(s, { ...o, now }) : null);
  const results = new Array(sources.length), idx = sources.map((s, i) => i);
  const shared = idx.filter(i => adapterOf(sources[i]) === 'crossref'), own = idx.filter(i => adapterOf(sources[i]) !== 'crossref');
  await Promise.all([
    pool(own, 4, async i => { results[i] = await read(sources[i]); }),
    pool(shared, 1, async i => { results[i] = await read(sources[i]); })
  ]);

  const status = [], fresh = [], samples = {};
  sources.forEach((s, i) => {
    const r = results[i], p = prevSrc(s.id), adapter = adapterOf(s);
    const base = { id: s.id, name: s.name, access: s.access, adapter };
    if (!isAutomatic(s)) { status.push({ ...base, status: 'curated', health: 'curated', endpoint: null, feed: null, lastAttempt: null, lastSuccess: null, consecutiveFailures: 0, fetched: 0, kept: 0 }); return; }
    if (r && r.ok) {
      let fetched = 0; const reasons = {}, mine = [];
      for (const e of r.entries) {
        if (!e.title || e.title.length < 12 || !e.date || !e.link) continue;
        if (Date.parse(e.date) > now + DAY) continue;
        if (!onDomain(e.link, linkDomains(s))) { reasons['off-domain'] = (reasons['off-domain'] || 0) + 1; continue; }
        fetched++;
        const why = relevance(e, s, R); if (why) { reasons[why] = (reasons[why] || 0) + 1; continue; }
        const x = { id: crypto.createHash('sha1').update(canonical(e.link)).digest('hex').slice(0, 12), source: s.id, publisher: s.org, title: e.title, url: e.link, date: e.date, category: categorise(e, s), tags: tagsOf(e.title), route: adapter };
        fresh.push(x); mine.push(x);
      }
      samples[s.id] = mine.slice(0, 3).map(x => `${x.date.slice(0, 10)} ${x.title}`);
      status.push({ ...base, status: 'ok', health: 'healthy', endpoint: r.endpoint, feed: r.endpoint, lastAttempt: iso, lastSuccess: iso, consecutiveFailures: 0, entries: r.entries.length, fetched, kept: 0, filtered: reasons, ...(r.partial ? { warning: r.partial } : {}) });
    } else {
      const old = (prev.items || []).filter(x => x.source === s.id).map(x => ({ ...x, cached: true }));
      fresh.push(...old);
      const failures = (p.consecutiveFailures || (['failed', 'cached'].includes(p.status) ? 1 : 0)) + 1;
      status.push({ ...base, status: old.length ? 'cached' : 'failed', health: healthOf(false, failures), endpoint: p.endpoint || p.feed || null, feed: p.endpoint || p.feed || null, lastAttempt: iso, lastSuccess: p.lastSuccess || null, consecutiveFailures: failures, fetched: 0, kept: 0, error: r ? r.error : 'not attempted' });
    }
  });
  const items = select(fresh, sources, rules, now);
  status.forEach(s => { s.kept = items.filter(x => x.source === s.id).length; });
  for (const s of status) {
    if (s.status === 'curated') continue;
    if (s.status === 'ok') log('source_ok', { id: s.id, adapter: s.adapter, endpoint: s.endpoint, entries: s.entries, fetched: s.fetched, kept: s.kept, filtered: s.filtered, samples: samples[s.id], warning: s.warning });
    else log('source_failed', { id: s.id, adapter: s.adapter, health: s.health, consecutiveFailures: s.consecutiveFailures, error: s.error, cached: s.status === 'cached' });
  }
  const auto = status.filter(s => s.status !== 'curated'), ok = auto.filter(s => s.status === 'ok').length;
  const count = h => status.filter(s => s.health === h).length;
  return {
    schema: 'fain.pulse-feed/1',
    generatedAt: iso,
    lastSuccessfulRefresh: ok ? iso : prev.lastSuccessfulRefresh || null,
    status: !items.length ? 'empty' : ok === auto.length ? 'live' : ok ? 'partial' : 'cached',
    health: { healthy: count('healthy'), degraded: count('degraded'), down: count('down'), curated: count('curated') },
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

module.exports = {
  refresh, loadPrevious, parseFeed, parseJsonFeed, parseCrossref, parseJson, crossrefUrl, discover, decode, canonical, similarity, isDuplicate,
  relevance, categorise, tagsOf, compile, onDomain, readSource, readFeed, readCrossref, readJson, adapterOf, healthOf, ADAPTERS, DOWN_AFTER
};
