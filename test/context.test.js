'use strict';
/* The context layer (public/context.js): a retrieval-ready view of the content for a future
   assistant. Every document has a unique, stable id, text in both languages, valid labels and
   links that resolve. It reports what is on screen, and it contains no AI and no service call. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { src, CONTENT } = require('./helpers');
const { corpus } = require('../scripts/export-context.js');
const D = require('../public/data/domains.js');

const C = corpus(), docs = C.documents(), byId = new Map(docs.map(d => [d.id, d]));

test('every document has a unique id, a type and text in both languages', () => {
  assert.equal(byId.size, docs.length, 'document ids are unique');
  for (const d of docs) {
    assert.match(d.id, /^fain:(domain|case|lifecycle|principle|source|reference|technology|pulse|event|outlook|evidence)\/[a-z0-9-]+(\/[a-z-]+\/[a-z0-9-]+)?$/, d.id);
    assert.ok(d.type, d.id);
    for (const k of ['title', 'text']) assert.ok(d[k] && d[k].en.trim() && d[k].ar.trim(), `${d.id}.${k}`);
    for (const l of d.labels) assert.ok(D.kinds[l] || l === 'synthetic', `${d.id}: label ${l}`);
    assert.equal(typeof d.synthetic, 'boolean');
  }
});

test('links resolve to documents in the corpus', () => {
  for (const d of docs) for (const l of d.links) assert.ok(byId.has(l), `${d.id} links to ${l}`);
});

test('the corpus covers the programme and every developed domain', () => {
  for (const m of D.domains) assert.ok(byId.has(`fain:domain/${m.id}`), m.id);
  for (const [id, c] of Object.entries(CONTENT)) {
    assert.ok(byId.has(`fain:case/${c.case}`), `${id}: case`);
    for (const u of c.useCases) {
      const d = byId.get(`fain:domain/${id}/use-case/${u.id}`);
      assert.ok(d, `${id}: use case ${u.id}`);
      assert.equal(d.status, D.domains.find(m => m.id === id).status, 'documents carry the review status of their domain');
      assert.ok(d.links.some(l => l.includes('/source/')), `${id}/${u.id}: links to its evidence sources`);
      assert.ok(d.links.some(l => l.includes('/safeguard/')), `${id}/${u.id}: links to its safeguards`);
    }
    assert.ok(byId.has(`fain:domain/${id}/scenario/${c.scenario.id}`), `${id}: scenario`);
  }
  for (const t of ['lifecycle-stage', 'principle', 'source-type', 'reference', 'case']) assert.ok(docs.some(d => d.type === t), t);
});

test('the portal journeys are in the corpus, published rather than synthetic, and linked to their evidence', () => {
  const TECH = require('../public/data/technologies.js'), OUT = require('../public/data/outlook.js'), PUL = require('../public/data/pulse.js'), EV = require('../public/data/evidence.js'), IND = require('../public/data/industry.js');
  for (const t of TECH.items) {
    const d = byId.get(`fain:technology/${t.id}`); assert.ok(d, t.id); assert.equal(d.synthetic, false);
    t.evidence.forEach((e, k) => { const a = byId.get(`fain:technology/${t.id}/assessment/${k + 1}`); assert.ok(a, `${t.id} assessment ${k + 1}`); assert.equal(a.meta.grade, e.grade); for (const s of e.sources) assert.ok(a.links.includes(`fain:evidence/${s}`), `${t.id}: ${s}`); });
  }
  for (const th of OUT.themes) {
    const d = byId.get(`fain:outlook/${th.id}`); assert.ok(d, th.id); assert.ok(th.sources.every(s => d.links.includes(`fain:evidence/${s}`)));
    for (const a of th.applications) { const x = byId.get(`fain:outlook/${th.id}/application/${a.id}`); assert.ok(x, `${th.id}/${a.id}`); assert.equal(x.meta.grade, a.grade); assert.ok(a.sources.every(s => x.links.includes(`fain:evidence/${s}`))); }
  }
  for (const x of PUL.curated) { const d = byId.get(`fain:pulse/${x.id}`); assert.ok(d, x.id); assert.equal(d.links[0], `fain:evidence/${x.evidence}`); }
  for (const e of EV.items) assert.equal(byId.get(`fain:evidence/${e.id}`).meta.url, e.url);
  for (const [dom, x] of Object.entries(IND.domains)) { for (const p of x.practice.items) assert.ok(byId.has(`fain:domain/${dom}/practice/${p.id}`)); }
  assert.ok(!docs.some(d => d.type === 'consideration'), 'implementation considerations are no longer indexed');
  for (const d of docs.filter(x => ['technology', 'assessment', 'pulse-item', 'event', 'outlook-theme', 'outlook-application', 'maturity', 'evidence', 'practice'].includes(x.type))) assert.equal(d.synthetic, false, d.id);
  assert.ok(!docs.some(d => d.meta && /^https?:/.test(String(d.meta.url)) && d.synthetic), 'only published documents carry a source link');
});

test('the view context follows the technology, Pulse and Outlook views', () => {
  const { create } = require('../public/context.js');
  const { bundle } = require('../scripts/export-context.js');
  const b = bundle();
  let view = { view: 'technologies', lang: 'en', technology: { id: 'drones' } };
  const ctx = create(() => b, () => view);
  let now = ctx.current();
  assert.equal(now.technology, 'drones'); assert.ok(now.documents.includes('fain:technology/drones'));
  assert.ok(now.documents.some(d => d.startsWith('fain:technology/drones/assessment/')));
  view = { view: 'outlook', lang: 'en', outlook: { lens: 'response' } }; now = ctx.current();
  assert.ok(now.documents.length && now.documents.every(d => d.startsWith('fain:outlook/')));
  view = { view: 'pulse', lang: 'en', pulse: { cat: 'implementations' } }; now = ctx.current();
  assert.ok(now.documents.length && now.documents.every(d => ctx.get(d).meta.category === 'implementations'));
  view = { view: 'domains', lang: 'en', domain: { id: 'ai-agentic', tab: 'overview' } }; now = ctx.current();
  for (const part of ['/challenge/', '/practice/', '/outcome/']) assert.ok(now.documents.some(d => d.includes(part)), `the overview names its ${part} documents`);
  for (const d of now.documents) assert.ok(ctx.get(d), `${d} resolves`);
});

test('the view context names the documents on screen', () => {
  const [id, c] = Object.entries(CONTENT)[0];
  const { create } = require('../public/context.js');
  const { bundle } = require('../scripts/export-context.js');
  const b = bundle();
  const view = { view: 'domains', lang: 'ar', domain: { id, tab: 'capabilities', open: 0 } };
  const seen = [];
  const ctx = create(() => b, () => view, d => seen.push(d));
  const now = ctx.current();
  assert.equal(now.domain, id); assert.equal(now.useCase, c.useCases[0].id); assert.equal(now.lang, 'ar');
  assert.ok(now.documents.includes(`fain:domain/${id}/use-case/${c.useCases[0].id}`));
  for (const d of now.documents) assert.ok(ctx.get(d), `${d} resolves`);
  ctx.publish(); assert.equal(seen.length, 1, 'publish announces the context once');
});

test('the context layer contains no AI, no service call and no storage', () => {
  const s = src('context.js');
  assert.doesNotMatch(s, /fetch\(|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|https?:\/\//);
});
