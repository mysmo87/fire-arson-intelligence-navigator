'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const cfg = require('../src/config').load();
const N = require('../src/ingest/navigator');

const { docs, nav, release } = N.load(cfg);
const kb = docs.map(d => N.toKb(d, nav, release));

test('Collection 08 covers the whole Navigator corpus in English and Arabic', () => {
  assert.equal(kb.length, docs.length);
  assert.ok(kb.length >= 500);
  assert.ok(kb.every(x => x.doc.collection === '08'));
  const langs = new Set(kb.flatMap(x => x.chunks.map(c => c.lang)));
  assert.deepEqual([...langs].sort(), ['ar', 'en']);
  for (const x of kb) for (const c of x.chunks) if (c.lang === 'ar') assert.match(c.text, /[؀-ۿ]/, c.id);
});

test('only the synthetic cases and scenarios are illustrative', () => {
  const ill = kb.filter(x => x.doc.knowledge === 'illustrative');
  assert.ok(ill.length > 0);
  assert.ok(ill.every(x => ['case', 'scenario'].includes(x.doc.type) && x.doc.synthetic));
  assert.ok(kb.filter(x => x.doc.synthetic).every(x => x.doc.knowledge === 'illustrative'));
  assert.ok(kb.filter(x => x.doc.type === 'evidence').every(x => x.doc.knowledge === 'verified'));
});

test('relationships and navigation are kept', () => {
  const cctv = kb.find(x => x.doc.id === 'fain:domain/digital-forensics/use-case/cctv').doc;
  assert.deepEqual(cctv.useCases, ['digital-forensics/cctv']);
  assert.equal(cctv.navigate.tab, 'capabilities'); assert.equal(cctv.navigate.uc, 'cctv');
  assert.match(cctv.navigate.url, /^https:\/\/mysmo87\.github\.io\/fire-arson-intelligence-navigator\/\?view=domains&domain=digital-forensics/);
  const tech = kb.find(x => x.doc.id === 'fain:technology/drones').doc;
  assert.equal(tech.navigate.view, 'technologies'); assert.ok(tech.technologies.includes('drones'));
  assert.ok(kb.every(x => x.doc.navigate === null || typeof x.doc.navigate.url === 'string'));
  const unmapped = kb.filter(x => !x.doc.navigate).map(x => x.doc.id);
  assert.deepEqual(unmapped, []);
});
