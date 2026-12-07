'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Registry = require('../src/registry');

const base = {
  id: 'nist-sp-800-86', title: 'Guide to Integrating Forensic Techniques into Incident Response', publisher: 'National Institute of Standards and Technology',
  authors: [], published: '2006-08', edition: null, url: 'https://csrc.nist.gov/pubs/sp/800/86/final', download_url: null, doi: '10.6028/NIST.SP.800-86',
  collection: '04', domains: ['digital-forensics'], technologies: ['forensics'], use_cases: ['digital-forensics/device'], jurisdiction: 'US', language: 'en',
  source_type: 'government', authority: 'government', access: 'open', licence: 'US Government work (17 U.S.C. 105)', licence_evidence: 'NIST publication',
  ingestion: 'permitted', status: 'authorised', retrieval: 'full-text', verified: '2026-12-07', verification: 'landing page 200', currency: 'current', superseded_by: null,
  summary: 'Guidance on forensic techniques in incident response.'
};

test('a complete, permitted government record validates', () => { const v = Registry.validate(base); assert.ok(v.ok, v.errors.join('; ')); });

test('governance: licensed standards cannot be marked for full-text ingestion', () => {
  const v = Registry.validate({ ...base, id: 'nfpa-921-2024', publisher: 'National Fire Protection Association', licence: '(c) NFPA' });
  assert.ok(!v.ok); assert.ok(v.errors.some(e => /licensed standards/.test(e)));
});

test('governance: full text needs ingestion permitted, and status must match ingestion', () => {
  assert.ok(!Registry.validate({ ...base, ingestion: 'metadata-only', status: 'metadata-only' }).ok, 'full-text retrieval with metadata-only ingestion');
  assert.ok(!Registry.validate({ ...base, status: 'licence-required' }).ok);
  assert.ok(Registry.validate({ ...base, ingestion: 'not-permitted', status: 'licence-required', retrieval: 'metadata' }).ok);
});

test('governance: restricted hosts are never fetched automatically', () => {
  const v = Registry.validate({ ...base, id: 'atf-x', url: 'https://www.atf.gov/file/1/download' });
  assert.ok(!v.ok); assert.ok(v.errors.some(e => /not fetched/.test(e)));
});

test('vocabulary and format checks', () => {
  assert.ok(!Registry.validate({ ...base, domains: ['firefighting'] }).ok);
  assert.ok(!Registry.validate({ ...base, use_cases: ['origin-cause/unknown'] }).ok);
  assert.ok(!Registry.validate({ ...base, doi: 'doi:10/abc' }).ok);
  assert.ok(!Registry.validate({ ...base, verification: '' }).ok);
  const { summary, ...noSummary } = base; assert.ok(!Registry.validate(noSummary).ok);
});

test('a catalogue record carries bibliographic details and the official link, never full text', () => {
  const e = { ...base, ingestion: 'not-permitted', status: 'licence-required', retrieval: 'metadata', access: 'purchase' };
  const { doc, chunks } = Registry.catalogueRecord(e, { root: path.join(__dirname, '..') });
  assert.equal(doc.id, 'ext:nist-sp-800-86'); assert.equal(doc.retrieval, 'metadata'); assert.equal(doc.knowledge, 'external');
  assert.equal(chunks.length, 1); assert.match(chunks[0].text, /not held in the knowledge base/);
  assert.ok(doc.links.includes('fain:domain/digital-forensics/use-case/device'));
});

test('every committed registry entry passes validation', () => {
  const r = Registry.load({ root: path.join(__dirname, '..') });
  assert.deepEqual(r.rejected, [], JSON.stringify(r.rejected.slice(0, 3)));
  const ids = r.entries.map(e => e.id); assert.equal(new Set(ids).size, ids.length);
  for (const e of r.entries) if (e.retrieval === 'full-text') assert.equal(e.ingestion, 'permitted', e.id);
});
