'use strict';
/* Industry Pulse: the five categories, the source list and its priorities, curated items that cite
   the evidence register, and the engine's rules: feed parsing, relevance filters (industry
   intelligence, not incident news), duplicate detection, the recency window, the publisher's domain,
   and keeping the last verified items when a source fails. No network: fetch is replaced. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const P = require('../public/data/pulse.js');
const E = require('../public/data/evidence.js');
const engine = require('../server/pulse.js');

const ARABIC = /[؀-ۿ]/;
const NOW = Date.parse('2026-12-06T12:00:00Z');
const day = n => new Date(NOW - n * 86400000).toUTCString();

test('five categories, in the agreed order, bilingual', () => {
  assert.deepEqual(P.categories.map(c => c.title.en), ['Industry News', 'Emerging Use Cases', 'Research & Innovation', 'Global Technology Implementations', 'Events & Standards']);
  for (const c of P.categories) { assert.match(c.title.ar, ARABIC); assert.match(c.text.ar, ARABIC); }
});

test('sources are prioritised: fire investigation and fire research first, general sources last', () => {
  const ids = P.sources.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of P.sources) {
    assert.ok([1, 2, 3].includes(s.priority), s.id);
    assert.ok(['feed', 'api', 'curated'].includes(s.access), s.id);
    assert.ok(['industry', 'general'].includes(s.scope), s.id);
    assert.ok(P.categories.some(c => c.id === s.category), s.id);
    assert.ok(Array.isArray(s.domains) && s.domains.length, s.id);
    for (const f of s.feeds) assert.ok(engine.onDomain(f, [...s.domains, 'sciencedirect.com', 'springer.com']), `${s.id}: feed on the publisher's domain`);
    if (s.note) assert.match(s.note.ar, ARABIC);
  }
  for (const id of ['iaai', 'atf', 'nfpa', 'nist', 'usfa', 'fsri']) assert.equal(P.sources.find(s => s.id === id).priority, 1, `${id} is a priority source`);
  for (const id of ['interpol', 'europol', 'wmo']) {
    const s = P.sources.find(x => x.id === id);
    assert.equal(s.priority, 3, `${id}: general law enforcement or climate source, lowest priority`);
    assert.equal(s.requireTech, true, `${id}: only directly relevant items`);
  }
  assert.equal(P.sources.find(s => s.id === 'atf').access, 'curated', 'ATF blocks automated requests');
});

test('curated items cite the evidence register and carry dates, links and tags', () => {
  const tech = ['ai-ml', 'genai', 'agentic', 'rag', 'predictive', 'cv', 'twins', 'iot', 'drones', 'geo', 'network', 'forensics'];
  const domains = ['emergency-response', 'origin-cause', 'arson-intelligence', 'digital-forensics', 'insurance-fraud', 'prevention-risk', 'ai-agentic'];
  assert.ok(P.curated.length >= 12);
  for (const c of P.curated) {
    const ev = E.byId(c.evidence);
    assert.ok(ev, `${c.id}: ${c.evidence} is in the register`);
    assert.match(ev.url, /^https:\/\//); assert.match(ev.date, /^\d{4}(-\d{2}){0,2}$/); assert.equal(ev.verified, '2026-12-06');
    assert.ok(P.categories.some(k => k.id === c.category), c.id);
    assert.ok(P.sources.some(s => s.id === c.source), `${c.id}: source ${c.source}`);
    c.tags.technologies.forEach(t => assert.ok(tech.includes(t), `${c.id}: technology ${t}`));
    c.tags.domains.forEach(d => assert.ok(domains.includes(d), `${c.id}: domain ${d}`));
    assert.match(c.summary.ar, ARABIC, c.id);
  }
  for (const cat of P.categories.filter(k => k.id !== 'events-standards' || true)) assert.ok(P.curated.some(c => c.category === cat.id), `${cat.id} has curated items`);
  const ids = P.curated.map(c => c.evidence); assert.equal(new Set(ids).size, ids.length, 'no evidence cited twice');
});

test('the evidence register: unique ids, https links, verified dates, secondary sources named', () => {
  const ids = E.items.map(x => x.id); assert.equal(new Set(ids).size, ids.length);
  for (const x of E.items) {
    assert.match(x.url, /^https:\/\//, x.id); assert.ok(x.title && x.org, x.id); assert.equal(x.verified, '2026-12-06', x.id);
    if (/interpol\.int\/content\/download\/2[234]\d{3}\/file\/Innovation/.test(x.url) && x.org !== 'INTERPOL Innovation Centre') assert.match(x.via, /INTERPOL Innovation Snapshots/, `${x.id}: reported, not published, by INTERPOL`);
  }
});

const RSS = items => `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title>${items.map(i => `<item><title><![CDATA[${i.t}]]></title><link>${i.l}</link><pubDate>${i.d}</pubDate></item>`).join('')}</channel></rss>`;
const ATOM = items => `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">${items.map(i => `<entry><title>${i.t}</title><link rel="alternate" href="${i.l}"/><updated>${i.d}</updated></entry>`).join('')}</feed>`;

test('feeds: RSS and Atom are parsed, entities decoded, dates normalised', () => {
  const r = engine.parseFeed(RSS([{ t: 'Drones &amp; thermal imaging in fire investigation', l: 'https://fsri.org/a', d: day(1) }]));
  assert.equal(r[0].title, 'Drones & thermal imaging in fire investigation');
  assert.match(r[0].date, /^2026-12-05T/);
  const a = engine.parseFeed(ATOM([{ t: 'Fire research study', l: 'https://www.nist.gov/b', d: new Date(NOW).toISOString() }]));
  assert.equal(a[0].link, 'https://www.nist.gov/b');
  assert.deepEqual(engine.discover('<link rel="alternate" type="application/rss+xml" href="/rss.xml">', 'https://fsri.org/news'), ['https://fsri.org/rss.xml']);
});

test('relevance: industry intelligence is kept; incident, court and product stories are not', () => {
  const R = engine.compile(P.rules);
  const general = { scope: 'general', requireTech: false }, trade = { scope: 'industry', requireTech: true };
  assert.equal(engine.relevance({ title: 'NIST study uses machine learning to read fire patterns' }, general, R), null);
  assert.equal(engine.relevance({ title: 'NIST awards funding for quantum timekeeping' }, general, R), 'off-sector');
  assert.equal(engine.relevance({ title: 'Two firefighters injured in warehouse blaze' }, trade, R), 'incident-or-off-topic');
  assert.equal(engine.relevance({ title: 'Man charged with arson after shop fire' }, trade, R), 'incident-or-off-topic');
  assert.equal(engine.relevance({ title: 'Fire chiefs gather for annual awards dinner' }, trade, R), 'no-technology-signal');
  assert.equal(engine.relevance({ title: 'Company launches new thermal camera platform for fire crews' }, trade, R), 'product-announcement');
  assert.equal(engine.relevance({ title: 'Fire service pilots drones for wildfire reconnaissance' }, trade, R), null);
});

test('categories follow the headline, with the source category as fallback', () => {
  const s = { category: 'industry-news' };
  assert.equal(engine.categorise({ title: 'Call for papers: fire investigation symposium 2027' }, s), 'events-standards');
  assert.equal(engine.categorise({ title: 'Fire service begins drone trial for scene documentation' }, s), 'emerging-use-cases');
  assert.equal(engine.categorise({ title: 'Brigade deploys AI dispatch support across the region' }, s), 'implementations');
  assert.equal(engine.categorise({ title: 'Researchers model smoke movement in tall buildings' }, s), 'research-innovation');
  assert.equal(engine.categorise({ title: 'Fire safety week begins' }, s), 'industry-news');
});

test('duplicates: the same link or a near-identical headline', () => {
  assert.ok(engine.isDuplicate({ url: 'https://www.nist.gov/a/?utm_source=x', title: 'A' }, { url: 'https://nist.gov/a', title: 'B' }));
  assert.ok(engine.isDuplicate({ url: 'https://a.org/1', title: 'NIST releases new fire investigation dataset for researchers' }, { url: 'https://b.org/2', title: 'NIST releases new fire investigation dataset for researchers today' }));
  assert.ok(!engine.isDuplicate({ url: 'https://a.org/1', title: 'Drone trial for wildfire mapping' }, { url: 'https://a.org/2', title: 'Battery fire research update' }));
});

/* a fake network: url -> { status, body } */
const fakeFetch = map => async url => {
  const r = map[url];
  if (!r) return { ok: false, status: 404, headers: { get: () => null }, text: async () => '', url };
  if (r.throw) throw new Error(r.throw);
  return { ok: (r.status || 200) < 400, status: r.status || 200, headers: { get: () => null }, text: async () => r.body, url };
};
const SRC = [
  { id: 'fsri', name: 'UL FSRI', org: 'UL Fire Safety Research Institute', priority: 1, access: 'feed', scope: 'industry', requireTech: false, category: 'research-innovation', url: 'https://fsri.org/', feeds: ['https://fsri.org/rss.xml'], domains: ['fsri.org'] },
  { id: 'nist', name: 'NIST', org: 'NIST', priority: 1, access: 'feed', scope: 'general', requireTech: false, category: 'research-innovation', url: 'https://www.nist.gov/', feeds: ['https://www.nist.gov/rss.xml'], domains: ['nist.gov'] },
  { id: 'atf', name: 'ATF', org: 'ATF', priority: 1, access: 'curated', scope: 'general', requireTech: true, category: 'industry-news', url: 'https://www.atf.gov/', feeds: [], domains: ['atf.gov'] }
];

test('a refresh keeps relevant, dated items on the publisher domain, newest first, without duplicates', async () => {
  const net = {
    'https://fsri.org/rss.xml': { body: RSS([
      { t: 'New research on lithium-ion battery fires in garages', l: 'https://fsri.org/research/battery', d: day(2) },
      { t: 'New research on lithium-ion battery fires in garages', l: 'https://fsri.org/research/battery?utm_source=rss', d: day(2) },
      { t: 'Off-domain link that should not be kept at all', l: 'https://elsewhere.example/x', d: day(1) },
      { t: 'Undated item that should not be kept either', l: 'https://fsri.org/y', d: 'not a date' }]) },
    'https://www.nist.gov/rss.xml': { body: ATOM([
      { t: 'NIST fire researchers test sensors for early detection', l: 'https://www.nist.gov/news/fire-sensors', d: new Date(NOW - 86400000).toISOString() },
      { t: 'NIST releases cybersecurity guide for small businesses', l: 'https://www.nist.gov/news/cyber', d: new Date(NOW).toISOString() }]) }
  };
  const snap = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch(net), now: NOW });
  assert.equal(snap.schema, 'fain.pulse-feed/1');
  assert.equal(snap.status, 'live');
  assert.deepEqual(snap.items.map(i => i.url), ['https://www.nist.gov/news/fire-sensors', 'https://fsri.org/research/battery']);
  assert.equal(snap.lastSuccessfulRefresh, new Date(NOW).toISOString());
  assert.equal(snap.sources.find(s => s.id === 'atf').status, 'curated');
  assert.ok(snap.items.every(i => i.category && i.publisher && i.date && i.tags));
});

test('a failed source keeps its last verified items, marked cached; a total failure keeps the last good result', async () => {
  const previous = {
    schema: 'fain.pulse-feed/1', lastSuccessfulRefresh: '2026-12-05T06:00:00.000Z',
    sources: [{ id: 'fsri', status: 'ok', feed: 'https://fsri.org/rss.xml', lastSuccess: '2026-12-05T06:00:00.000Z' }],
    items: [{ id: 'x1', source: 'fsri', publisher: 'UL Fire Safety Research Institute', title: 'Earlier verified fire research item', url: 'https://fsri.org/old', date: new Date(NOW - 3 * 86400000).toISOString(), category: 'research-innovation', tags: { technologies: [], domains: [] } }]
  };
  const net = { 'https://fsri.org/rss.xml': { throw: 'timeout' }, 'https://www.nist.gov/rss.xml': { body: ATOM([{ t: 'NIST study on fire spread modelling with AI', l: 'https://www.nist.gov/n', d: new Date(NOW).toISOString() }]) } };
  const part = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch(net), previous, now: NOW });
  assert.equal(part.status, 'partial');
  const f = part.sources.find(s => s.id === 'fsri');
  assert.equal(f.status, 'cached'); assert.equal(f.lastSuccess, '2026-12-05T06:00:00.000Z'); assert.match(f.error, /timeout/);
  assert.ok(part.items.find(i => i.url === 'https://fsri.org/old').cached);

  const none = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch({}), previous, now: NOW });
  assert.equal(none.status, 'cached');
  assert.equal(none.lastSuccessfulRefresh, '2026-12-05T06:00:00.000Z', 'the last successful refresh is carried forward');
  assert.equal(none.items.length, 1);
});

test('the window widens when too few recent items remain, and older items age out', async () => {
  const net = { 'https://fsri.org/rss.xml': { body: RSS([
    { t: 'Fire research from earlier this year on detection', l: 'https://fsri.org/a', d: day(200) },
    { t: 'Fire research from two years ago on detection', l: 'https://fsri.org/b', d: day(800) }]) } };
  const snap = await engine.refresh({ sources: SRC.slice(0, 1), fetchImpl: fakeFetch(net), now: NOW });
  assert.deepEqual(snap.items.map(i => i.url), ['https://fsri.org/a']);
});

test('the shipped snapshot is valid, and the public site refreshes every 6 hours from the deployed copy', () => {
  const snap = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'pulse-feed.json'), 'utf8'));
  assert.equal(snap.schema, 'fain.pulse-feed/1');
  assert.ok(Array.isArray(snap.items) && Array.isArray(snap.sources));
  const wf = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.match(wf, /cron: '\d+ \*\/6 \* \* \*'/);
  assert.match(wf, /node scripts\/pulse-refresh\.js/);
  assert.match(wf, /PULSE_PREVIOUS_URL: \$\{\{ steps\.pages\.outputs\.base_url \}\}\/data\/pulse-feed\.json/);
  assert.equal(P.refresh.publicHours, 6); assert.equal(P.refresh.serverMinutes, 30);
});

test('relevance rules found wanting on the runner: burnout, bare evidence, journal housekeeping', () => {
  const topic = new RegExp(P.rules.topic, 'i'), exclude = new RegExp(P.rules.exclude, 'i');
  assert.ok(!topic.test('Occupational burnout in pathology practice'), 'burnout is not a fire topic');
  assert.ok(topic.test('Assessing burned area trends') && topic.test('Burning rates of pool fires'), 'forms of burn still count');
  assert.ok(!topic.test('European Skills Observatory: evidence helps define trends and forecast'), 'evidence alone is not the sector');
  for (const t of ['Commentary on: a study of fire debris', 'Correction to: flame spread on timber', 'Erratum: wildfire smoke model']) assert.ok(exclude.test(t), t);
  for (const s of P.sources.filter(x => x.match)) assert.ok(!new RegExp(s.match, 'i').test('Occupational burnout'), `${s.id}: burnout`);
  assert.equal(P.sources.find(s => s.id === 'fsri').access, 'curated', 'UL FSRI is curated: its terms forbid automated access');
});

/* filtering by context: a generic technical word never drops a headline on its own; unrelated
   commercial branding and product marketing are still kept out (server/wording.js) */
test('relevance by context: storage and capacity are legitimate subjects, product marketing is not', () => {
  const R = engine.compile(P.rules);
  const journal = { scope: 'industry', requireTech: 'strict' }, general = { scope: 'general', requireTech: false }, trade = { scope: 'industry', requireTech: true };
  for (const t of ['Thermal runaway propagation in battery energy storage systems: a fire test study',
    'Lithium-ion battery storage fires: suppression and ventilation simulations']) assert.equal(engine.relevance({ title: t }, journal, R), null, t);
  assert.equal(engine.relevance({ title: 'Secure digital evidence storage for fire investigation video' }, trade, R), null);
  assert.equal(engine.relevance({ title: 'Fire behaviour in evergreen forest fuels under drought' }, general, R), null, 'an ordinary word that is also a product name');
  assert.equal(engine.relevance({ title: 'Purity of reference standards in fire debris analysis' }, general, R), null);
  assert.equal(engine.relevance({ title: 'Fire safety for all-flash storage arrays in data centres' }, general, R), 'commercial-branding');
  assert.equal(engine.relevance({ title: 'Request a demo: fire analytics for emergency services' }, trade, R), 'commercial-branding');
  assert.doesNotMatch(P.rules.exclude, /stor|vend|copil|bytes/, 'no generic technical word in the exclusion list');
});

test('the wording rules: names from the original product setting stay out, ordinary words only out of context', () => {
  const W = require('../server/wording.js');
  assert.equal(W.commercial('Battery energy storage and the fire service'), null);
  assert.equal(W.commercial('Evergreen and deciduous fuels in wildland fire'), null);
  assert.ok(W.commercial('An evergreen subscription for enterprise storage customers'));
  assert.equal(W.capacityOutOfContext('Exhibits are kept in sealed storage under custody'), null);
  assert.equal(W.capacityOutOfContext('Battery energy storage systems in garages'), null);
  assert.ok(W.capacityOutOfContext('Unified storage for every workload'));
  assert.doesNotMatch(require('node:fs').readFileSync(require.resolve('../server/wording.js'), 'utf8'), /pure\s*stor|flash\s*(?:array|blade)|everpure|gitex|portworx/i, 'the names are held as hashes only');
});

/* found in the live feed at the Version 1.0 review: NIST's public safety feed carried measurement science
   from outside the sector; that source now keeps only fire, forensic, rescue and public safety headlines */
test('NIST public safety items outside the sector are left out', () => {
  const R = engine.compile(P.rules), s = P.sources.find(x => x.id === 'nist-fire');
  for (const t of ['Quantum Physics Can Verify a Person’s Location, NIST Researchers Show', 'NIST Study Shows How the Toxic Substances Mixed Into Fentanyl Vary Across the U.S. and Change Over Time',
    'Spotlight: Laser Light Sheet Imaging Shows the Dangers of Airborne Exposure to Allergens']) assert.equal(engine.relevance({ title: t }, s, R), 'off-sector', t);
  for (const t of ['Enhancing Public Safety Communication Reliability Through 5G Sidelink', 'Building Intelligence for First Responders: From Foundation Models to Interoperable Indoor Data',
    'New AI Model Shows How to Evacuate for Fires One Safe Step at a Time', 'Wear and Tear Changes Measurable PFAS Levels in Firefighter Hoods, Gloves and Wildland Gear']) assert.equal(engine.relevance({ title: t }, s, R), null, t);
});
