'use strict';
/* Industry Pulse hybrid ingestion: each source is read by its adapter (feed, crossref, json) or curated
   by hand; every adapter's items pass the same rules; source health carries from one refresh to the
   next; and a failed source keeps its last verified items. No network: fetch is replaced. */
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../public/data/pulse.js');
const engine = require('../server/pulse.js');

const NOW = Date.parse('2026-12-06T12:00:00Z');
const iso = n => new Date(NOW - n * 86400000).toISOString();
const parts = n => { const d = new Date(NOW - n * 86400000); return { 'date-parts': [[d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]] }; };
const fakeFetch = map => async url => {
  const key = Object.keys(map).find(k => (k.endsWith('*') ? url.startsWith(k.slice(0, -1)) : url === k));
  const r = key && map[key];
  if (!r) return { ok: false, status: 404, headers: { get: () => null }, text: async () => '', url };
  if (r.throw) throw new Error(r.throw);
  const body = typeof r.body === 'string' ? r.body : JSON.stringify(r.body);
  return { ok: (r.status || 200) < 400, status: r.status || 200, headers: { get: () => null }, text: async () => body, url };
};

test('every source names a known adapter, with what that adapter needs', () => {
  for (const s of P.sources) {
    const a = engine.adapterOf(s);
    assert.ok(['feed', 'crossref', 'json', 'curated'].includes(a), `${s.id}: adapter ${a}`);
    assert.ok(['feed', 'api', 'curated'].includes(s.access), `${s.id}: access ${s.access}`);
    if (a === 'curated') assert.equal(s.access, 'curated', `${s.id}: a curated source is curated`);
    if (a === 'feed') assert.equal(s.access, 'feed', `${s.id}: a feed source reads a feed`);
    if (a === 'crossref' || a === 'json') assert.equal(s.access, 'api', `${s.id}: an API source`);
    if (a === 'crossref') { assert.ok((Array.isArray(s.issn) && s.issn.length) || /^10\.\d{4,9}$/.test(s.prefix || ''), `${s.id}: an ISSN or a DOI prefix`); for (const i of s.issn || []) assert.match(i, /^\d{4}-\d{3}[\dX]$/, `${s.id}: ISSN format`); }
    if (a === 'json') { assert.ok(Array.isArray(s.endpoints) && s.endpoints.length, `${s.id}: endpoints`); for (const k of ['title', 'link', 'date']) assert.ok(s.map && s.map[k], `${s.id}: map.${k}`); for (const u of s.endpoints) assert.ok(engine.onDomain(u, s.domains), `${s.id}: endpoint on the publisher's own domain`); }
    if (a === 'curated') assert.ok(s.note && s.note.en && s.note.ar, `${s.id}: says why it is curated`);
  }
});

test('Crossref: a journal\'s latest works by ISSN, linked through doi.org, dated to the day or month', () => {
  const u = new URL(engine.crossrefUrl('0379-7112', { rows: 40 }, NOW, P.rules));
  assert.equal(u.origin + u.pathname, 'https://api.crossref.org/journals/0379-7112/works');
  assert.equal(u.searchParams.get('sort'), 'published');
  assert.match(u.searchParams.get('filter'), /^from-pub-date:2025-12-06,until-pub-date:2026-12-06,type:journal-article$/, 'no future-dated issues');
  const pre = new URL(engine.crossrefUrl('prefix:10.54206', {}, NOW, P.rules));
  assert.equal(pre.origin + pre.pathname, 'https://api.crossref.org/prefixes/10.54206/works', 'a publisher\'s works by DOI prefix');
  const items = engine.parseCrossref({ message: { items: [
    { DOI: '10.1016/j.firesaf.2026.1', title: ['Deep learning for <i>flame</i> detection in tunnels'], published: { 'date-parts': [[2026, 11, 20]] } },
    { DOI: '10.1016/j.firesaf.2026.2', title: ['A year alone is too vague to date'], published: { 'date-parts': [[2026]] } },
    { DOI: '10.1016/j.firesaf.2026.3', title: ['Month precision is kept'], published: { 'date-parts': [[2026, 10]] } }] } });
  assert.deepEqual(items.map(i => i.link), ['https://doi.org/10.1016/j.firesaf.2026.1', 'https://doi.org/10.1016/j.firesaf.2026.2', 'https://doi.org/10.1016/j.firesaf.2026.3']);
  assert.equal(items[0].title, 'Deep learning for flame detection in tunnels');
  assert.equal(items[0].date, '2026-11-20T00:00:00.000Z');
  assert.equal(items[1].date, null);
  assert.equal(items[2].date, '2026-10-01T00:00:00.000Z');
});

test('JSON: an official endpoint, mapped field by field, links resolved against the publisher', () => {
  const items = engine.parseJson({ data: { posts: [
    { title: { rendered: 'New fire research &amp; testing results' }, link: '/news/research', date: '2026-11-30T10:00:00' },
    { title: { rendered: 'No date here' }, link: 'https://example.org/x' }] } },
  { items: 'data.posts', title: 'title.rendered', link: 'link', date: 'date' }, 'https://publisher.example/');
  assert.equal(items[0].title, 'New fire research & testing results');
  assert.equal(items[0].link, 'https://publisher.example/news/research');
  assert.ok(items[0].date);
  assert.equal(items[1].date, null);
});

test('JSON Feed is read like RSS and Atom, and discovered from a page', () => {
  const jf = JSON.stringify({ version: 'https://jsonfeed.org/version/1.1', items: [{ title: 'Drone trial for wildfire mapping', url: 'https://pub.example/a', date_published: iso(1) }] });
  assert.deepEqual(engine.parseFeed(jf).map(e => e.link), ['https://pub.example/a']);
  assert.deepEqual(engine.discover('<link rel="alternate" type="application/feed+json" href="/feed.json">', 'https://pub.example/'), ['https://pub.example/feed.json']);
});

const SRC = [
  { id: 'fsri', name: 'UL FSRI', org: 'UL Fire Safety Research Institute', priority: 1, access: 'feed', adapter: 'feed', scope: 'industry', requireTech: false, category: 'research-innovation', url: 'https://fsri.org/', feeds: ['https://fsri.org/feed.xml'], domains: ['fsri.org'] },
  { id: 'fsj', name: 'Fire Safety Journal', org: 'Fire Safety Journal (peer-reviewed)', priority: 2, access: 'api', adapter: 'crossref', scope: 'industry', requireTech: 'strict', fixedCategory: true, category: 'research-innovation', url: 'https://www.sciencedirect.com/journal/fire-safety-journal', issn: ['0379-7112'], domains: ['sciencedirect.com'] },
  { id: 'agency', name: 'Agency', org: 'A fire agency', priority: 1, access: 'api', adapter: 'json', scope: 'industry', requireTech: true, category: 'industry-news', url: 'https://agency.example/', endpoints: ['https://agency.example/api/news'], map: { items: 'items', title: 'headline', link: 'url', date: 'published' }, domains: ['agency.example'] },
  { id: 'atf', name: 'ATF', org: 'ATF', priority: 1, access: 'curated', scope: 'general', requireTech: true, category: 'industry-news', url: 'https://www.atf.gov/', feeds: [], domains: ['atf.gov'] }
];
const RSS = items => `<?xml version="1.0"?><rss><channel>${items.map(i => `<item><title>${i.t}</title><link>${i.l}</link><pubDate>${new Date(NOW - i.d * 86400000).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
const NET = {
  'https://fsri.org/feed.xml': { body: RSS([{ t: 'New research on lithium-ion battery fires in garages', l: 'https://fsri.org/research/battery', d: 2 }]) },
  'https://api.crossref.org/journals/0379-7112/works*': { body: { message: { items: [
    { DOI: '10.1016/j.firesaf.2026.10', title: ['Machine learning prediction of flashover in compartments'], published: parts(3) },
    { DOI: '10.1016/j.firesaf.2026.11', title: ['Standards and codes for timber buildings: a review'], published: parts(4) },
    { DOI: '10.1016/j.firesaf.2026.12', title: ['Experimental study of pool fire burning rates'], published: parts(5) }] } } },
  'https://agency.example/api/news': { body: { items: [
    { headline: 'Agency pilots drones for fire scene mapping', url: 'https://agency.example/news/drones', published: iso(1) },
    { headline: 'Agency annual picnic is announced for staff', url: 'https://agency.example/news/picnic', published: iso(1) }] } }
};

test('a refresh reads every adapter through the same rules: domain, relevance, category, duplicates', async () => {
  const lines = [];
  const snap = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch(NET), now: NOW, log: (m, d) => lines.push([m, d]) });
  assert.equal(snap.status, 'live');
  assert.deepEqual(snap.items.map(i => i.url), ['https://agency.example/news/drones', 'https://fsri.org/research/battery', 'https://doi.org/10.1016/j.firesaf.2026.10']);
  const paper = snap.items.find(i => i.source === 'fsj');
  assert.equal(paper.category, 'research-innovation', 'a journal keeps its own category, even for a title that mentions standards');
  assert.equal(paper.route, 'crossref');
  assert.equal(paper.via, undefined, 'via names a secondary reporter, never the adapter');
  const fsj = snap.sources.find(s => s.id === 'fsj');
  assert.equal(fsj.adapter, 'crossref'); assert.equal(fsj.health, 'healthy'); assert.match(fsj.endpoint, /^https:\/\/api\.crossref\.org\/journals\/0379-7112\/works\?/);
  assert.deepEqual(fsj.filtered, { 'no-technology-signal': 2 }, 'strict: only titles with a technology or innovation signal');
  assert.equal(snap.sources.find(s => s.id === 'agency').filtered['no-technology-signal'], 1);
  assert.equal(snap.sources.find(s => s.id === 'atf').health, 'curated');
  assert.deepEqual(snap.health, { healthy: 3, degraded: 0, down: 0, curated: 1 });
  const ok = lines.find(([m, d]) => m === 'source_ok' && d.id === 'fsj')[1];
  assert.equal(ok.samples.length, 1, 'the log names what was kept, for checking a source from the runner');
});

test('source health: degraded on a failure, down after three in a row, healthy again on success; cached items stay', async () => {
  let prev = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch(NET), now: NOW });
  const broken = { ...NET, 'https://api.crossref.org/journals/0379-7112/works*': { status: 503, body: '' } };
  const seen = [];
  for (let k = 1; k <= engine.DOWN_AFTER; k++) {
    prev = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch(broken), previous: prev, now: NOW + k * 6 * 3600000 });
    const s = prev.sources.find(x => x.id === 'fsj');
    seen.push([s.status, s.health, s.consecutiveFailures]);
    assert.match(s.error, /HTTP 503/);
    assert.equal(s.lastSuccess, new Date(NOW).toISOString(), 'the last success is kept');
    assert.ok(prev.items.some(i => i.source === 'fsj' && i.cached), 'its last verified items stay, marked cached');
    assert.equal(prev.status, 'partial');
  }
  assert.deepEqual(seen, [['cached', 'degraded', 1], ['cached', 'degraded', 2], ['cached', 'down', 3]]);
  const back = await engine.refresh({ sources: SRC, fetchImpl: fakeFetch(NET), previous: prev, now: NOW + 4 * 6 * 3600000 });
  const s = back.sources.find(x => x.id === 'fsj');
  assert.deepEqual([s.status, s.health, s.consecutiveFailures], ['ok', 'healthy', 0]);
});

test('an unknown adapter or a source without its endpoint fails cleanly, never throws', async () => {
  assert.match((await engine.readSource({ adapter: 'scrape' })).error, /unknown adapter/);
  assert.match((await engine.readSource({ adapter: 'crossref', issn: [] })).error, /no ISSN/);
  assert.match((await engine.readSource({ adapter: 'json', endpoints: [] })).error, /no endpoint/);
});

test('a feed request names the feed types first and accepts any type last, as feed readers do (a server answered 406 otherwise)', async () => {
  let seen;
  await engine.readFeed({ feeds: ['https://pub.example/feed'], discover: false }, { fetchImpl: async (url, o) => { seen = o.headers; return { ok: true, status: 200, headers: { get: () => null }, text: async () => '', url }; } });
  assert.match(seen.accept, /^application\/rss\+xml/);
  assert.match(seen.accept, /\*\/\*;q=0\.1$/);
  assert.ok(seen['user-agent'], 'identifies itself');
});
