'use strict';
/* Discover Technologies (data/technologies.js): the twelve technologies in the agreed order, evidence
   graded only on sources in the evidence register, a human decision at the end of every flow, links
   to real use cases, and the content rules (both languages, no figures or ratings, no em dashes, no
   AI wording that reads as a determination, no banned words). */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { src, ICONS, CONTENT, both } = require('./helpers');

const T = require('../public/data/technologies.js');
const EV = require('../public/data/evidence.js');
const RAW = src('data/technologies.js');

const ORDER = ['ai-ml', 'genai', 'agentic', 'rag', 'predictive', 'cv', 'twins', 'iot', 'drones', 'geo', 'network', 'forensics'];
const GRADES = ['proven', 'emerging', 'speculative', 'unreviewed'];
const AREAS = ['data', 'skills', 'governance', 'legal', 'integration'];
/* use cases being added to their domains in parallel: accepted until they exist */
const PENDING = new Set(); // every linked use case now exists

/* every { en, ar } pair in the module, with its path */
function pairs(node, at = '', out = []) {
  if (node && typeof node === 'object') {
    if (typeof node.en === 'string') out.push({ at, en: node.en, ar: node.ar });
    else for (const [k, v] of Object.entries(node)) pairs(v, at ? `${at}.${k}` : k, out);
  }
  return out;
}
const ALL = pairs({ grades: T.grades, gradeNotes: T.gradeNotes, items: T.items });

test('the module is a UMD data file with the browser global FAIN_TECH', () => {
  assert.equal(T.schema, 'fain.technologies/1');
  assert.equal(T.reviewed, '2026-12-06');
  assert.equal(T.status, 'draft');
  const sandbox = {};
  sandbox.self = sandbox;
  vm.runInNewContext(RAW, sandbox);
  assert.ok(sandbox.FAIN_TECH, 'FAIN_TECH is defined in the browser');
  assert.deepEqual(Array.from(sandbox.FAIN_TECH.items, t => t.id), ORDER);
});

test('the twelve technologies, in the agreed order, with unique ids', () => {
  assert.deepEqual(T.items.map(t => t.id), ORDER);
  assert.equal(new Set(T.items.map(t => t.id)).size, ORDER.length);
  assert.deepEqual(Object.keys(T.grades), GRADES);
  for (const g of GRADES) both(assert, T.grades[g], `grades.${g}`);
  if (T.gradeNotes) assert.deepEqual(Object.keys(T.gradeNotes), GRADES);
});

test('every technology page is complete', () => {
  for (const t of T.items) {
    assert.ok(ICONS.has(t.icon), `${t.id}: icon "${t.icon}" exists`);
    for (const k of ['title', 'short', 'what', 'relevance']) both(assert, t[k], `${t.id}.${k}`);
    assert.ok(!/[.!?]\s+\S/.test(t.short.en), `${t.id}: short is one line`);
    const sentences = (t.what.en.match(/[.!?](\s|$)/g) || []).length;
    assert.ok(sentences >= 2 && sentences <= 3, `${t.id}: what is 2 or 3 sentences (${sentences})`);
    assert.ok(t.applications.length >= 3 && t.applications.length <= 5, `${t.id}: 3 to 5 applications`);
    t.applications.forEach((a, i) => both(assert, a, `${t.id}.applications.${i}`));
    assert.ok(t.considerations.length >= 3 && t.considerations.length <= 5, `${t.id}: 3 to 5 considerations`);
    for (const c of t.considerations) {
      assert.ok(AREAS.includes(c.area), `${t.id}: consideration area "${c.area}"`);
      both(assert, c.text, `${t.id}.considerations.${c.area}`);
    }
    assert.equal(new Set(t.considerations.map(c => c.area)).size, t.considerations.length, `${t.id}: one consideration per area`);
  }
});

test('applications say what a technology can support, never that it has been adopted', () => {
  const claim = /\b(?:is|are|has been|have been|was|were)\s+(?:now\s+)?(?:used|deployed|adopted|in use)\b|\badopted\b|\bwidely\b/i;
  for (const t of T.items) for (const a of t.applications) assert.doesNotMatch(a.en, claim, `${t.id}: "${a.en}"`);
});

test('how it works: four steps, the last a named person reviewing and deciding', () => {
  const person = /\b(?:investigator|analyst|commander|examiner|planner|inspector|officer|handler|manager)\b/i;
  const decides = /\b(?:decides?|reviews?|approves?|confirms?|judges?|checks?)\b/i;
  for (const t of T.items) {
    assert.equal(t.how.length, 4, `${t.id}: four steps`);
    t.how.forEach((s, i) => both(assert, s, `${t.id}.how.${i}`));
    const last = t.how[3].en;
    assert.match(last, person, `${t.id}: the last step names a person: "${last}"`);
    assert.match(last, decides, `${t.id}: the last step is a review or a decision: "${last}"`);
  }
});

test('evidence: graded only on sources in the evidence register', () => {
  for (const t of T.items) {
    assert.ok(t.evidence.length >= 2 && t.evidence.length <= 4, `${t.id}: 2 to 4 evidence entries`);
    assert.equal(new Set(t.evidence.map(e => e.id)).size, t.evidence.length, `${t.id}: evidence ids unique`);
    for (const e of t.evidence) {
      const at = `${t.id}/${e.id}`;
      assert.ok(typeof e.id === 'string' && e.id, `${at}: id`);
      assert.ok(GRADES.includes(e.grade), `${at}: grade "${e.grade}"`);
      both(assert, e.application, `${at}.application`);
      both(assert, e.assessment, `${at}.assessment`);
      assert.ok(Array.isArray(e.sources), `${at}: sources list`);
      assert.equal(new Set(e.sources).size, e.sources.length, `${at}: no repeated source`);
      for (const s of e.sources) assert.ok(EV.byId(s), `${at}: source ${s} is in the evidence register`);
      if (e.grade === 'unreviewed') {
        assert.deepEqual(e.sources, [], `${at}: an unreviewed entry cites nothing`);
        assert.match(e.assessment.en, /No published evidence\b.*\bverified for the portal yet/, `${at}: says that no evidence is verified yet`);
      } else {
        assert.ok(e.sources.length >= 1, `${at}: a ${e.grade} grade cites at least one source`);
      }
    }
  }
  /* the register genuinely supports at least one application of most technologies */
  const supported = T.items.filter(t => t.evidence.some(e => e.grade !== 'unreviewed')).map(t => t.id);
  assert.ok(supported.length >= 9, `technologies with verified evidence: ${supported.join(', ')}`);
  for (const id of ['rag', 'network']) assert.ok(T.items.find(t => t.id === id).evidence.every(e => e.grade === 'unreviewed'), `${id}: nothing in the register supports it yet`);
});

test('a source reported in INTERPOL Innovation Snapshots is called secondary in its assessment', () => {
  for (const t of T.items) for (const e of t.evidence) {
    const viaOnly = e.sources.length && e.sources.every(s => EV.byId(s).via);
    if (viaOnly) assert.match(e.assessment.en, /secondary/i, `${t.id}/${e.id}: secondary report`);
  }
});

test('every linked use case exists in its domain', () => {
  const known = new Set(Object.entries(CONTENT).flatMap(([d, c]) => (c.useCases || []).map(u => `${d}/${u.id}`)));
  for (const t of T.items) {
    assert.ok(t.useCases.length >= 1, `${t.id}: at least one use case`);
    const keys = t.useCases.map(u => `${u.domain}/${u.uc}`);
    assert.equal(new Set(keys).size, keys.length, `${t.id}: no repeated use case`);
    for (const k of keys) assert.ok(known.has(k) || PENDING.has(k), `${t.id}: use case ${k}`);
  }
  const has = (id, k) => T.items.find(t => t.id === id).useCases.some(u => `${u.domain}/${u.uc}` === k);
  for (const k of ['ai-agentic/statements', 'ai-agentic/reporting']) assert.ok(has('genai', k), `genai links ${k}`);
  for (const k of ['emergency-response/recon', 'origin-cause/documentation']) assert.ok(has('drones', k), `drones links ${k}`);
});

test('every string has English and Arabic', () => {
  assert.ok(ALL.length > 250, `found ${ALL.length} strings`);
  for (const p of ALL) {
    assert.ok(p.en.trim(), `${p.at}: English missing`);
    assert.ok(typeof p.ar === 'string' && p.ar.trim(), `${p.at}: Arabic missing`);
    assert.match(p.ar, /[؀-ۿ]/, `${p.at}: Arabic script expected`);
    assert.notEqual(p.ar, p.en, `${p.at}: Arabic is not a copy of the English`);
  }
});

test('no adoption figures, percentages, market sizes, scores or ratings', () => {
  const words = /market size|adoption rate|\bscor(?:e|es|ed|ing)\b|\bratings?\b|\bpercent(?:age)?s?\b|\bmaturity level\b/i;
  for (const p of ALL) {
    assert.doesNotMatch(p.en, /\d\s*%/, `${p.at}: no percentages`);
    assert.doesNotMatch(p.ar, /[%٪]/, `${p.at}: no percentages in Arabic`);
    assert.doesNotMatch(p.en, words, `${p.at}: "${p.en}"`);
    /* the only numbers in the text are years */
    for (const s of [p.en, p.ar]) for (const n of s.match(/[0-9٠-٩]+/g) || []) {
      assert.match(n, /^(?:19|20)\d\d$/, `${p.at}: "${n}" is not a year`);
    }
  }
});

test('no em dashes', () => {
  const EM = String.fromCharCode(0x2014);
  assert.ok(!RAW.includes(EM), 'data/technologies.js contains an em dash');
  for (const p of ALL) assert.ok(!p.en.includes(EM) && !p.ar.includes(EM), p.at);
});

test('AI is never worded as making a determination', () => {
  const determinative = [
    /\b(?:AI|the model|the system|the algorithm|analytics)\s+(?:determines|decides|confirms|proves|concludes|establishes|identifies the (?:arsonist|suspect|offender|culprit))\b/i,
    /\b(?:guilty|culprit|confirmed arson|proven arson|the arsonist is)\b/i,
    /\bAI (?:finding|verdict|determination)s?\b/i,
    /\b(?:AI|model|system|analytics|algorithm|agent|tool|software)\s+(?:determines?|decides?|confirms?|proves?|concludes?|establishes?)\b/i
  ];
  for (const p of ALL) for (const re of determinative) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
});

test('no banned words, products or suppliers', () => {
  const banned = /\b(?:storage|vendors?|copilots?|terabytes?|petabytes?|training|trainees?|exercises?|courses?|learners?)\b/i;
  assert.doesNotMatch(RAW, banned, 'data/technologies.js, comments included');
  for (const p of ALL) {
    assert.doesNotMatch(p.en, banned, p.at);
    assert.doesNotMatch(p.ar, /تدريب|متدرب|تمرين/, `${p.at}: Arabic wording of training`);
  }
});
