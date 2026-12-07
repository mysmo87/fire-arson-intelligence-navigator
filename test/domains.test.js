'use strict';
/* The seven domains, the investigation lifecycle and the oversight model: structure, the
   wording agreed in the programme brief, and the references between them. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const D = require('../public/data/domains.js');
const LC = require('../public/data/lifecycle.js');
const OV = require('../public/data/oversight.js');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');

/* the programme brief, in its own words; spelling follows British usage in the application */
const BRIEF = [
  ['Firefighting & Emergency Response', ['Incident command and situational awareness', 'Emergency resource optimization', 'Response time analytics', 'Fire incident monitoring', 'Drone and robotic reconnaissance']],
  ['Fire Origin & Cause Investigation', ['Fire scene documentation', 'Evidence correlation', 'Investigative hypothesis assessment', 'Incident reconstruction']],
  ['Arson & Criminal Intelligence', ['Cross-case linkage analysis', 'Relationship and network analysis', 'Geographic and temporal patterns', 'Criminal intelligence integration']],
  ['Digital & Forensic Intelligence', ['Digital evidence analysis', 'CCTV and multimedia intelligence', 'Forensic laboratory findings', 'Evidence timeline reconstruction']],
  ['Insurance & Financial Fraud Investigation', ['Suspicious insurance claims', 'Financial motive analysis', 'Fraud risk indicators', 'Connections between entities and historical incidents']],
  ['Fire Prevention & Risk Assessment', ['Predictive fire risk analytics', 'Building and facility risk profiling', 'Inspection prioritization', 'Historical incident pattern analysis']],
  ['AI & Agentic Investigation', ['AI-powered investigation assistants', 'Intelligent case file review', 'Chain-of-custody verification support', 'Investigative knowledge assistants', 'Automated report generation with human approval', 'Generative AI for interview and statement summaries']]
];
const british = s => s.replace(/(optimi|prioriti)z/g, '$1s');
const LIFECYCLE = ['Incident Response', 'Scene Documentation', 'Evidence Collection', 'Forensic Analysis', 'Intelligence Correlation', 'Case Review', 'Final Investigation Report'];

/* icon names defined by the shell and the shared components */
const ICONS = new Set(['aispark',
  ...[...src('app.js').matchAll(/^\s{2}(\w+):\s*'</gm)].map(m => m[1]),
  ...[...src('flow.js').matchAll(/^\s{4}(\w+):\s*'</gm)].map(m => m[1])]);
const MOTIFS = new Set([...src('motifs.js').matchAll(/^\s{4}(\w+)\s*(?::|\()/gm)].map(m => m[1]));

test('seven domains, in the order and with the titles of the brief', () => {
  assert.equal(D.domains.length, 7);
  assert.deepEqual(D.domains.map(m => m.title.en), BRIEF.map(b => b[0]));
  assert.deepEqual(D.domains.map(m => m.num), ['01', '02', '03', '04', '05', '06', '07']);
  assert.equal(new Set(D.domains.map(m => m.id)).size, 7, 'domain ids are unique');
});

test('each domain has exactly the focus areas of the brief', () => {
  D.domains.forEach((m, i) => assert.deepEqual(m.focus.map(f => f.en), BRIEF[i][1].map(british), m.id));
});

test('each domain has a complete identity', () => {
  for (const m of D.domains) {
    for (const k of ['title', 'tagline', 'intro']) assert.ok(m[k] && m[k].en && m[k].ar, `${m.id}.${k}`);
    assert.match(m.accent, /^#[0-9A-F]{6}$/i, `${m.id}: accent`);
    assert.ok(ICONS.has(m.icon), `${m.id}: icon "${m.icon}" is not defined`);
    assert.ok(MOTIFS.has(m.motif), `${m.id}: motif "${m.motif}" is not drawn by motifs.js`);
    assert.ok(Object.keys(D.status).includes(m.status), `${m.id}: status`);
  }
  assert.equal(new Set(D.domains.map(m => m.accent.toLowerCase())).size, 7, 'each domain has its own accent');
});

/* The development status of each domain is checked with its content in content.test.js. */

test('every use case page has five sections, the overview in three parts, each with a blueprint', () => {
  assert.deepEqual(D.tabs.map(t => t.id), ['overview', 'help', 'evidence', 'capabilities', 'applications']);
  const overview = D.tabs[0];
  assert.deepEqual(overview.title, { en: 'Operational overview', ar: 'نظرة تشغيلية عامة' });
  assert.deepEqual(overview.parts.map(p => p.id), ['challenges', 'practice', 'outcomes'], 'challenges, current practice and outcomes on one tab');
  assert.deepEqual(overview.parts.map(p => p.title.en), ['Operational challenges', 'Current industry practice', 'Potential operational outcomes']);
  for (const t of [...D.tabs.filter(x => !x.parts), ...overview.parts]) {
    assert.ok(ICONS.has(t.icon), `section ${t.id}: icon`);
    assert.match(t.title.ar, /[\u0600-\u06FF]/, `section ${t.id}: Arabic title`);
    const b = D.blueprints[t.id];
    assert.ok(b && b.lead && b.lead.en, `section ${t.id}: blueprint lead`);
    if (t.id !== 'capabilities') assert.ok(b.items && b.items.length >= 3, `section ${t.id}: blueprint items`);
  }
  assert.ok(ICONS.has(overview.icon), 'overview: icon');
  /* implementation considerations are no longer a section of the use case page */
  assert.ok(!('oversight' in D.blueprints), 'no implementation considerations blueprint');
  for (const k of ['considerationsTitle', 'safeguardsTitle', 'principlesApply', 'openOversight']) assert.ok(!(k in D.ui), `no "${k}" string`);
  assert.ok(!JSON.stringify(D.tabs).includes('Implementation considerations'));
  assert.deepEqual(D.useCaseParts.map(p => p.id), ['challenge', 'data', 'capability', 'decision', 'outcome']);
  for (const p of D.useCaseParts) assert.ok(ICONS.has(p.icon), `use case part ${p.id}: icon`);
});

test('content labels cover synthetic data, indications and decisions', () => {
  for (const k of ['synthetic', 'indication', 'decision', 'illustrative', 'template', 'draft']) assert.ok(D.kinds[k] && D.kinds[k].en, k);
  assert.match(D.kinds.indication.en, /requires human verification/i);
  assert.match(D.kinds.decision.en, /^Human decision point$/);
  assert.deepEqual(Object.keys(OV.kindNotes).sort(), Object.keys(D.kinds).sort(), 'every label is explained on the oversight page');
});

test('the lifecycle has the seven stages of the brief, in order', () => {
  assert.deepEqual(LC.stages.map(s => s.title.en), LIFECYCLE);
  assert.deepEqual(LC.stages.map(s => s.num), ['01', '02', '03', '04', '05', '06', '07']);
});

test('the investigator decides at every stage', () => {
  for (const s of LC.stages) {
    assert.ok(s.human && s.human.en, `${s.id}: what remains the investigator's`);
    assert.ok(s.gate && s.gate.en, `${s.id}: decision gate`);
    assert.match(s.gate.en, /investigator|incident commander|examiners?|analyst|supervisor/i, `${s.id}: the gate names who decides`);
    assert.ok(ICONS.has(s.icon), `${s.id}: icon`);
  }
  assert.match(LC.stages[LC.stages.length - 1].gate.en, /investigator .*approves.*signs/i, 'the final report is approved and signed by the investigator');
});

test('the lifecycle mapping uses real domains and involves every domain', () => {
  const ids = new Set(D.domains.map(m => m.id)), seen = new Set();
  for (const s of LC.stages) {
    assert.ok(s.domains.primary.length >= 1, `${s.id}: at least one leading domain`);
    for (const id of [...s.domains.primary, ...s.domains.supporting]) { assert.ok(ids.has(id), `${s.id}: unknown domain ${id}`); seen.add(id); }
    assert.equal(s.domains.primary.filter(id => s.domains.supporting.includes(id)).length, 0, `${s.id}: a domain both leads and supports`);
  }
  assert.deepEqual([...seen].sort(), [...ids].sort());
});

test('six oversight principles, with the investigator first', () => {
  assert.equal(OV.principles.length, 6);
  assert.equal(OV.principles[0].id, 'decides');
  for (const p of OV.principles) assert.ok(ICONS.has(p.icon), `${p.id}: icon`);
  assert.equal(OV.split.ai.length, OV.split.human.length, 'the AI and investigator lists are parallel');
});

test('the decision-gate workflow is consistent and routes through the investigator', () => {
  const A = OV.flow, nodes = new Set(A.nodes.map(n => n.id)), edges = new Set(A.edges.map(e => e.id));
  for (const n of A.nodes) {
    assert.ok(n.x >= 0 && n.x <= 1000 && n.y >= 0 && n.y <= 560, `${n.id}: inside the 1000 × 560 box`);
    assert.ok(Object.keys(OV.layers).includes(n.kind), `${n.id}: kind`);
    assert.ok(ICONS.has(n.icon), `${n.id}: icon`);
  }
  for (const e of A.edges) assert.ok(nodes.has(e.from) && nodes.has(e.to), `${e.id}: endpoints`);
  for (const [i, s] of A.steps.entries()) {
    for (const id of s.nodes) assert.ok(nodes.has(id), `step ${i + 1}: node ${id}`);
    for (const id of s.edges) assert.ok(edges.has(id), `step ${i + 1}: edge ${id}`);
  }
  const human = new Set(A.nodes.filter(n => n.kind === 'human').map(n => n.id));
  const toRecord = A.edges.filter(e => e.to === 'log').map(e => e.from);
  assert.ok(toRecord.some(id => human.has(id)), 'the investigator decision is recorded');
  assert.ok(!A.edges.some(e => A.nodes.find(n => n.id === e.from).kind === 'ai' && human.has(e.to) && e.to === 'dec'), 'an AI indication never goes straight to a decision');
});
