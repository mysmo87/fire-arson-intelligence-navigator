'use strict';
/* Discover Technologies (data/technologies.js): the twelve technologies in the agreed order, maturity
   assessed per application rather than per technology, evidence graded only on sources in the
   evidence register with the uncertainty kept where evidence is insufficient, predictive wildfire
   risk kept apart from predictive structural fire risk, a human decision at the end of every flow,
   links to real use cases with no grade above the maturity data/maturity.js gives them, and the
   content rules (both languages, no figures or ratings, no em dashes, no draft wording, no AI
   wording that reads as a determination, no banned words). */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { src, ICONS, CONTENT, both } = require('./helpers');

const T = require('../public/data/technologies.js');
const EV = require('../public/data/evidence.js');
const M = require('../public/data/maturity.js');
const RAW = src('data/technologies.js');

const ORDER = ['ai-ml', 'genai', 'agentic', 'rag', 'predictive', 'cv', 'twins', 'iot', 'drones', 'geo', 'network', 'forensics'];
const GRADES = ['established', 'emerging', 'experimental', 'insufficient'];
const RANK = { insufficient: 0, experimental: 1, emerging: 2, established: 3 };
const AREAS = ['data', 'skills', 'governance', 'legal', 'integration'];
const KNOWN = new Set(Object.entries(CONTENT).flatMap(([d, c]) => (c.useCases || []).map(u => `${d}/${u.id}`)));
const tech = id => T.items.find(t => t.id === id);
const entry = (id, e) => tech(id).evidence.find(x => x.id === e);
const EVIDENCE = T.items.flatMap(t => t.evidence.map(e => ({ t, e, at: `${t.id}/${e.id}` })));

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
  assert.equal(T.reviewed, '2026-12-07');
  assert.equal(T.status, 'draft');
  assert.deepEqual(Object.keys(T), ['schema', 'reviewed', 'status', 'grades', 'gradeNotes', 'items']);
  const sandbox = {};
  sandbox.self = sandbox;
  vm.runInNewContext(RAW, sandbox);
  assert.ok(sandbox.FAIN_TECH, 'FAIN_TECH is defined in the browser');
  assert.deepEqual(Array.from(sandbox.FAIN_TECH.items, t => t.id), ORDER);
});

test('the twelve technologies, in the agreed order, with unique ids', () => {
  assert.deepEqual(T.items.map(t => t.id), ORDER);
  assert.equal(new Set(T.items.map(t => t.id)).size, ORDER.length);
});

test('the shared maturity vocabulary: four grades, their titles and their meanings', () => {
  assert.deepEqual(Object.keys(T.grades), GRADES);
  assert.deepEqual(Object.keys(T.gradeNotes), GRADES);
  for (const g of GRADES) { both(assert, T.grades[g], `grades.${g}`); both(assert, T.gradeNotes[g], `gradeNotes.${g}`); }
  assert.deepEqual(GRADES.map(g => T.grades[g].en), ['Established', 'Emerging', 'Experimental', 'Insufficient evidence']);
  assert.deepEqual(GRADES.map(g => T.grades[g].ar), ['راسخ', 'ناشئ', 'قيد البحث والتجريب', 'الأدلة غير كافية']);
  assert.match(T.gradeNotes.established.en, /routine operational use/i);
  assert.match(T.gradeNotes.established.en, /published evidence/i);
  assert.match(T.gradeNotes.emerging.en, /pilots/i);
  assert.match(T.gradeNotes.emerging.en, /validated research moving into practice/i);
  assert.match(T.gradeNotes.experimental.en, /policy intentions/i);
  assert.match(T.gradeNotes.experimental.en, /no verified operational use/i);
  assert.match(T.gradeNotes.emerging.en, /known only from a secondary report/i);
  assert.match(T.gradeNotes.insufficient.en, /insufficient published evidence/i);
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

test('evidence: graded only on sources in the evidence register, insufficient when nothing supports it', () => {
  for (const t of T.items) {
    assert.ok(t.evidence.length >= 2 && t.evidence.length <= 7, `${t.id}: 2 to 7 evidence entries (${t.evidence.length})`);
    assert.equal(new Set(t.evidence.map(e => e.id)).size, t.evidence.length, `${t.id}: evidence ids unique`);
  }
  for (const { e, at } of EVIDENCE) {
    assert.match(e.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${at}: kebab-case id`);
    assert.ok(GRADES.includes(e.grade), `${at}: grade "${e.grade}"`);
    both(assert, e.application, `${at}.application`);
    both(assert, e.assessment, `${at}.assessment`);
    assert.ok(Array.isArray(e.sources), `${at}: sources list`);
    assert.equal(new Set(e.sources).size, e.sources.length, `${at}: no repeated source`);
    for (const s of e.sources) {
      const ev = EV.byId(s);
      assert.ok(ev, `${at}: source ${s} is in the evidence register`);
      assert.ok(ev.verified <= T.reviewed, `${at}: ${s} verified by the review date`);
    }
    if (e.grade === 'insufficient') {
      assert.deepEqual(e.sources, [], `${at}: an insufficient entry cites nothing`);
      assert.match(e.assessment.en, /\binsufficient\b/i, `${at}: says the evidence is insufficient`);
      assert.match(e.assessment.ar, /غير كافية/, `${at}: says so in Arabic too`);
    } else {
      assert.ok(e.sources.length >= 1, `${at}: a ${e.grade} grade cites at least one source`);
    }
  }
  /* the register genuinely supports at least one application of most technologies */
  const supported = T.items.filter(t => t.evidence.some(e => e.grade !== 'insufficient')).map(t => t.id);
  assert.ok(supported.length >= 9, `technologies with verified evidence: ${supported.join(', ')}`);
  /* no verified source says that an assistant's answers are retrieved from, and cite, specific passages */
  assert.ok(tech('rag').evidence.every(e => e.grade === 'insufficient'), 'rag: nothing in the register supports it yet');
});

test('each evidence entry names one specific application, not the technology as a whole', () => {
  for (const t of T.items) {
    const apps = t.evidence.map(e => e.application.en.toLowerCase());
    assert.equal(new Set(apps).size, apps.length, `${t.id}: each application is assessed once`);
    for (const e of t.evidence) {
      const a = e.application.en;
      assert.notEqual(a.toLowerCase(), t.title.en.toLowerCase(), `${t.id}/${e.id}: names an application, not the technology`);
      assert.ok(a.split(/\s+/).length >= 4, `${t.id}/${e.id}: "${a}" is specific`);
      assert.doesNotMatch(a, /;|\band\/or\b|\betc\b/i, `${t.id}/${e.id}: one application per entry`);
    }
  }
});

test('established capabilities are kept apart from emerging and experimental applications', () => {
  /* drones and robots: thermal drones for water rescue are established; police scene documentation and police
     ground robots are early use; docked and autonomous flights are trials known only from a secondary report;
     autonomous robots a forward view */
  assert.equal(entry('drones', 'water-rescue').grade, 'established');
  for (const id of ['scene-mapping', 'ground-robots']) assert.equal(entry('drones', id).grade, 'emerging', `drones/${id}`);
  for (const id of ['docked-drones', 'autonomous-dispatch']) assert.equal(entry('drones', id).grade, 'experimental', `drones/${id}`);
  assert.equal(entry('drones', 'autonomous-robots').grade, 'experimental');
  /* computer vision: smoke detection in dispatch centres is established, live transit analytics only under consideration */
  assert.equal(entry('cv', 'smoke-detection').grade, 'established');
  assert.equal(entry('cv', 'live-video').grade, 'experimental');
  /* geographic intelligence: the operational service and its intended enhancement are graded separately */
  assert.equal(entry('geo', 'wildfire-mapping').grade, 'established');
  assert.equal(entry('geo', 'near-real-time').grade, 'experimental');
  /* the grades of a technology differ where its evidence differs */
  for (const id of ['predictive', 'drones', 'geo', 'forensics', 'ai-ml', 'cv', 'twins']) {
    assert.ok(new Set(tech(id).evidence.map(e => e.grade)).size >= 3, `${id}: at least three levels across its applications`);
  }
});

test('the wording of each assessment fits its grade', () => {
  const intention = /\b(?:intended measures?|policy (?:commitment|intention|promotion)|forward view)\b/i;
  const notRoutine = /\b(?:pilot(?:ed|s)?|trials?|intended|examining|research initiatives?)\b/i;
  for (const { e, at } of EVIDENCE) {
    if (intention.test(e.assessment.en)) assert.equal(e.grade, 'experimental', `${at}: a policy intention or forward view is experimental`);
    if (e.grade === 'established') assert.doesNotMatch(e.assessment.en, notRoutine, `${at}: an established entry describes routine use`);
  }
});

test('predictive analytics: wildfire forecasting, wildfire risk and structural fire risk are graded separately', () => {
  const p = tech('predictive').evidence;
  const forecasting = p.filter(e => /forecast/i.test(e.application.en) || /fire behaviour/i.test(e.application.en));
  const wildfireRisk = p.filter(e => /wildfire risk/i.test(e.application.en));
  const structural = p.filter(e => /building/i.test(e.application.en));
  assert.ok(forecasting.length >= 2, 'wildfire danger, fire behaviour and smoke forecasting');
  assert.ok(wildfireRisk.length >= 1, 'wildfire risk assessment and planning');
  assert.equal(structural.length, 1, 'structural fire risk prediction');
  for (const e of [...forecasting, ...wildfireRisk]) assert.match(e.application.en, /wildfire|smoke|fire weather/i, `${e.id}: a wildfire application`);
  /* smoke forecasting is operational; AI fire behaviour modelling is an intended measure */
  assert.equal(entry('predictive', 'smoke-forecasting').grade, 'established');
  assert.equal(entry('predictive', 'fire-behaviour-ai').grade, 'experimental');
  /* structural fire risk: graded only on building evidence, and the assessment says what is and is not shown */
  const s = structural[0];
  assert.equal(s.id, 'structural-risk');
  if (!s.sources.length) assert.equal(s.grade, 'insufficient');
  for (const id of s.sources) assert.doesNotMatch(EV.byId(id).title, /wildfire/i, `structural-risk does not rest on wildfire source ${id}`);
  assert.match(s.application.en, /inspection/i);
  assert.match(s.assessment.en, /\bwildfires?\b/i, 'says that predictive wildfire risk is assessed separately');
  assert.match(s.assessment.en, /accura\w+|fair/i, 'says where the evidence on accuracy and fairness stops');
  const keys = (s.useCases || []).map(u => `${u.domain}/${u.uc}`);
  for (const k of ['prevention-risk/predictive', 'prevention-risk/prioritise']) assert.ok(keys.includes(k), `structural risk links ${k}`);
  /* no wildfire entry claims buildings */
  for (const e of [...forecasting, ...wildfireRisk]) assert.doesNotMatch(e.application.en, /building/i, `${e.id}: wildfire only`);
});

test('a source reported in INTERPOL Innovation Snapshots is called secondary in its assessment', () => {
  for (const { e, at } of EVIDENCE) {
    if (e.sources.some(s => EV.byId(s).via)) assert.match(e.assessment.en, /secondary/i, `${at}: secondary report`);
  }
});

test('every linked use case exists in its domain', () => {
  for (const t of T.items) {
    assert.ok(t.useCases.length >= 1, `${t.id}: at least one use case`);
    const keys = t.useCases.map(u => `${u.domain}/${u.uc}`);
    assert.equal(new Set(keys).size, keys.length, `${t.id}: no repeated use case`);
    for (const k of keys) assert.ok(KNOWN.has(k), `${t.id}: use case ${k}`);
  }
  const has = (id, k) => tech(id).useCases.some(u => `${u.domain}/${u.uc}` === k);
  for (const k of ['ai-agentic/statements', 'ai-agentic/reporting']) assert.ok(has('genai', k), `genai links ${k}`);
  for (const k of ['emergency-response/recon', 'origin-cause/documentation']) assert.ok(has('drones', k), `drones links ${k}`);
});

test('evidence entries name the portal use cases they correspond to, and every one exists', () => {
  const linked = new Set();
  for (const { e, at } of EVIDENCE) {
    if (e.useCases === undefined) continue;
    assert.ok(Array.isArray(e.useCases) && e.useCases.length >= 1, `${at}: useCases is a non-empty list when present`);
    const keys = e.useCases.map(u => `${u.domain}/${u.uc}`);
    assert.equal(new Set(keys).size, keys.length, `${at}: no repeated use case`);
    for (const u of e.useCases) assert.deepEqual(Object.keys(u), ['domain', 'uc'], `${at}: { domain, uc }`);
    for (const k of keys) { assert.ok(KNOWN.has(k), `${at}: use case ${k} exists`); linked.add(k); }
  }
  for (const k of ['emergency-response/recon', 'ai-agentic/statements', 'origin-cause/documentation', 'prevention-risk/predictive']) assert.ok(linked.has(k), `an evidence entry corresponds to ${k}`);
  assert.ok(linked.size >= 20, `use cases linked from evidence: ${linked.size}`);
});

test('no evidence entry is graded above the maturity that data/maturity.js gives a use case it names', () => {
  const level = new Map(M.items.map(i => [i.uc, i.level]));
  for (const { e, at } of EVIDENCE) for (const u of e.useCases || []) {
    const k = `${u.domain}/${u.uc}`;
    assert.ok(level.has(k), `${at}: ${k} has a maturity assessment`);
    assert.ok(RANK[e.grade] <= RANK[level.get(k)], `${at}: graded ${e.grade}, above the ${level.get(k)} maturity of ${k}`);
  }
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
  const words = /market size|adoption rate|\bscor(?:e|es|ed|ing)\b|\bratings?\b|\bpercent(?:age)?s?\b|\bmaturity (?:level|score)s?\b/i;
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

test('no draft wording in either language', () => {
  for (const p of ALL) {
    assert.doesNotMatch(p.en, /\bdraft/i, `${p.at}: "${p.en}"`);
    assert.doesNotMatch(p.ar, /مسود/, `${p.at}: "${p.ar}"`);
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
    /\b(?:AI|models?|systems?|analytics|algorithms?|agents?|tools?|software)\s+(?:will\s+)?(?:determines?|decides?|confirms?|proves?|concludes?|establishes?)\b/i
  ];
  for (const p of ALL) for (const re of determinative) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
});

/* Professional training is a legitimate industry topic and may be named. Commercial wording is judged
   by context (server/wording.js): storage appears only in a sector context. */
test('no commercial wording, products or suppliers', () => {
  const W = require('../server/wording.js');
  const banned = /\b(?:vendors?|copilots?)\b/i;
  assert.doesNotMatch(RAW, banned, 'data/technologies.js, comments included');
  for (const p of ALL) {
    assert.doesNotMatch(p.en, banned, p.at);
    assert.equal(W.commercial(p.en), null, p.at);
    assert.equal(W.capacityOutOfContext(p.en), null, p.at);
  }
});

test('British spelling', () => {
  const american = /\b(?:organiz\w*|prioritiz\w*|recogniz\w*|standardiz\w*|analyz\w*|modeling|behavior\w*|labeling|center|centers|program|programs|defense|license)\b/i;
  const names = /World Meteorological Organization/g; // an organisation's own name keeps its spelling
  for (const p of ALL) assert.doesNotMatch(p.en.replace(names, ''), american, `${p.at}: "${p.en}"`);
});
