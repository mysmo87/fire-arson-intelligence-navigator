'use strict';
/* Industry Outlook: the three evidence grades and their horizons, the five lenses, and themes that
   each cite the evidence register. The assessments are qualitative: no adoption statistics, maturity
   scores or market projections, and no numbers other than years and those in a cited source title.
   Both languages everywhere, no em dashes, AI never worded as determining, vendor-neutral and
   visitor-neutral wording, and secondary sources acknowledged in each theme's limits. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const O = require('../public/data/outlook.js');
const E = require('../public/data/evidence.js');

const ARABIC = /[؀-ۿ]/;
const GRADES = ['proven', 'emerging', 'speculative'];
const LENSES = ['firefighting', 'investigation', 'intelligence', 'response', 'prevention'];
const TECH = ['ai-ml', 'genai', 'agentic', 'rag', 'predictive', 'cv', 'twins', 'iot', 'drones', 'geo', 'network', 'forensics'];
const DOMAINS = ['emergency-response', 'origin-cause', 'arson-intelligence', 'digital-forensics', 'insurance-fraud', 'prevention-risk', 'ai-agentic'];

/* every { en, ar } pair in a data tree, with its path */
function pairs(node, at = '', out = []) {
  if (node && typeof node === 'object') {
    if ('en' in node || 'ar' in node) out.push({ at, en: node.en, ar: node.ar });
    else for (const [k, v] of Object.entries(node)) pairs(v, at ? `${at}.${k}` : k, out);
  }
  return out;
}
const ALL = pairs({ grades: O.grades, lenses: O.lenses, themes: O.themes }, 'outlook');
const bilingual = (o, at) => {
  assert.ok(o && typeof o.en === 'string' && o.en.trim(), `${at}: English missing`);
  assert.ok(typeof o.ar === 'string' && o.ar.trim(), `${at}: Arabic missing`);
  assert.match(o.ar, ARABIC, `${at}: Arabic script expected`);
};

test('schema, review date and draft status', () => {
  assert.equal(O.schema, 'fain.outlook/1');
  assert.equal(O.reviewed, '2026-12-06');
  assert.equal(O.status, 'draft', 'grades await subject matter expert review');
});

test('three evidence grades, each setting its horizon', () => {
  assert.deepEqual(Object.keys(O.grades), GRADES);
  assert.deepEqual(GRADES.map(g => O.grades[g].horizon.en), ['Now', 'Next', 'Beyond']);
  assert.deepEqual(GRADES.map(g => O.grades[g].title.en), ['Proven', 'Emerging', 'Speculative']);
  for (const g of GRADES) for (const k of ['title', 'horizon', 'text']) bilingual(O.grades[g][k], `grades.${g}.${k}`);
  assert.match(O.grades.proven.text.en, /routine operational use/i);
  assert.match(O.grades.proven.text.en, /published evidence/i);
  assert.match(O.grades.emerging.text.en, /pilots/i);
  assert.match(O.grades.speculative.text.en, /policy intentions/i);
  assert.match(O.grades.speculative.text.en, /clearly marked/i);
});

test('five lenses, in the agreed order', () => {
  assert.deepEqual(O.lenses.map(l => l.id), LENSES);
  assert.deepEqual(O.lenses.map(l => l.title.en), ['The future of firefighting', 'The evolution of fire and arson investigation',
    'AI-powered investigative intelligence', 'Autonomous and connected emergency response', 'Predictive fire prevention']);
  for (const l of O.lenses) bilingual(l.title, `lenses.${l.id}`);
});

test('themes: unique ids, valid grades and lenses, every grade and lens used', () => {
  assert.ok(O.themes.length >= 10 && O.themes.length <= 11, `found ${O.themes.length} themes`);
  const ids = O.themes.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, 'theme ids are unique');
  for (const t of O.themes) {
    assert.match(t.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, t.id);
    assert.ok(GRADES.includes(t.grade), `${t.id}: grade ${t.grade}`);
    assert.ok(Array.isArray(t.lenses) && t.lenses.length, `${t.id}: at least one lens`);
    assert.equal(new Set(t.lenses).size, t.lenses.length, `${t.id}: lenses listed once`);
    for (const l of t.lenses) assert.ok(LENSES.includes(l), `${t.id}: lens ${l}`);
  }
  for (const g of GRADES) assert.ok(O.themes.some(t => t.grade === g), `${g}: at least one theme`);
  for (const l of LENSES) assert.ok(O.themes.some(t => t.lenses.includes(l)), `${l}: at least one theme`);
  const order = O.themes.map(t => GRADES.indexOf(t.grade));
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'themes run from proven to speculative');
});

test('every theme cites the evidence register, and only verified items', () => {
  for (const t of O.themes) {
    assert.ok(Array.isArray(t.sources) && t.sources.length >= 1, `${t.id}: at least one source`);
    assert.equal(new Set(t.sources).size, t.sources.length, `${t.id}: sources listed once`);
    for (const id of t.sources) {
      const ev = E.byId(id);
      assert.ok(ev, `${t.id}: ${id} is in the evidence register`);
      assert.ok(ev.verified <= O.reviewed, `${t.id}: ${id} verified by the review date`);
    }
  }
});

test('technology and domain tags are valid', () => {
  for (const t of O.themes) {
    assert.ok(Array.isArray(t.technologies), `${t.id}: technologies`);
    assert.ok(Array.isArray(t.domains) && t.domains.length, `${t.id}: at least one domain`);
    assert.equal(new Set(t.technologies).size, t.technologies.length, `${t.id}: technologies listed once`);
    assert.equal(new Set(t.domains).size, t.domains.length, `${t.id}: domains listed once`);
    for (const x of t.technologies) assert.ok(TECH.includes(x), `${t.id}: technology ${x}`);
    for (const d of t.domains) assert.ok(DOMAINS.includes(d), `${t.id}: domain ${d}`);
  }
});

test('every theme states its evidence, limits, opportunities, challenges and what to watch', () => {
  for (const t of O.themes) {
    for (const k of ['title', 'statement', 'limits', 'watch']) bilingual(t[k], `${t.id}.${k}`);
    for (const k of ['opportunities', 'challenges']) {
      assert.ok(Array.isArray(t[k]) && t[k].length >= 2 && t[k].length <= 3, `${t.id}: two or three ${k}`);
      t[k].forEach((x, i) => bilingual(x, `${t.id}.${k}.${i}`));
    }
    const sentences = t.statement.en.split(/(?<=[.!?])\s+/).filter(Boolean).length;
    assert.ok(sentences <= 2, `${t.id}: statement in one or two sentences (${sentences})`);
  }
});

test('secondary sources are acknowledged in the limits', () => {
  for (const t of O.themes) {
    if (t.sources.some(id => E.byId(id).via)) assert.match(t.limits.en, /newsletter/i, `${t.id}: names the secondary newsletter`);
  }
});

test('every string has English and Arabic, in Arabic script', () => {
  assert.ok(ALL.length > 100, `found ${ALL.length} strings`);
  for (const p of ALL) bilingual(p, p.at);
});

test('qualitative only: no statistics, scores or projections', () => {
  const stats = /\d+\s*%|٪|\bper ?cent\b|\bpercentage\b/i;
  const words = /\bmarkets?\b|\bCAGR\b|\badoption rates?\b|\bscor(?:e|es|ed|ing)\b|\bbillions?\b|\bmillions?\b|\btrillions?\b|\bforecast to reach\b/i;
  const western = s => s.replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0));
  const digits = s => western(s).match(/\d+(?:[.,]\d+)*/g) || [];
  const year = n => /^(19|20)\d{2}$/.test(n);
  const check = (node, at, allowed) => {
    for (const p of pairs(node, at)) {
      for (const s of [p.en, p.ar]) assert.doesNotMatch(s, stats, `${p.at}: "${s}"`);
      assert.doesNotMatch(p.en, words, `${p.at}: "${p.en}"`);
      for (const s of [p.en, p.ar]) for (const n of digits(s)) assert.ok(year(n) || allowed.has(n), `${p.at}: the number ${n} is neither a year nor in a cited source title`);
    }
  };
  check({ grades: O.grades, lenses: O.lenses }, 'outlook', new Set());
  for (const t of O.themes) {
    const allowed = new Set(t.sources.flatMap(id => digits(E.byId(id).title)));
    check(t, t.id, allowed);
  }
});

test('no em dashes', () => {
  const EM = String.fromCharCode(0x2014);
  for (const p of ALL) assert.ok(!p.en.includes(EM) && !p.ar.includes(EM), p.at);
  assert.ok(!fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'outlook.js'), 'utf8').includes(EM), 'outlook.js contains an em dash');
});

test('AI is never worded as making a determination', () => {
  const determinative = [
    /\b(?:AI|the model|the system|the algorithm|analytics)\s+(?:determines|decides|confirms|proves|concludes|establishes|identifies the (?:arsonist|suspect|offender|culprit))\b/i,
    /\b(?:guilty|culprit|confirmed arson|proven arson|the arsonist is)\b/i,
    /\bAI (?:finding|verdict|determination)s?\b/i,
    /\b(?:AI|models?|tools?|systems?|algorithms?)\s+(?:will\s+)?(?:determine|decide|confirm|prove|conclude|establish)s?\b/i
  ];
  for (const p of ALL) for (const re of determinative) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
});

test('vendor-neutral and visitor-neutral wording', () => {
  const banned = /\bstorage\b|\bvendors?\b|\bcopilots?\b|\bterabytes?\b|\bpetabytes?\b|\btrain(?:ing|ee|ees|ed|s)?\b|\bexercises?\b|\bcourses?\b|\blearners?\b/i;
  const bannedAr = /تدريب|متدرّ?ب|دورة تدريبية/;
  for (const p of ALL) {
    assert.doesNotMatch(p.en, banned, `${p.at}: "${p.en}"`);
    assert.doesNotMatch(p.ar, bannedAr, `${p.at}: "${p.ar}"`);
  }
});

test('British spelling', () => {
  const american = /\b(?:organiz\w*|prioritiz\w*|recogniz\w*|standardiz\w*|analyz\w*|modeling|behavior\w*|labeling|center|centers|program|programs|defense|license)\b/i;
  const names = /World Meteorological Organization/g; // an organisation's own name keeps its spelling
  for (const p of ALL) assert.doesNotMatch(p.en.replace(names, ''), american, `${p.at}: "${p.en}"`);
});
