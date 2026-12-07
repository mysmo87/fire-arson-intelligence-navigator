'use strict';
/* Current industry practice and implementation considerations (fain.industry/1): the two new
   sections of every domain page. Structure, method references, use case coverage and the
   content rules (both languages, no em dashes, no figures or named organisations, no AI wording
   that reads as a determination, no commercial or teaching wording). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ICONS, CONTENT, both, src } = require('./helpers');
const IND = require('../public/data/industry.js');
const D = require('../public/data/domains.js');
const REFS = require('../public/data/references.js');

const AREAS = ['data', 'skills', 'governance', 'legal', 'integration'];
const REF_IDS = new Set(REFS.items.map(r => r.id));
/* use cases being added to their domains alongside this module: allowed until they land */
const PENDING = {}; // every referenced use case now exists
const useCases = id => new Set([...((CONTENT[id] && CONTENT[id].useCases) || []).map(u => u.id), ...(PENDING[id] || [])]);
const unique = (xs, at) => assert.equal(new Set(xs).size, xs.length, `${at}: ids are unique`);

/* every { en, ar } pair in the module, with its path */
function pairs(node, at = '', out = []) {
  if (node && typeof node === 'object') {
    if (typeof node.en === 'string') out.push({ at, en: node.en, ar: node.ar });
    else for (const [k, v] of Object.entries(node)) pairs(v, at ? `${at}.${k}` : k, out);
  }
  return out;
}
const ALL = pairs(IND);
const CODES = REFS.items.map(r => r.code);
const withoutCodes = s => CODES.reduce((t, c) => t.split(c).join(' '), s);

test('schema, review date, areas and the seven domains', () => {
  assert.equal(IND.schema, 'fain.industry/1');
  assert.match(IND.reviewed, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(['draft', 'review', 'approved'].includes(IND.status));
  assert.deepEqual(Object.keys(IND.areas), AREAS);
  for (const a of AREAS) both(assert, IND.areas[a], `area ${a}`);
  assert.deepEqual(Object.keys(IND.domains), D.domains.map(m => m.id), 'the seven domains, in catalogue order');
  for (const id of Object.keys(IND.domains)) assert.ok(CONTENT[id], `${id}: domain content is loaded`);
});

for (const [id, M] of Object.entries(IND.domains)) {
  const UC = useCases(id);

  test(`${id}: current industry practice`, () => {
    both(assert, M.practice.lead, `${id} practice lead`);
    const items = M.practice.items;
    assert.ok(items.length >= 3 && items.length <= 4, `${id}: three or four practice items`);
    unique(items.map(x => x.id), `${id} practice`);
    const covered = new Set();
    for (const x of items) {
      assert.match(x.id, /^[a-z][a-z0-9-]*$/, `${x.id}: id`);
      assert.ok(ICONS.has(x.icon), `${x.id}: icon "${x.icon}" is not defined`);
      both(assert, x.title, `${x.id}.title`); both(assert, x.text, `${x.id}.text`);
      assert.ok(Array.isArray(x.refs), `${x.id}: refs`);
      unique(x.refs, `${x.id} refs`);
      for (const r of x.refs) assert.ok(REF_IDS.has(r), `${x.id}: reference "${r}" is in references.js`);
      /* a standard is cited in the text, in both languages, exactly when it is listed */
      for (const r of REFS.items) {
        const listed = x.refs.includes(r.id);
        assert.equal(x.text.en.includes(r.code), listed, `${x.id}: ${r.code} cited in English ${listed ? 'and' : 'but not'} listed`);
        assert.equal(x.text.ar.includes(r.code), listed, `${x.id}: ${r.code} cited in Arabic ${listed ? 'and' : 'but not'} listed`);
      }
      assert.ok(Array.isArray(x.uses) && x.uses.length >= 1, `${x.id}: bears on a use case`);
      for (const u of x.uses) { assert.ok(UC.has(u), `${x.id}: "${u}" is a use case of ${id}`); covered.add(u); }
    }
    assert.deepEqual([...UC].filter(u => !covered.has(u)), [], `${id}: every use case appears in current practice`);
  });

  test(`${id}: implementation considerations`, () => {
    both(assert, M.considerations.lead, `${id} considerations lead`);
    const items = M.considerations.items;
    unique(items.map(x => x.id), `${id} considerations`);
    assert.equal(items.length, AREAS.length, `${id}: one consideration per area`);
    for (const a of AREAS) assert.equal(items.filter(x => x.area === a).length, 1, `${id}: area "${a}" exactly once`);
    const covered = new Set();
    for (const x of items) {
      assert.match(x.id, /^[a-z][a-z0-9-]*$/, `${x.id}: id`);
      assert.ok(AREAS.includes(x.area), `${x.id}: area "${x.area}"`);
      both(assert, x.title, `${x.id}.title`); both(assert, x.text, `${x.id}.text`);
      for (const c of CODES) assert.ok(!x.text.en.includes(c) && !x.text.ar.includes(c), `${x.id}: considerations cite no standard (they carry no refs)`);
      assert.ok(Array.isArray(x.uses) && x.uses.length >= 1, `${x.id}: bears on a use case`);
      for (const u of x.uses) { assert.ok(UC.has(u), `${x.id}: "${u}" is a use case of ${id}`); covered.add(u); }
    }
    assert.deepEqual([...UC].filter(u => !covered.has(u)), [], `${id}: every use case appears in the considerations`);
  });
}

test('every string has English and Arabic, with Arabic script', () => {
  assert.ok(ALL.length > 120, `found ${ALL.length} strings`);
  for (const p of ALL) {
    assert.ok(p.en.trim(), `${p.at}: English missing`);
    assert.ok(typeof p.ar === 'string' && p.ar.trim(), `${p.at}: Arabic missing`);
    assert.match(p.ar, /[\u0600-\u06FF]/, `${p.at}: Arabic text expected`);
  }
});

test('no em dashes', () => {
  const EM = String.fromCharCode(0x2014);
  assert.ok(!src('data/industry.js').includes(EM), 'industry.js contains an em dash');
  for (const p of ALL) assert.ok(!p.en.includes(EM) && !p.ar.includes(EM), p.at);
});

test('AI is never worded as making a determination', () => {
  const determinative = [
    /\b(?:AI|the model|the system|the algorithm|analytics)\s+(?:determines|decides|confirms|proves|concludes|establishes|identifies the (?:arsonist|suspect|offender|culprit))\b/i,
    /\b(?:guilty|culprit|confirmed arson|proven arson|the arsonist is)\b/i,
    /\bAI (?:finding|verdict|determination)s?\b/i,
    /\b(?:AI|models?|systems?|algorithms?|analytics|tools?|assistants?|agents?|scores?|indicators?|indications?|flags?)\s+(?:determine|decide|confirm|prove|conclude|establish)(?:s|es)?\b/i
  ];
  for (const p of ALL) for (const re of determinative) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
  for (const p of ALL) assert.doesNotMatch(p.ar, /الذكاء الاصطناعي\s+(?:يقرر|يحدد|يثبت|يؤكد|يستنتج)/, `${p.at}: "${p.ar}"`);
});

/* professional and staff training are legitimate topics; the portal never presents itself as a training product */
/* commercial wording is judged by context (server/wording.js): storage only in a sector context */
test('no commercial wording, and no training-product positioning', () => {
  const W = require('../server/wording.js');
  const banned = new RegExp('\\b(?:' + ['ven' + 'dors?', 'co' + 'pilots?',
    'trainees?', 'learners?', 'courses?', 'training (?:platform|application|tool|session|programme)s?'].join('|') + ')\\b', 'i');
  const code = src('data/industry.js').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(code, banned, 'industry.js');
  for (const p of ALL) {
    assert.doesNotMatch(p.en, banned, `${p.at}: "${p.en}"`);
    assert.equal(W.commercial(p.en), null, p.at);
    assert.equal(W.capacityOutOfContext(p.en), null, p.at);
  }
  for (const p of ALL) assert.doesNotMatch(p.ar, /متدرب|منصة تدريب/, `${p.at}: Arabic training-product wording`);
});

test('no figures and no named organisations beyond the cited standards', () => {
  const ACRONYMS = new Set(['AI', 'CCTV']);
  for (const p of ALL) {
    const en = withoutCodes(p.en).replace(/\b3D\b/g, ''), ar = withoutCodes(p.ar);
    assert.doesNotMatch(en, /\d/, `${p.at}: no figures in "${p.en}"`);
    assert.doesNotMatch(ar, /[0-9\u0660-\u0669\u06F0-\u06F9]/, `${p.at}: no figures in the Arabic`);
    const caps = (en.match(/\b[A-Z]{2,}\b/g) || []).filter(w => !ACRONYMS.has(w));
    assert.deepEqual(caps, [], `${p.at}: no organisation or product acronyms`);
  }
});

test('British spelling', () => {
  const american = /(?:organi|priori|optimi|analy|minimi|authori|recogni|standardi|characteri|summari|categori|utili|digiti)z|\b(?:center|color|behavior|defense|modeling|program|catalog)s?\b/i;
  for (const p of ALL) assert.doesNotMatch(p.en, american, `${p.at}: "${p.en}"`);
});
