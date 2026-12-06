'use strict';
/* The investigation lifecycle linked to the developed use cases (data/lifecycle.js useCases):
   every mapped use case exists and has a demonstration, every use case is practised somewhere,
   the stage's domain lists follow from the mapping, the new interface strings are bilingual and
   people-neutral, and the context layer links each stage to its use cases and back. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { src, CONTENT, demos } = require('./helpers');
const LC = require('../public/data/lifecycle.js');
const D = require('../public/data/domains.js');
const { corpus } = require('../scripts/export-context.js');

const ROLES = ['primary', 'supporting'];
const ARABIC = /[؀-ۿ]/;
const sorted = xs => [...xs].sort();

test('every mapped use case exists in its domain content and has a demonstration', () => {
  for (const s of LC.stages) {
    assert.ok(Array.isArray(s.useCases) && s.useCases.length, `${s.id}: use cases are mapped`);
    for (const x of s.useCases) {
      const c = CONTENT[x.domain];
      assert.ok(c, `${s.id}: domain ${x.domain} has content`);
      const u = c.useCases.find(y => y.id === x.uc);
      assert.ok(u, `${s.id}: ${x.domain}/${x.uc} is a use case of the domain`);
      assert.ok(demos(x.domain).exported.includes(u.demo), `${s.id}: ${x.domain}/${x.uc} has its demonstration (${u.demo})`);
    }
  }
});

test('roles are valid and no use case is mapped twice to one stage', () => {
  for (const s of LC.stages) {
    for (const x of s.useCases) assert.ok(ROLES.includes(x.role), `${s.id}: ${x.domain}/${x.uc} role "${x.role}"`);
    const keys = s.useCases.map(x => `${x.domain}/${x.uc}`);
    assert.equal(new Set(keys).size, keys.length, `${s.id}: duplicate use case`);
  }
});

test('every developed use case is practised in at least one stage', () => {
  const mapped = new Set(LC.stages.flatMap(s => s.useCases.map(x => `${x.domain}/${x.uc}`)));
  const all = Object.entries(CONTENT).flatMap(([id, c]) => c.useCases.map(u => `${id}/${u.id}`));
  assert.equal(all.length, 31, 'the 31 developed use cases');
  assert.deepEqual(all.filter(k => !mapped.has(k)), [], 'use cases not mapped to any stage');
});

test('each stage has at least one primary use case', () => {
  for (const s of LC.stages) assert.ok(s.useCases.some(x => x.role === 'primary'), `${s.id}: a primary use case`);
});

test('the stage domain lists agree with the use case mapping', () => {
  for (const s of LC.stages) {
    const all = new Set(s.useCases.map(x => x.domain));
    const leads = new Set(s.useCases.filter(x => x.role === 'primary').map(x => x.domain));
    const supports = [...all].filter(d => !leads.has(d));
    assert.deepEqual(sorted(s.domains.primary), sorted(leads), `${s.id}: a domain leads where one of its use cases is primary`);
    assert.deepEqual(sorted(s.domains.supporting), sorted(supports), `${s.id}: a domain supports where its use cases only contribute`);
  }
});

test('each decision gate names the role that decides, in both languages', () => {
  for (const s of LC.stages) {
    assert.ok(s.decider && s.decider.en.trim() && ARABIC.test(s.decider.ar), `${s.id}: decider`);
    assert.match(s.gate.en.toLowerCase(), new RegExp(s.decider.en.toLowerCase().split(/[ ,]/)[0].replace(/s$/, '')), `${s.id}: the gate text names the decider`);
  }
});

test('every lifecycle interface string has English and Arabic, with Arabic script', () => {
  const NEW = ['decidedBy', 'keyCount', 'cellLabel', 'practised', 'count', 'countOneDomain', 'countOne', 'ucCount', 'ucCountOne', 'useCase',
    'ucPrimary', 'ucSupporting', 'decides', 'openDemo', 'openDomain', 'follow', 'following', 'stopFollow', 'notHere', 'backToStage'];
  for (const k of NEW) assert.ok(LC.ui[k], `ui.${k} exists`);
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [k, v] of Object.entries(LC.ui)) {
    assert.ok(v && v.en.trim() && v.ar.trim(), `ui.${k}: English and Arabic`);
    assert.match(v.ar, ARABIC, `ui.${k}: Arabic script`);
    assert.equal(ph(v.ar), ph(v.en), `ui.${k}: placeholders`);
  }
});

test('the lifecycle wording is people-neutral', () => {
  assert.equal(LC.ui.human.en, 'Remains a human decision');
  assert.equal(LC.ui.human.ar, 'يبقى قراراً بشرياً');
  assert.equal(LC.ui.gateShort.en, 'Decision gate');
  assert.match(LC.ui.text.en, /AI informs\. People decide/);
  assert.match(LC.ui.text.ar, /الذكاء الاصطناعي يُبيّن، والقرار للإنسان/);
  assert.doesNotMatch(LC.ui.text.en, /investigator remains the final decision-maker/i);
  assert.match(LC.ui.draftNote.en, /linked to the developed use cases/i);
  assert.match(LC.ui.draftNote.en, /draft for review/i);
});

test('the context corpus links each stage to its use cases, and each use case back to its stages', () => {
  const docs = corpus().documents(), byId = new Map(docs.map(d => [d.id, d]));
  for (const s of LC.stages) {
    const stage = byId.get(`fain:lifecycle/${s.id}`);
    assert.ok(stage, `${s.id}: stage document`);
    assert.match(stage.text.en, /Remains a human decision:/, `${s.id}: people-neutral label`);
    assert.doesNotMatch(stage.text.en, /The investigator decides:/, `${s.id}: old label removed`);
    for (const x of s.useCases) {
      const id = `fain:domain/${x.domain}/use-case/${x.uc}`;
      assert.ok(stage.links.includes(id), `${s.id} links to ${id}`);
      assert.ok(byId.get(id).links.includes(stage.id), `${id} links back to ${s.id}`);
    }
  }
});

test('the view opens a demonstration through the domain view, and the domain view offers the way back', () => {
  const view = src('lifecycle.js'), dom = src('domain.js');
  assert.match(view, /DOM = window\.FAIN_DOMAIN/);
  assert.match(view, /DOM\.goto\(\{ id: domain, focus: [^}]*from: \{ view: 'lifecycle', stage: s\.id \} \}\)\) navigate\('domains'\)/);
  assert.match(dom, /goto: \(\{ id, tab = 'challenges', focus = null, from = null \}\)/, 'goto accepts a use case and the stage to return to');
  assert.match(dom, /data-dx-stage="\$\{S\.from\.stage\}"/, 'the back control returns to the stage');
  assert.match(view, /S\.k >= LC\.stages\.length - 1\) setPlaying\(false\)/, 'the journey pauses at the end');
  assert.match(view, /reduced\(\) \? 7000 : 5200/, 'and slows down for reduced motion');
});
