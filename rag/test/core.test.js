'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { tokens, normalizeArabic, isArabic } = require('../src/search/text');
const glossary = require('../src/search/glossary');
const { chunkSections } = require('../src/ingest/chunk');
const { compile } = require('../src/store/filters');
const { BM25 } = require('../src/search/bm25');

test('Arabic normalisation unifies letter forms and removes diacritics', () => {
  assert.equal(normalizeArabic('إِدَارَة'), normalizeArabic('ادارة'));
  assert.equal(normalizeArabic('مُسْتَشْفَى'), normalizeArabic('مستشفي'));
  assert.ok(isArabic('حريق')); assert.ok(!isArabic('fire'));
});

test('tokens: stop words removed, light stemming, codes kept', () => {
  assert.deepEqual(tokens('The investigators were spotting fires'), ['investigator', 'spot', 'fire']);
  assert.ok(tokens('NIST SP 800-86 guidance').includes('800-86'));
  assert.deepEqual(tokens('sharing shared share'), ['shar', 'shar', 'shar']);
  assert.ok(tokens('والحرائق في المباني').length >= 2);
});

test('glossary expands an Arabic question with English terms and the reverse', () => {
  const ar = glossary.expand('الطائرات بدون طيار');
  assert.ok(ar.some(t => t.t === tokens('drone')[0] && t.w < 1), 'English form added at lower weight');
  const en = glossary.expand('chain of custody');
  assert.ok(en.some(t => /[؀-ۿ]/.test(t.t) && t.w < 1), 'Arabic form added');
  assert.ok(en.filter(t => t.w === 1).every(t => !/[؀-ۿ]/.test(t.t)));
});

test('chunker keeps page numbers and headings, splits long text, keeps tables whole', () => {
  const long = Array.from({ length: 40 }, (_, i) => `Sentence ${i} describes a step of the method in some detail for the reader.`).join(' ');
  const cs = chunkSections([{ heading: 'Method', text: long, page: 4 }, { heading: 'Table 1', text: 'A | B\n1 | 2', page: 7, table: true }], { lang: 'en' });
  assert.ok(cs.length >= 3);
  assert.ok(cs.every(c => c.text.length <= 2600));
  assert.equal(cs[0].pageFrom, 4); assert.equal(cs[0].heading, 'Method');
  const t = cs.find(c => c.table); assert.equal(t.pageFrom, 7); assert.match(t.text, /A \| B/);
});

test('filters: collection, domain, synthetic and retrieval none', () => {
  const doc = { collection: '08', domains: ['origin-cause'], synthetic: true, retrieval: 'full-text', knowledge: 'illustrative' };
  assert.equal(compile({})({}, doc), true);
  assert.equal(compile({ excludeSynthetic: true })({}, doc), false);
  assert.equal(compile({ collections: ['01'] })({}, doc), false);
  assert.equal(compile({ domains: ['origin-cause'] })({}, doc), true);
  assert.equal(compile({})({}, { ...doc, retrieval: 'none' }), false);
  assert.equal(compile({ lang: 'ar' })({ lang: 'en' }, doc), false);
});

test('BM25 ranks the passage that matches more query terms first', () => {
  const b = new BM25();
  b.add('a', { title: 'Drone reconnaissance', text: 'Thermal cameras on drones show hot spots.' });
  b.add('b', { title: 'Insurance claims', text: 'Claims handling and referral.' });
  const r = b.search(tokens('thermal drone').map(t => ({ t, w: 1 })));
  assert.equal(r[0].id, 'a'); assert.equal(r.length, 1);
});
