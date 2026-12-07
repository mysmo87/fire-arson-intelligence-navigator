'use strict';
/* Industry Outlook: the shared maturity vocabulary (four grades, three horizons), the five lenses, and
   themes whose maturity is assessed per application, each application graded on the evidence
   register with the uncertainty kept where evidence is insufficient. Predictive wildfire risk and
   predictive structural fire risk are separate themes. The assessments are qualitative: no adoption
   statistics, maturity scores or market projections, and no numbers other than years and those in a
   cited source title. Both languages everywhere, no em dashes, no draft wording, AI never worded
   as determining, no product or supplier wording, secondary sources acknowledged, and predictive
   risk grades never above the maturity data/maturity.js gives the matching use cases. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const O = require('../public/data/outlook.js');
const E = require('../public/data/evidence.js');
const T = require('../public/data/technologies.js');
const M = require('../public/data/maturity.js');

const ARABIC = /[؀-ۿ]/;
const GRADES = ['established', 'emerging', 'experimental', 'insufficient'];
const RANK = { insufficient: 0, experimental: 1, emerging: 2, established: 3 };
const maturity = uc => M.items.find(i => i.uc === uc).level;
const LENSES = ['firefighting', 'investigation', 'intelligence', 'response', 'prevention'];
const TECH = ['ai-ml', 'genai', 'agentic', 'rag', 'predictive', 'cv', 'twins', 'iot', 'drones', 'geo', 'network', 'forensics'];
const DOMAINS = ['emergency-response', 'origin-cause', 'arson-intelligence', 'digital-forensics', 'insurance-fraud', 'prevention-risk', 'ai-agentic'];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RAW = fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'outlook.js'), 'utf8');
const theme = id => O.themes.find(t => t.id === id);
const APPS = O.themes.flatMap(t => (t.applications || []).map(a => ({ t, a, at: `${t.id}/${a.id}` })));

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
const sentences = s => s.split(/(?<=[.!?])\s+/).filter(Boolean).length;

test('schema, review date and draft status', () => {
  assert.equal(O.schema, 'fain.outlook/1');
  assert.equal(O.reviewed, '2026-12-07');
  assert.equal(O.status, 'draft', 'grades await subject matter expert review');
  assert.deepEqual(Object.keys(O), ['schema', 'reviewed', 'status', 'grades', 'lenses', 'themes']);
});

test('four evidence grades: three set a horizon, insufficient evidence sets none', () => {
  assert.deepEqual(Object.keys(O.grades), GRADES);
  for (const g of GRADES) assert.deepEqual(Object.keys(O.grades[g]), ['title', 'horizon', 'text'], `grades.${g}`);
  assert.deepEqual(GRADES.map(g => O.grades[g].title.en), ['Established', 'Emerging', 'Experimental', 'Insufficient evidence']);
  assert.deepEqual(GRADES.map(g => O.grades[g].title.ar), ['راسخ', 'ناشئ', 'قيد البحث والتجريب', 'الأدلة غير كافية']);
  assert.deepEqual(GRADES.slice(0, 3).map(g => O.grades[g].horizon.en), ['Now', 'Next', 'Beyond']);
  assert.deepEqual(GRADES.slice(0, 3).map(g => O.grades[g].horizon.ar), ['الآن', 'المرحلة المقبلة', 'الأفق الأبعد']);
  assert.equal(O.grades.insufficient.horizon, null, 'insufficient evidence has no horizon');
  for (const g of GRADES) for (const k of ['title', 'text']) bilingual(O.grades[g][k], `grades.${g}.${k}`);
  for (const g of GRADES.slice(0, 3)) bilingual(O.grades[g].horizon, `grades.${g}.horizon`);
  assert.match(O.grades.established.text.en, /routine operational use/i);
  assert.match(O.grades.established.text.en, /published evidence/i);
  assert.match(O.grades.emerging.text.en, /pilots/i);
  assert.match(O.grades.emerging.text.en, /validated research moving into practice/i);
  assert.match(O.grades.experimental.text.en, /policy intentions/i);
  assert.match(O.grades.experimental.text.en, /no verified operational use/i);
  assert.match(O.grades.emerging.text.en, /known only from a secondary report/i);
  assert.match(O.grades.insufficient.text.en, /insufficient published evidence/i);
});

test('Outlook and Discover Technologies use the same grade titles', () => {
  assert.deepEqual(Object.keys(T.grades), GRADES);
  for (const g of GRADES) assert.deepEqual(O.grades[g].title, T.grades[g], `grades.${g}`);
});

test('five lenses, in the agreed order', () => {
  assert.deepEqual(O.lenses.map(l => l.id), LENSES);
  assert.deepEqual(O.lenses.map(l => l.title.en), ['The future of firefighting', 'The evolution of fire and arson investigation',
    'AI-powered investigative intelligence', 'Autonomous and connected emergency response', 'Predictive fire prevention']);
  for (const l of O.lenses) bilingual(l.title, `lenses.${l.id}`);
});

test('themes: unique ids, valid lenses, every lens used, and no theme-level grade', () => {
  assert.ok(O.themes.length >= 11 && O.themes.length <= 13, `found ${O.themes.length} themes`);
  const ids = O.themes.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, 'theme ids are unique');
  for (const t of O.themes) {
    assert.match(t.id, KEBAB, t.id);
    assert.equal(t.grade, undefined, `${t.id}: maturity is graded per application, not per theme`);
    assert.ok(Array.isArray(t.lenses) && t.lenses.length, `${t.id}: at least one lens`);
    assert.equal(new Set(t.lenses).size, t.lenses.length, `${t.id}: lenses listed once`);
    for (const l of t.lenses) assert.ok(LENSES.includes(l), `${t.id}: lens ${l}`);
  }
  for (const l of LENSES) assert.ok(O.themes.some(t => t.lenses.includes(l)), `${l}: at least one theme`);
});

test('every theme assesses two to five applications, each with its own grade and a note on where the evidence stops', () => {
  for (const t of O.themes) {
    assert.ok(Array.isArray(t.applications) && t.applications.length >= 2 && t.applications.length <= 5, `${t.id}: two to five applications`);
    const ids = t.applications.map(a => a.id);
    assert.equal(new Set(ids).size, ids.length, `${t.id}: application ids are unique`);
  }
  for (const { a, at } of APPS) {
    assert.match(a.id, KEBAB, at);
    assert.ok(GRADES.includes(a.grade), `${at}: grade ${a.grade}`);
    bilingual(a.title, `${at}.title`);
    bilingual(a.note, `${at}.note`);
    assert.equal(sentences(a.note.en), 1, `${at}: the note is one sentence`);
    assert.ok(Array.isArray(a.sources), `${at}: sources list`);
  }
  for (const g of GRADES) assert.ok(APPS.some(x => x.a.grade === g), `${g}: at least one application`);
});

test('levels are mixed inside a theme where the evidence differs', () => {
  const mixed = O.themes.filter(t => new Set(t.applications.map(a => a.grade)).size >= 2);
  assert.ok(mixed.length >= O.themes.length - 2, `themes mixing levels: ${mixed.map(t => t.id).join(', ')}`);
  /* drones and robots: thermal drones for water rescue established, police scene documentation emerging, docked
     drones (a trial known only from a secondary report) and autonomous robots experimental or insufficient */
  const d = theme('drones-robotics').applications;
  assert.equal(d.find(a => a.id === 'water-rescue').grade, 'established');
  assert.equal(d.find(a => a.id === 'scene-documentation').grade, 'emerging', 'as data/maturity.js grades scene documentation');
  assert.equal(d.find(a => a.id === 'docked-drones').grade, 'experimental', 'a pilot known only from a secondary report');
  assert.ok(['experimental', 'insufficient'].includes(d.find(a => a.id === 'autonomous-robots').grade));
});

test('application sources resolve in the register, and only insufficient evidence cites none', () => {
  for (const { a, at } of APPS) {
    assert.equal(new Set(a.sources).size, a.sources.length, `${at}: sources listed once`);
    for (const id of a.sources) {
      const ev = E.byId(id);
      assert.ok(ev, `${at}: ${id} is in the evidence register`);
      assert.ok(ev.verified <= O.reviewed, `${at}: ${id} verified by the review date`);
    }
    if (a.grade === 'insufficient') assert.deepEqual(a.sources, [], `${at}: insufficient evidence cites nothing`);
    else assert.ok(a.sources.length >= 1, `${at}: a ${a.grade} grade cites at least one source`);
  }
});

test('a theme’s sources are exactly the union of its applications’ sources', () => {
  for (const t of O.themes) {
    assert.ok(Array.isArray(t.sources) && t.sources.length >= 1, `${t.id}: at least one source`);
    assert.equal(new Set(t.sources).size, t.sources.length, `${t.id}: sources listed once`);
    const union = new Set(t.applications.flatMap(a => a.sources));
    assert.deepEqual([...t.sources].sort(), [...union].sort(), `${t.id}: sources equal the union of its applications' sources`);
  }
});

test('the wording of each application note fits its grade', () => {
  const intention = /\bintended\b|\bpolicy (?:commitment|recommendation|intention)\b|\bforesight\b|\bpromoted in EU policy\b/i;
  const notRoutine = /\b(?:pilot(?:ed|s)?|trials?|intended|examining|research)\b/i;
  for (const { a, at } of APPS) {
    if (intention.test(a.note.en)) assert.equal(a.grade, 'experimental', `${at}: a policy intention or foresight is experimental`);
    if (a.grade === 'established') assert.doesNotMatch(a.note.en, notRoutine, `${at}: an established application describes routine use`);
    if (a.grade === 'insufficient') assert.match(a.note.en, /\bno verified source\b|\binsufficient\b/i, `${at}: says that the evidence is missing`);
  }
});

test('predictive wildfire risk and predictive structural fire risk are separate themes, each graded honestly', () => {
  assert.equal(theme('predictive-risk'), undefined, 'the combined predictive-risk theme is split');
  const w = theme('wildfire-risk'), s = theme('structural-risk');
  assert.ok(w && s, 'both themes are present');
  assert.match(w.title.en, /wildfire/i);
  assert.match(s.title.en, /structural|building/i);
  for (const t of [w, s]) assert.ok(t.lenses.includes('prevention'), `${t.id}: prevention lens`);
  /* wildfire: danger rating, risk assessment and planning, all about wildfires */
  for (const re of [/danger/i, /risk assessment/i, /modelling|planning/i]) assert.ok(w.applications.some(a => re.test(a.title.en)), `wildfire-risk covers ${re}`);
  for (const a of w.applications) assert.doesNotMatch(a.title.en, /building|structur/i, `wildfire-risk/${a.id}: wildfire only`);
  /* data/maturity.js: the verified wildfire evidence concerns detection and burnt area mapping, not risk prediction */
  for (const a of w.applications) assert.ok(RANK[a.grade] <= RANK.experimental, `wildfire-risk/${a.id}: no wildfire risk prediction in practice has been verified`);
  /* structural: building risk models and inspection targeting, insufficient unless a register source supports more,
     and never above the maturity data/maturity.js gives the matching use cases */
  const ceiling = { 'building-risk-models': 'prevention-risk/predictive', 'inspection-targeting': 'prevention-risk/prioritise' };
  for (const [id, uc] of Object.entries(ceiling)) {
    const a = s.applications.find(x => x.id === id);
    assert.ok(a, `structural-risk/${id}`);
    if (!a.sources.length) assert.equal(a.grade, 'insufficient', `structural-risk/${id}`);
    assert.ok(RANK[a.grade] <= RANK[maturity(uc)], `structural-risk/${id}: graded ${a.grade}, above the ${maturity(uc)} maturity of ${uc}`);
  }
  for (const a of s.applications) {
    assert.ok(RANK[a.grade] <= RANK[maturity('prevention-risk/predictive')], `structural-risk/${a.id}: not graded above the verified evidence`);
    for (const id of a.sources) assert.doesNotMatch(E.byId(id).title, /wildfire/i, `structural-risk/${a.id}: does not rest on wildfire source ${id}`);
  }
  assert.match(s.limits.en, /\bevaluat\w*/i, 'structural-risk says where the evaluation of its evidence stops');
  assert.match(s.limits.en, /wildfires?/i, 'and that the wildfire evidence does not carry over');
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
    assert.ok(sentences(t.statement.en) <= 2, `${t.id}: statement in one or two sentences (${sentences(t.statement.en)})`);
    assert.doesNotMatch(t.limits.en, /\bgraded\b/i, `${t.id}: no theme-level grade in the limits`);
  }
});

test('secondary sources are acknowledged in the limits and in each application note', () => {
  for (const t of O.themes) {
    if (t.sources.some(id => E.byId(id).via)) assert.match(t.limits.en, /newsletter/i, `${t.id}: names the secondary newsletter`);
  }
  for (const { a, at } of APPS) {
    if (a.sources.some(id => E.byId(id).via)) assert.match(a.note.en, /secondary|newsletter/i, `${at}: a secondary report is described as such`);
  }
});

test('every string has English and Arabic, in Arabic script', () => {
  assert.ok(ALL.length > 150, `found ${ALL.length} strings`);
  for (const p of ALL) bilingual(p, p.at);
});

test('qualitative only: no statistics, scores or projections', () => {
  const stats = /\d+\s*%|٪|\bper ?cent\b|\bpercentage\b/i;
  const words = /\bmarkets?\b|\bCAGR\b|\badoption rates?\b|\bscor(?:e|es|ed|ing)\b|\bmaturity (?:level|score)s?\b|\bbillions?\b|\bmillions?\b|\btrillions?\b|\bforecast to reach\b/i;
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

test('no draft wording in either language', () => {
  for (const p of ALL) {
    assert.doesNotMatch(p.en, /\bdraft/i, `${p.at}: "${p.en}"`);
    assert.doesNotMatch(p.ar, /مسود/, `${p.at}: "${p.ar}"`);
  }
});

test('no em dashes', () => {
  const EM = String.fromCharCode(0x2014);
  for (const p of ALL) assert.ok(!p.en.includes(EM) && !p.ar.includes(EM), p.at);
  assert.ok(!RAW.includes(EM), 'outlook.js contains an em dash');
});

test('AI is never worded as making a determination', () => {
  const determinative = [
    /\b(?:AI|the model|the system|the algorithm|analytics)\s+(?:determines|decides|confirms|proves|concludes|establishes|identifies the (?:arsonist|suspect|offender|culprit))\b/i,
    /\b(?:guilty|culprit|confirmed arson|proven arson|the arsonist is)\b/i,
    /\bAI (?:finding|verdict|determination)s?\b/i,
    /\b(?:AI|models?|tools?|systems?|algorithms?|agents?|analytics|software)\s+(?:will\s+)?(?:determine|decide|confirm|prove|conclude|establish)s?\b/i
  ];
  for (const p of ALL) for (const re of determinative) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
});

/* Professional training is a legitimate industry topic and may be named. Commercial wording is judged
   by context (server/wording.js): storage appears only in a sector context. */
test('no product or supplier wording', () => {
  const W = require('../server/wording.js');
  const banned = /\bvendors?\b|\bcopilots?\b/i;
  assert.doesNotMatch(RAW, banned, 'outlook.js, comments included');
  for (const p of ALL) {
    assert.doesNotMatch(p.en, banned, `${p.at}: "${p.en}"`);
    assert.equal(W.commercial(p.en), null, p.at);
    assert.equal(W.capacityOutOfContext(p.en), null, p.at);
  }
});

test('British spelling', () => {
  const american = /\b(?:organiz\w*|prioritiz\w*|recogniz\w*|standardiz\w*|analyz\w*|modeling|behavior\w*|labeling|center|centers|program|programs|defense|license)\b/i;
  const names = /World Meteorological Organization/g; // an organisation's own name keeps its spelling
  for (const p of ALL) assert.doesNotMatch(p.en.replace(names, ''), american, `${p.at}: "${p.en}"`);
});
