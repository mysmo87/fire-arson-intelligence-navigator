'use strict';
/* Real-world maturity by use case (data/maturity.js) and the verified applications in the evidence
   register (data/evidence.js `impl`, `country`, `uses`, `summary`): one assessment for every portal
   use case, a level from the shared vocabulary that fits the evidence it cites, sources only from the
   register (none, and only none, when the evidence is insufficient: no context sources are allowed),
   secondary reports called secondary, wildfire and structural predictive risk kept apart, and the
   content rules (both languages, no figures or ratings, numbers only as years unless part of a cited
   source's title, no em dashes, no AI wording that reads as a determination, no banned words). */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { src, CONTENT, both } = require('./helpers');

const M = require('../public/data/maturity.js');
const EV = require('../public/data/evidence.js');
const D = require('../public/data/domains.js');
const RAW = src('data/maturity.js');

const LEVELS = ['established', 'emerging', 'experimental', 'insufficient'];
const IMPL = ['operational', 'pilot', 'research'];
/* every use case, in portal order: domains in the order of data/domains.js, use cases as in content */
const ORDER = D.domains.filter(d => CONTENT[d.id]).flatMap(d => CONTENT[d.id].useCases.map(u => `${d.id}/${u.id}`));
const KNOWN = new Set(ORDER);
const APPS = EV.items.filter(x => x.uses !== undefined || x.impl !== undefined);
const SUMMARISED = EV.items.filter(x => x.summary !== undefined);

/* every { en, ar } pair, with its path */
function pairs(node, at = '', out = []) {
  if (node && typeof node === 'object') {
    if (typeof node.en === 'string') out.push({ at, en: node.en, ar: node.ar });
    else for (const [k, v] of Object.entries(node)) pairs(v, at ? `${at}.${k}` : k, out);
  }
  return out;
}
const ALL = pairs({ levels: M.levels, items: Object.fromEntries(M.items.map(x => [x.uc, { application: x.application, assessment: x.assessment }])) });
const SUMMARIES = SUMMARISED.map(x => ({ at: `${x.id}.summary`, en: x.summary.en, ar: x.summary.ar, titles: [x.title] }));
/* the source titles a string may quote numbers from: those its item cites */
const titlesOf = uc => (M.items.find(x => x.uc === uc).sources || []).map(s => EV.byId(s).title);
const TEXTS = [
  ...ALL.map(p => ({ ...p, titles: p.at.startsWith('items.') ? titlesOf(p.at.split('.')[1]) : [] })),
  ...SUMMARIES
];

test('the module is a UMD data file with the browser global FAIN_MATURITY', () => {
  assert.equal(M.schema, 'fain.maturity/1');
  assert.equal(M.reviewed, '2026-12-07');
  assert.deepEqual(Object.keys(M), ['schema', 'reviewed', 'levels', 'items']);
  const sandbox = {};
  sandbox.self = sandbox;
  vm.runInNewContext(RAW, sandbox);
  assert.ok(sandbox.FAIN_MATURITY, 'FAIN_MATURITY is defined in the browser');
  assert.equal(sandbox.FAIN_MATURITY.items.length, M.items.length);
});

test('the four levels, their titles and their meanings', () => {
  assert.deepEqual(Object.keys(M.levels), LEVELS);
  for (const k of LEVELS) {
    assert.deepEqual(Object.keys(M.levels[k]), ['title', 'text'], `levels.${k}`);
    both(assert, M.levels[k].title, `levels.${k}.title`);
    both(assert, M.levels[k].text, `levels.${k}.text`);
  }
  assert.deepEqual(LEVELS.map(k => M.levels[k].title.en), ['Established', 'Emerging', 'Experimental', 'Insufficient evidence']);
  assert.deepEqual(LEVELS.map(k => M.levels[k].title.ar), ['راسخ', 'ناشئ', 'قيد البحث والتجريب', 'الأدلة غير كافية']);
  assert.match(M.levels.established.text.en, /routine operational use/i);
  assert.match(M.levels.emerging.text.en, /pilots/i);
  assert.match(M.levels.experimental.text.en, /no operational use/i);
  assert.match(M.levels.insufficient.text.en, /not enough published evidence/i);
});

test('one assessment for every use case, in portal order, and nothing else', () => {
  assert.equal(ORDER.length, 31, 'the portal has 31 use cases');
  assert.deepEqual(M.items.map(x => x.uc), ORDER);
  for (const x of M.items) {
    assert.deepEqual(Object.keys(x), ['uc', 'level', 'application', 'assessment', 'sources'], x.uc);
    assert.ok(KNOWN.has(x.uc), `${x.uc} is a use case in content/${x.uc.split('/')[0]}.js`);
  }
});

test('each assessment has a valid level and names the specific application it assesses', () => {
  for (const x of M.items) {
    assert.ok(LEVELS.includes(x.level), `${x.uc}: level "${x.level}"`);
    both(assert, x.application, `${x.uc}.application`);
    both(assert, x.assessment, `${x.uc}.assessment`);
    const a = x.application.en;
    assert.ok(a.split(/\s+/).length >= 4, `${x.uc}: "${a}" is specific`);
    assert.doesNotMatch(a, /;|\band\/or\b|\betc\b/i, `${x.uc}: one application`);
    /* the page shows the application followed by a full stop */
    for (const s of [x.application.en, x.application.ar]) assert.doesNotMatch(s, /[.。؟!?]\s*$/, `${x.uc}: application ends without a full stop`);
  }
  const apps = M.items.map(x => x.application.en.toLowerCase());
  assert.equal(new Set(apps).size, apps.length, 'each application is assessed once');
});

test('sources resolve in the evidence register, and are empty exactly when the evidence is insufficient', () => {
  for (const x of M.items) {
    assert.ok(Array.isArray(x.sources), `${x.uc}: sources list`);
    assert.equal(new Set(x.sources).size, x.sources.length, `${x.uc}: no repeated source`);
    for (const s of x.sources) {
      const ev = EV.byId(s);
      assert.ok(ev, `${x.uc}: source ${s} is in the evidence register`);
      assert.ok(ev.verified <= M.reviewed, `${x.uc}: ${s} verified by the review date`);
    }
    if (x.level === 'insufficient') {
      assert.deepEqual(x.sources, [], `${x.uc}: an insufficient assessment cites nothing`);
      assert.match(x.assessment.en, /\binsufficient\b/i, `${x.uc}: says the evidence is insufficient`);
      assert.match(x.assessment.ar, /غير كافية/, `${x.uc}: says so in Arabic too`);
    } else {
      assert.ok(x.sources.length >= 1, `${x.uc}: a ${x.level} assessment cites at least one source`);
    }
  }
});

/* a secondary report counts one level lower until the operating organisation confirms it: routine use
   reported only by a secondary source supports emerging at most, a pilot reported that way experimental */
test('the level fits the implementations it cites, with secondary reports counted one level lower', () => {
  const implOf = (ev, uc) => (ev.implFor && ev.implFor[uc]) || ev.impl;
  const kinds = x => x.sources.map(EV.byId).filter(ev => (ev.uses || []).includes(x.uc)).map(ev => (ev.via ? 'reported ' : '') + implOf(ev, x.uc));
  for (const ev of EV.items.filter(e => e.implFor)) for (const [uc, k] of Object.entries(ev.implFor)) {
    assert.ok(ev.uses.includes(uc) && ['operational', 'pilot', 'research'].includes(k), `${ev.id}: implFor ${uc}`);
  }
  for (const x of M.items) {
    /* a cited source either names this use case or is context without one (a policy or a law) */
    for (const s of x.sources) {
      const ev = EV.byId(s);
      if (ev.uses) assert.ok(ev.uses.includes(x.uc), `${x.uc}: ${s} names the use cases it illustrates, and this is not one of them`);
    }
    const k = kinds(x);
    const early = k.includes('operational') || k.includes('pilot') || k.includes('reported operational');
    if (x.level === 'established') assert.ok(k.includes('operational'), `${x.uc}: established needs an operational implementation shown by the organisation that runs it`);
    if (x.level === 'emerging') assert.ok(early, `${x.uc}: emerging needs a pilot, or operational use reported at least by a secondary source`);
    if (x.level === 'experimental') assert.ok(!early, `${x.uc}: experimental cites no pilot and no operational use, except a pilot known only from a secondary report`);
  }
  /* every verified application is weighed in the assessment of each use case it illustrates */
  for (const ev of APPS) for (const uc of ev.uses) {
    assert.ok(M.items.find(x => x.uc === uc).sources.includes(ev.id), `${uc}: assessment cites ${ev.id}`);
  }
  /* every level is used, and the evidence genuinely runs out somewhere */
  for (const l of LEVELS) assert.ok(M.items.some(x => x.level === l), `some use case is ${l}`);
});

test('a source reported in INTERPOL Innovation Snapshots is called secondary', () => {
  for (const x of M.items) {
    if (!x.sources.some(s => EV.byId(s).via)) continue;
    assert.match(x.assessment.en, /\bsecondary\b/i, `${x.uc}: secondary report`);
    assert.match(x.assessment.ar, /ثانوي/, `${x.uc}: secondary report, in Arabic`);
  }
});

test('predictive wildfire risk and predictive structural fire risk are kept apart', () => {
  const p = M.items.find(x => x.uc === 'prevention-risk/predictive');
  assert.match(p.application.en, /structural|building|propert/i, 'structural fire risk is the application assessed');
  assert.doesNotMatch(p.application.en, /wildfire/i, 'the structural assessment is not about wildfires');
  assert.match(p.assessment.en, /structural fire risk/i);
  assert.match(p.assessment.en, /wildfire risk is a separate application/i, 'says that wildfire risk is assessed apart');
  for (const x of M.items) {
    const a = x.application.en;
    assert.ok(!(/wildfire/i.test(a) && /structural|building/i.test(a)), `${x.uc}: one kind of fire risk per application`);
  }
  /* the wildfire evidence is detection and mapping, assessed under monitoring */
  assert.match(M.items.find(x => x.uc === 'emergency-response/monitoring').application.en, /wildfire/i);
});

test('every evidence item with uses names real use cases, an implementation kind, a country and a summary', () => {
  assert.ok(APPS.length >= 20, `verified applications: ${APPS.length}`);
  assert.deepEqual(Object.keys(D.impl).filter(k => k !== 'showcase'), IMPL, 'the kinds domains.js labels');
  for (const ev of APPS) {
    assert.ok(Array.isArray(ev.uses) && ev.uses.length >= 1, `${ev.id}: uses is a non-empty list`);
    assert.equal(new Set(ev.uses).size, ev.uses.length, `${ev.id}: no repeated use case`);
    for (const u of ev.uses) assert.ok(KNOWN.has(u), `${ev.id}: use case ${u} exists`);
    assert.ok(IMPL.includes(ev.impl), `${ev.id}: impl "${ev.impl}"`);
    assert.ok(typeof ev.country === 'string' && ev.country.trim(), `${ev.id}: country`);
    both(assert, ev.summary, `${ev.id}.summary`);
  }
  for (const ev of SUMMARISED) {
    both(assert, ev.summary, `${ev.id}.summary`);
    assert.ok(typeof ev.country === 'string' && ev.country.trim(), `${ev.id}: a summarised item names its country`);
  }
  /* real-world applications for every domain */
  for (const d of D.domains.filter(x => CONTENT[x.id])) {
    assert.ok(APPS.some(ev => ev.uses.some(u => u.startsWith(d.id + '/'))), `${d.id}: at least one verified application`);
  }
});

test('every string has English and Arabic, with Arabic script and matching placeholders', () => {
  const holders = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  assert.ok(TEXTS.length > 90, `found ${TEXTS.length} strings`);
  for (const p of TEXTS) {
    assert.ok(typeof p.en === 'string' && p.en.trim(), `${p.at}: English missing`);
    assert.ok(typeof p.ar === 'string' && p.ar.trim(), `${p.at}: Arabic missing`);
    assert.match(p.ar, /[؀-ۿ]/, `${p.at}: Arabic script expected`);
    assert.notEqual(p.ar, p.en, `${p.at}: Arabic is not a copy of the English`);
    assert.deepEqual(holders(p.ar), holders(p.en), `${p.at}: placeholders match`);
  }
});

test('no figures, percentages, scores or ratings: the only numbers are years, or part of a cited title', () => {
  const words = /market size|adoption rate|\bscor(?:e|es|ed|ing)\b|\bratings?\b|\bpercent(?:age)?s?\b|\bmaturity (?:level|score)s?\b|\bstatistically significant\b/i;
  for (const p of TEXTS) {
    assert.doesNotMatch(p.en, /\d\s*%/, `${p.at}: no percentages`);
    assert.doesNotMatch(p.ar, /[%٪]/, `${p.at}: no percentages in Arabic`);
    assert.doesNotMatch(p.en, words, `${p.at}: "${p.en}"`);
    const quoted = new Set(p.titles.flatMap(t => t.match(/\d+/g) || []));
    for (const s of [p.en, p.ar]) for (const n of s.match(/[0-9٠-٩]+/g) || []) {
      assert.ok(/^(?:19|20)\d\d$/.test(n) || quoted.has(n), `${p.at}: "${n}" is neither a year nor part of a cited title`);
    }
  }
});

test('no em dashes', () => {
  const EM = String.fromCharCode(0x2014);
  assert.ok(!RAW.includes(EM), 'data/maturity.js contains an em dash');
  assert.ok(!src('data/evidence.js').includes(EM), 'data/evidence.js contains an em dash');
  for (const p of TEXTS) assert.ok(!p.en.includes(EM) && !p.ar.includes(EM), p.at);
});

test('AI is never worded as making a determination', () => {
  const adjacent = [
    /\b(?:AI|the model|the system|the algorithm|analytics)\s+(?:determines|decides|confirms|proves|concludes|establishes|identifies the (?:arsonist|suspect|offender|culprit))\b/i,
    /\b(?:guilty|culprit|confirmed arson|proven arson|the arsonist is)\b/i,
    /\bAI (?:finding|verdict|determination)s?\b/i,
    /\b(?:AI|models?|systems?|analytics|algorithms?|agents?|tools?|software|classifiers?)\s+(?:will\s+)?(?:determines?|decides?|confirms?|proves?|concludes?|establishes?)\b/i
  ];
  /* within any sentence about AI, no verb of determination at all */
  const aiTerm = /\b(?:AI|artificial intelligence|machine learning|models?|algorithms?|classifiers?|analytics|large language models?)\b/i;
  const verdict = /\b(?:determin\w*|confirm\w*|prov(?:e|es|ed|en|ing)|proof|conclu\w*|establish(?:es|ing)?)\b/i;
  const aiTermAr = /الذكاء الاصطناعي|التعلم الآلي|تعلّم آلي|تعلم آلي|النموذج|النماذج|الخوارزمي|المصنِّف|مصنِّفات|مصنفات/;
  const verdictAr = /(?:^|[\s،.(«])[وف]?[يت](?:حسم|قرر|ؤكد|ثبت|ستنتج|جزم|دين)(?=$|[\s،.)»])/;
  const plain = s => s.replace(/[ً-ْـ]/g, '');
  const sentences = s => s.split(/(?<=[.!?؟])\s+/);
  for (const p of TEXTS) {
    for (const re of adjacent) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
    for (const s of sentences(p.en)) if (aiTerm.test(s)) assert.doesNotMatch(s, verdict, `${p.at}: "${s}"`);
    for (const s of sentences(plain(p.ar))) if (aiTermAr.test(s)) assert.doesNotMatch(s, verdictAr, `${p.at}: "${s}"`);
  }
});

/* Professional training is a legitimate industry topic and may be named. Commercial wording is judged
   by context (server/wording.js): storage appears only in a sector context, and no supplier, product
   or copilot framing appears in the portal's own words. */
test('no commercial wording, and no draft wording', () => {
  const W = require('../server/wording.js');
  const banned = /\b(?:vendors?|copilots?|co-pilots?)\b/i;
  assert.doesNotMatch(RAW, banned, 'data/maturity.js, comments included');
  for (const f of ['data/maturity.js', 'data/evidence.js']) for (const line of src(f).split('\n')) {
    assert.equal(W.commercial(line), null, `${f}: commercial wording`);
    assert.equal(W.capacityOutOfContext(line), null, `${f}: storage outside a sector context`);
  }
  for (const p of TEXTS) {
    assert.doesNotMatch(p.en, banned, p.at);
    assert.doesNotMatch(p.en, /\bdraft/i, `${p.at}: no draft wording`);
    assert.doesNotMatch(p.ar, /مسود/, `${p.at}: no draft wording in Arabic`);
  }
});

test('British spelling', () => {
  const american = /\b(?:organiz\w*|prioritiz\w*|recogniz\w*|standardiz\w*|analyz\w*|modeling|behavior\w*|labeling|labeled|center|centers|program|programs|defense|license|color\w*)\b/i;
  for (const p of TEXTS) assert.doesNotMatch(p.en, american, `${p.at}: "${p.en}"`);
});

test('every implementation country is shown in Arabic too', () => {
  const I18N = require('../public/i18n.js');
  for (const e of require('../public/data/evidence.js').items.filter(x => x.country)) {
    assert.ok(Object.prototype.hasOwnProperty.call(I18N.AR, e.country), `${e.id}: add "${e.country}" to public/i18n.js`);
    assert.match(I18N.AR[e.country], /[؀-ۿ]/, `${e.id}: Arabic script`);
  }
});

/* the same rule wherever an application is graded: use case maturity, Discover Technologies and the
   Industry Outlook. Sources reported only through a secondary publication cap the grade: operational use
   reported that way supports emerging at most, anything else reported that way experimental at most. */
test('no grade rests on secondary reports beyond what they support', () => {
  const T = require('../public/data/technologies.js'), O = require('../public/data/outlook.js');
  const RANK = { insufficient: 0, experimental: 1, emerging: 2, established: 3 };
  const cap = ids => Math.max(0, ...ids.map(EV.byId).map(ev => (!ev.via ? 3 : ev.impl === 'operational' || Object.values(ev.implFor || {}).includes('operational') ? 2 : 1)));
  const graded = [
    ...M.items.map(x => ({ at: x.uc, grade: x.level, sources: x.sources })),
    ...T.items.flatMap(t => t.evidence.map(e => ({ at: `technologies/${t.id}/${e.id}`, grade: e.grade, sources: e.sources }))),
    ...O.themes.flatMap(th => th.applications.map(a => ({ at: `outlook/${th.id}/${a.id}`, grade: a.grade, sources: a.sources })))
  ];
  for (const g of graded) if (g.sources.length) assert.ok(RANK[g.grade] <= cap(g.sources), `${g.at}: ${g.grade} rests on secondary reports only`);
  /* the applications this rule moved down stay down until the operating organisation confirms them */
  const level = uc => M.items.find(x => x.uc === uc).level;
  for (const uc of ['arson-intelligence/network', 'arson-intelligence/integration', 'ai-agentic/assistant', 'ai-agentic/knowledge', 'ai-agentic/reporting', 'ai-agentic/statements']) assert.equal(level(uc), 'experimental', uc);
});
