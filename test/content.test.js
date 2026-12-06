'use strict';
/* Developed domains (Phase 2): every content file follows the shared data model
   (fain.domain/1), with unique ids, source metadata, a synthetic case, the six sections,
   one use case per focus area with its demonstration, and a scenario in which every
   determination passes through the investigator. The checks run for each developed domain. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ICONS, CONTENT, CASES, demos, both, src } = require('./helpers');
const D = require('../public/data/domains.js');
const OV = require('../public/data/oversight.js');
const SOURCES = require('../public/data/sources.js');
const REFS = require('../public/data/references.js');

const SRC_IDS = new Set(SOURCES.items.map(s => s.id));
const REF_IDS = new Set(REFS.items.map(r => r.id));
const unique = (xs, at) => assert.equal(new Set(xs).size, xs.length, `${at}: ids are unique`);

test('the source catalogue and references are complete', () => {
  unique(SOURCES.items.map(s => s.id), 'sources');
  for (const s of SOURCES.items) {
    assert.ok(SOURCES.kinds[s.kind], `${s.id}: kind`); assert.ok(ICONS.has(s.icon), `${s.id}: icon`);
    assert.equal(typeof s.personal, 'boolean'); assert.equal(typeof s.evidential, 'boolean');
    both(assert, s.name, s.id); both(assert, s.handling, s.id);
  }
  unique(REFS.items.map(r => r.id), 'references');
  for (const r of REFS.items) { assert.ok(REFS.kinds[r.kind], r.id); both(assert, r.title, r.id); both(assert, r.scope, r.id); }
});

test('only developed domains leave the framework level, and none is approved yet', () => {
  assert.ok(Object.keys(CONTENT).length >= 1);
  for (const m of D.domains) {
    if (CONTENT[m.id]) assert.ok(['draft', 'review'].includes(m.status), `${m.id}: developed content is draft or in review until approved`);
    else assert.equal(m.status, 'framework', `${m.id} stays at framework level until it is developed`);
  }
});

for (const [id, C] of Object.entries(CONTENT)) {
  const META = D.domains.find(m => m.id === id);
  const UC = new Set((C.useCases || []).map(u => u.id));

  test(`${id}: identity, status, case and references`, () => {
    assert.ok(META, `${id} is in the domain catalogue`);
    assert.equal(C.schema, 'fain.domain/1'); assert.equal(C.id, id);
    assert.equal(C.status, META.status, 'catalogue and content agree on the status');
    assert.match(C.version, /^FAIN_[A-Z0-9_]+$/); assert.match(C.reviewed, /^\d{4}-\d{2}-\d{2}$/);
    const K = CASES[C.case];
    assert.ok(K, `case ${C.case} is in cases/`);
    assert.equal(K.schema, 'fain.case/1'); assert.equal(K.synthetic, true);
    assert.ok((K.domains || []).includes(id), `case ${C.case} names the domain`);
    assert.match(K.ref, /^[A-Z]{2}-\d{4}/); both(assert, K.title, 'case title'); both(assert, K.summary, 'case summary');
    for (const r of C.references || []) assert.ok(REF_IDS.has(r), `reference ${r}`);
  });

  test(`${id}: challenges, evidence sources, outcomes and safeguards`, () => {
    const ch = C.challenges.items; both(assert, C.challenges.lead, 'challenges lead');
    assert.ok(ch.length >= 3 && ch.length <= 5); unique(ch.map(x => x.id), 'challenges');
    for (const x of ch) { assert.ok(ICONS.has(x.icon), x.icon); for (const k of ['title', 'text', 'stake']) both(assert, x[k], `challenge ${x.id}.${k}`); }

    const rows = C.evidence.rows; both(assert, C.evidence.lead, 'evidence lead');
    assert.ok(rows.length >= 5); unique(rows.map(x => x.id), 'evidence');
    const fed = new Set();
    for (const r of rows) {
      assert.ok(SRC_IDS.has(r.source), `${r.id}: source type "${r.source}" is in the catalogue`);
      assert.ok(ICONS.has(r.icon), r.icon);
      for (const k of ['name', 'gives', 'handling']) both(assert, r[k], `source ${r.id}.${k}`);
      assert.ok(r.uses.length >= 1, `${r.id}: feeds a use case`);
      for (const u of r.uses) { assert.ok(UC.has(u), `${r.id}: use case ${u}`); fed.add(u); }
    }
    assert.equal(fed.size, UC.size, 'every use case draws on at least one source');

    const o = C.outcomes; both(assert, o.lead, 'outcomes lead'); both(assert, o.note, 'outcomes note');
    assert.ok(o.items.length >= 3); unique(o.items.map(x => x.id), 'outcomes');
    for (const x of o.items) { assert.ok(ICONS.has(x.icon), x.icon); for (const k of ['from', 'to', 'measure']) both(assert, x[k], `outcome ${x.id}.${k}`); }
    assert.ok(o.preconditions.length >= 2); o.preconditions.forEach((p, i) => both(assert, p, `precondition ${i}`));

    const ov = C.oversight; both(assert, ov.lead, 'oversight lead');
    assert.ok(ov.items.length >= 4); unique(ov.items.map(x => x.id), 'safeguards');
    const safe = new Set();
    for (const x of ov.items) { assert.ok(ICONS.has(x.icon), x.icon); both(assert, x.risk, 'risk'); both(assert, x.safeguard, 'safeguard'); for (const u of x.uses) { assert.ok(UC.has(u), `safeguard ${x.id}: ${u}`); safe.add(u); } }
    assert.equal(safe.size, UC.size, 'every use case has at least one safeguard');
  });

  test(`${id}: one use case per focus area, with five parts, a demonstration and its limits`, () => {
    assert.equal(C.useCases.length, META.focus.length); unique([...UC], 'use cases');
    const { exported } = demos(id);
    for (const u of C.useCases) {
      assert.ok(ICONS.has(u.icon), `${u.id}: icon`);
      both(assert, u.summary, `${u.id}.summary`); both(assert, u.limits, `${u.id}.limits`);
      for (const p of D.useCaseParts) both(assert, u.parts[p.id], `${u.id}.parts.${p.id}`);
      assert.ok(exported.includes(u.demo), `${u.id}: demonstration "${u.demo}" is exported by demos/${id}.js`);
    }
  });

  test(`${id}: every string the demonstrations use exists`, () => {
    const { source } = demos(id);
    const keys = [...source.matchAll(/\bU\(\s*'(\w+)'/g)].map(m => m[1]);
    assert.ok(new Set(keys).size >= 20, `found ${new Set(keys).size} strings`);
    for (const k of new Set(keys)) both(assert, C.ui[k], `${id}.ui.${k}`);
    for (const [k, v] of Object.entries(C.ui)) both(assert, v, `${id}.ui.${k}`);
    assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB/, 'demonstrations call no service and store nothing');
  });

  test(`${id}: the scenario routes every determination through the investigator`, () => {
    const A = C.scenario, nodes = new Map(A.nodes.map(n => [n.id, n])), edges = new Set(A.edges.map(e => e.id));
    assert.ok(A.id); assert.equal(A.kind, 'synthetic'); both(assert, A.title, 'title'); both(assert, A.scenario, 'scenario'); both(assert, A.limitations, 'limitations');
    unique(A.nodes.map(n => n.id), 'nodes'); unique(A.edges.map(e => e.id), 'edges');
    for (const n of A.nodes) {
      assert.ok(n.x >= 0 && n.x <= 1000 && n.y >= 0 && n.y <= 560, `${n.id}: inside the 1000 × 560 box`);
      assert.ok(Object.keys(OV.layers).includes(n.kind), `${n.id}: kind`); assert.ok(ICONS.has(n.icon), `${n.id}: icon`);
    }
    for (const e of A.edges) assert.ok(nodes.has(e.from) && nodes.has(e.to), `${e.id}: endpoints`);
    assert.ok(A.steps.length >= 4);
    for (const [i, s] of A.steps.entries()) {
      both(assert, s.title, `step ${i + 1}`); both(assert, s.text, `step ${i + 1}`);
      for (const n of s.nodes) assert.ok(nodes.has(n), `step ${i + 1}: node ${n}`);
      for (const e of s.edges) assert.ok(edges.has(e), `step ${i + 1}: edge ${e}`);
    }
    const record = A.nodes.filter(n => n.kind === 'record').map(n => n.id);
    const final = A.edges.filter(e => record.includes(e.to) && nodes.get(e.from).kind === 'human').map(e => e.from);
    assert.ok(final.length >= 1, 'an investigator decision is recorded');
    for (const f of final) for (const e of A.edges.filter(x => x.to === f)) assert.equal(nodes.get(e.from).kind, 'human', `${f}: the determination follows investigator steps only (${e.id})`);
  });
}

test('the demonstration kit holds no domain content and calls no service', () => {
  const kit = src('demos/kit.js');
  assert.doesNotMatch(kit, /fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage/);
  assert.doesNotMatch(kit, /\{\s*en:\s*'/, 'kit strings live in data/domains.js');
});
