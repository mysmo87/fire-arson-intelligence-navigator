'use strict';
/* Domain 07, AI & Agentic Investigation: what is specific to this domain. The synthetic case file
   CF-0147 is internally consistent and agrees with synthetic case FC-0147, the fixed checks find
   exactly the planted issues, the scripted interview summary cites only lines of its transcript,
   and the demonstrations keep every approval and decision with the investigator. Nothing in this phase runs a model, answers questions or calls out. The shared data
   model is checked for every domain in content.test.js. */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { src, both: bothA, CASES, demos } = require('./helpers');
const D = require('../public/data/domains.js');
const REFS = require('../public/data/references.js');
const C = require('../public/content/ai-agentic.js');
const K = require('../public/cases/fc-0147-file.js');
const DEMOS = src('demos/ai-agentic.js');
const both = (o, at) => bothA(assert, o, at);
const mins = s => { const [d, t] = s.split(' '); const [y, mo, da] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number); return Date.UTC(y, mo - 1, da, h, mi) / 60000; };

/* the source with every ctx.on(...) handler cut out, so what remains is rendering and the run */
function withoutHandlers(s) {
  let out = '', i = 0;
  while (i < s.length) {
    const at = s.indexOf('ctx.on(', i);
    if (at < 0) { out += s.slice(i); break; }
    out += s.slice(i, at);
    let j = at + 'ctx.on('.length, depth = 1;
    const stack = [];
    while (j < s.length && depth > 0) {
      const c = s[j];
      if (stack.length && stack[stack.length - 1] === '`') {
        if (c === '\\') { j += 2; continue; }
        if (c === '`') stack.pop();
        else if (c === '$' && s[j + 1] === '{') { stack.push('{'); j++; }
        j++; continue;
      }
      if (c === "'" || c === '"') { const q = c; j++; while (j < s.length && s[j] !== q) j += s[j] === '\\' ? 2 : 1; j++; continue; }
      if (c === '`') { stack.push('`'); j++; continue; }
      if (c === '{' && stack.length) stack.push('{');
      else if (c === '}' && stack.length && stack[stack.length - 1] === '{') stack.pop();
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      j++;
    }
    i = j;
  }
  return out;
}

/* a demonstration rendered without a browser: a plain stand-in for the kit, the real content, case and
   references, so what is checked is the demonstration's own markup */
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (t, p) => String(t).replace(/\{(\w+)\}/g, (m, key) => (key in p ? p[key] : m));
const QUIET = { on() {}, every() { return 0; }, stop() {}, cleanup() {} };
function render(name, lang = 'en') { return standIn(lang, QUIET)[name].mount({ innerHTML: '' }).innerHTML; }
/* the same, with the demonstration's own handlers kept, so a test can click through it as a person would */
function drive(name, lang = 'en') {
  const handlers = [], el = { innerHTML: '' };
  standIn(lang, { ...QUIET, on(type, sel, fn) { handlers.push({ type, sel, fn }); } })[name].mount(el);
  return {
    html: () => el.innerHTML,
    click(sel, dataset = {}) {
      const h = handlers.find(x => x.type === 'click' && x.sel === sel);
      assert.ok(h, `a click handler for ${sel}`);
      h.fn({ preventDefault() {} }, { dataset, value: '' });
      return el.innerHTML;
    }
  };
}
function standIn(lang, ctx) {
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (lang === 'ar' ? o.ar : o.en));
  const kit = {
    L, E: esc, fill, iso: v => v, reduced: () => true, icon: n => `<i data-icon="${n}"></i>`,
    strings: () => key => L(C.ui[key]), caseOf: () => K,
    kind: k => `<span class="kind k-${k}">${k}</span>`,
    head: (ic, title, kinds = []) => `<header><h5>${esc(title)}</h5>${kinds.map(k => `<span class="kind k-${k}">${k}</span>`).join('')}</header>`,
    seg: (key, opts, cur) => opts.map(o => `<button data-${key}="${esc(o.id)}">${esc(L(o.label))}</button>`).join(''),
    acts: items => items.map(a => `<button data-${a.key}="${esc(a.val)}">${esc(L(a.label))}</button>`).join(''),
    dec: t => `<p class="dm-dec">${esc(t)}</p>`, note: t => `<p class="mx-note">${esc(t)}</p>`,
    box: (title, kinds, body) => `<section><h6>${esc(title)}</h6>${body}</section>`,
    gate: o => `<div class="dm-gate">${esc(o.done ? o.doneText : o.label)}</div>`,
    legend: items => `<p class="cv-legend">${items.map(([cls, label]) => `<span><i class="${cls}"></i>${esc(label)}</span>`).join('')}</p>`,
    pill: t => `<span class="kt-pill">${esc(t)}</span>`, meter: t => `<div>${esc(t)}</div>`,
    keepFocus: (el, fn) => fn(),
    demo: build => ({ mount(el) { build(el, ctx); return el; } })
  };
  const window = { I18N: { lang }, FAIN_KIT: kit, FAIN_REFERENCES: REFS };
  vm.runInNewContext(DEMOS, { window });
  return window.FAIN_DEMOS['ai-agentic'];
}

test('the content uses case file CF-0147, linked to synthetic case FC-0147, and every decision point names the investigator', () => {
  assert.equal(C.case, K.id);
  assert.equal(K.ref, 'CF-0147');
  assert.equal(K.related, 'fc-0147');
  assert.ok(CASES[K.related], 'the related synthetic case exists');
  assert.ok(D.domains.find(m => m.id === 'ai-agentic'));
  assert.deepEqual(C.useCases.map(u => u.id), ['assistant', 'review', 'custody', 'knowledge', 'reporting', 'statements']);
  assert.deepEqual(C.useCases.map(u => u.demo), ['planner', 'review', 'custody', 'knowledge', 'report', 'statements']);
  assert.deepEqual(demos('ai-agentic').exported, ['planner', 'review', 'custody', 'knowledge', 'report', 'statements']);
  for (const u of C.useCases) assert.match(u.parts.decision.en, /investigator/i, `${u.id}: the decision point names the investigator`);
  assert.deepEqual(C.references, ['nfpa-921', 'nfpa-1033', 'iso-27037', 'iso-17025']);
  const human = new Set(C.scenario.nodes.filter(n => n.kind === 'human').map(n => n.id));
  const record = C.scenario.nodes.filter(n => n.kind === 'record').map(n => n.id);
  for (const e of C.scenario.edges.filter(x => record.includes(x.to) && !human.has(x.from))) {
    const from = C.scenario.nodes.find(n => n.id === e.from);
    assert.ok(['ai', 'agent', 'analytics'].includes(from.kind) || from.icon === 'agent', `${e.id}: non-human edges into the record carry logs only`);
  }
});

test('the case file is internally consistent and agrees with FC-0147', () => {
  const R = CASES[K.related];
  const P = new Map(K.parties.map(p => [p.id, p]));
  for (const p of K.parties) { assert.ok(K.partyTypes[p.type], `${p.id}: party type`); both(p.name, `${p.id}.name`); }
  for (const d of K.docs) { assert.ok(P.has(d.by), `${d.id}: author`); both(d.title, `${d.id}.title`); for (const g of d.gaps) both(g, `${d.id}: gap`); }
  assert.equal(K.firstAlarm, R.detectors.find(d => d.id === K.firstDetector).at, 'first alarm follows the panel log of FC-0147');
  const RE = new Set(R.evidence.map(e => e.id));
  for (const x of K.exhibits) {
    assert.ok(K.exhibitKinds[x.kind], `${x.id}: kind`);
    assert.ok(Boolean(x.seal) !== Boolean(x.hash), `${x.id}: a seal or a hash, not both`);
    if (x.evidence) assert.ok(RE.has(x.evidence), `${x.id}: FC-0147 evidence ${x.evidence}`);
  }
  for (const h of K.report.hypotheses) {
    const r = R.hypotheses.find(y => y.id === h.id);
    assert.ok(r, `${h.id}: in FC-0147`);
    assert.equal(h.cls, r.cls, `${h.id}: class`);
    assert.deepEqual(h.text, r.text, `${h.id}: wording`);
  }

  /* custody: every entry known, in order, inside the window, and the fixed checks find only what was planted */
  const CR = K.custodyRules, X = new Map(K.exhibits.map(x => [x.id, x])), [w0, w1] = CR.window.map(mins);
  assert.ok(CR.gapHours.includes(CR.sopGap), 'the procedure threshold is one of the choices');
  const found = h => {
    const out = [];
    for (const x of K.exhibits) {
      const all = K.custody.filter(e => e.ex === x.id), chain = all.filter(e => !e.copy);
      chain.forEach((e, i) => {
        if (i && mins(e.at) < mins(chain[i - 1].at)) out.push('order:' + e.id);
        const prev = chain[i - 1]; if (!prev) return;
        if (prev.to !== e.from) out.push('continuity:' + e.id);
        if (['person', 'courier'].includes(P.get(prev.to).type) && mins(e.at) - mins(prev.at) > h * 60) out.push('gap:' + e.id);
      });
      for (const e of all) {
        if (x.seal && e.seal !== x.seal) out.push('seal:' + e.id);
        if (x.hash && e.hash !== x.hash) out.push('hash:' + e.id);
        if (!e.signed) out.push('sign:' + e.id);
      }
    }
    return out.sort();
  };
  for (const e of K.custody) {
    assert.ok(X.has(e.ex), `${e.id}: exhibit`);
    assert.ok(P.has(e.from) && P.has(e.to), `${e.id}: parties`);
    assert.ok(mins(e.at) >= w0 && mins(e.at) <= w1, `${e.id}: inside the window`);
  }
  assert.deepEqual(found(CR.sopGap), ['gap:T-07', 'hash:T-19', 'seal:T-03', 'sign:T-13'], 'at the procedure threshold');
  assert.deepEqual(found(4), ['gap:T-02', 'gap:T-07', 'hash:T-19', 'seal:T-03', 'sign:T-13'], 'a stricter threshold adds one');
  assert.deepEqual(found(24), ['gap:T-07', 'hash:T-19', 'seal:T-03', 'sign:T-13'], 'the courier gap is longer than a day');
  assert.equal(CR.checks.map(c => c.id).join(), 'continuity,gap,seal,hash,sign');

  /* review: every document exists; the gaps are planted in the documents; the flags compare real documents */
  const DOCS = new Map(K.docs.map(d => [d.id, d]));
  for (const r of K.review.checklist) for (const d of r.docs) assert.ok(DOCS.has(d), `${r.id}: ${d}`);
  assert.deepEqual(K.review.checklist.filter(r => !r.docs.length).map(r => r.id), ['R12'], 'one required item has no document');
  assert.deepEqual(K.docs.filter(d => d.gaps.length).map(d => d.id), ['DOC-06', 'DOC-07', 'DOC-08']);
  for (const f of K.review.flags) { for (const d of f.docs) assert.ok(DOCS.has(d), `${f.id}: ${d}`); both(f.title, `${f.id}.title`); both(f.task, `${f.id}.task`); }
  const [F1, F2, F3] = K.review.flags;
  assert.equal(F1.b.value, K.firstAlarm, 'F1 compares the statement with the panel log');
  assert.ok(!X.has(F2.exhibit), 'F2 names an exhibit that is not in the register');
  for (const s of F3.samples) assert.ok(X.has(s), `F3: ${s}`);
  assert.ok(F3.samples.some(s => !F3.reported.includes(s)), 'F3: a submitted sample has no result');

  /* plan: one high-risk step that contacts a third party, proposed with no scope */
  const high = K.plan.steps.filter(s => s.risk === 'high');
  assert.equal(high.length, 1);
  assert.ok(high[0].contact && high[0].proposed === null, 'the high-risk step needs an explicit scope');
  for (const s of K.plan.steps) {
    assert.deepEqual(s.scopes.map(x => x.id), ['a', 'b'], `${s.id}: scopes`);
    for (const x of s.scopes) both(x.label, `${s.id}.${x.id}`);
    both(s.result.a, `${s.id}: result a`); both(s.result.b, `${s.id}: result b`);
  }

  /* knowledge: real references, valid statuses, and exactly the sources that should not be eligible */
  const KN = K.knowledge, today = Date.parse(K.today);
  const refIds = new Set(Array.isArray(REFS.items) ? REFS.items.map(r => r.id) : Object.keys(REFS.items));
  for (const s of KN.sources) {
    assert.ok(KN.statuses[s.status], `${s.id}: status`);
    both(s.owner, `${s.id}.owner`);
    if (s.ref) assert.ok(refIds.has(s.ref), `${s.id}: published reference ${s.ref}`);
    else { assert.ok(s.illustrative && s.code && s.version, `${s.id}: illustrative, with code and version`); both(s.title, `${s.id}.title`); }
  }
  assert.ok(KN.kinds.published && KN.kinds.internal, 'both kinds of source are named');
  const eligible = s => s.status === 'approved' && Date.parse(s.review) >= today;
  assert.deepEqual(KN.sources.filter(s => !eligible(s)).map(s => s.id), ['KS-07', 'KS-10', 'KS-11', 'KS-12']);

  /* report: every line is traceable to a record, and the determination is blank until the investigator records one */
  const known = new Set([...DOCS.keys(), ...X.keys(), ...K.decisions.map(d => d.id), ...KN.sources.map(s => s.id)]);
  for (const sec of K.report.sections) {
    both(sec.title, `${sec.id}.title`);
    for (const l of sec.lines) {
      assert.ok(l.src.length, `${sec.id}: a source for every sentence`);
      for (const id of l.src) assert.ok(known.has(id), `${sec.id}: ${id}`);
      for (const key of Object.keys(l.vals)) assert.ok(l.tpl.en.includes(`{${key}}`) && l.tpl.ar.includes(`{${key}}`), `${sec.id}: slot ${key}`);
    }
  }
  const det = K.report.sections.filter(s => s.fromDecision);
  assert.equal(det.length, 1);
  assert.equal(det[0].lines.length, 0, 'the case file holds no determination');
});

test('the interview transcript and its scripted summary: every citation is a real line, the planted issues are what they claim, and names and times agree with the case', () => {
  const IV = K.interview, P = new Map(K.parties.map(p => [p.id, p])), F1 = K.review.flags.find(f => f.id === 'F1');
  const byN = new Map(IV.lines.map(l => [l.n, l]));
  const times = s => s.match(/\b\d{2}:\d{2}(?::\d{2})?\b/g) || [];
  const codes = s => s.match(/\b(?:[A-Z]{1,3}-\d{2}|H\d)\b/g) || [];
  const fold = (s, lang) => (lang === 'en' ? s.toLowerCase() : s);
  const has = (s, w, lang) => fold(s, lang).includes(fold(w, lang));

  /* the interview behind the occupant's statement: same document, author, date and person */
  const st = K.docs.find(d => d.id === IV.doc);
  assert.ok(st, `${IV.doc} is in the document index`);
  assert.equal(IV.interviewer, st.by, 'the interviewer wrote the statement');
  assert.equal(IV.date, st.date); assert.equal(IV.date, K.incidentDate);
  assert.ok(st.title.en.includes(IV.person) && st.title.ar.includes(IV.person), 'the statement is that of the person interviewed');
  assert.ok(F1.docs.includes(IV.doc), 'flag F1 compares this statement with the panel log');
  assert.equal(IV.reviewer, IV.interviewer, 'the investigator who reviews and signs is the one who interviewed');
  for (const id of [IV.person, IV.interviewer]) assert.equal(P.get(id) && P.get(id).type, 'person', `${id}: a person in the file`);
  both(IV.place, 'interview.place');

  /* numbered lines with no gap, each spoken by the interviewer or the person interviewed */
  assert.deepEqual(IV.lines.map(l => l.n), IV.lines.map((l, i) => i + 1));
  const known = new Set([...P.keys(), ...K.docs.map(d => d.id), ...K.report.hypotheses.map(h => h.id)]);
  const allowed = new Set([IV.start, IV.end, F1.statementTime]);
  for (const l of IV.lines) {
    assert.ok([IV.person, IV.interviewer].includes(l.by), `L${l.n}: speaker`);
    both(l.text, `L${l.n}`);
    assert.deepEqual(times(l.text.ar), times(l.text.en), `L${l.n}: the same times in both languages`);
    assert.deepEqual(codes(l.text.ar).sort(), codes(l.text.en).sort(), `L${l.n}: the same codes in both languages`);
    for (const t of times(l.text.en)) assert.ok(allowed.has(t), `L${l.n}: ${t} is the start, the end or the time in the statement`);
    for (const c of codes(l.text.en)) assert.ok(known.has(c), `L${l.n}: ${c} is in the file`);
  }
  assert.ok(IV.start > K.firstAlarm && IV.start < IV.end, 'the interview follows the first alarm');
  const [y, mo, da] = IV.date.split('-').map(Number), MONTH = { 11: ['November', 'نوفمبر'] }[mo];
  assert.ok(MONTH, 'a month the test can spell');
  const L1 = IV.lines[0].text, Ln = IV.lines[IV.lines.length - 1].text;
  assert.ok(L1.en.includes(`${da} ${MONTH[0]} ${y}`) && L1.ar.includes(`${da} ${MONTH[1]} ${y}`), 'the first line gives the date of the interview');
  assert.ok(L1.en.includes(IV.start) && Ln.en.includes(IV.end), 'the first and last lines give the start and end');
  /* the words quoted in flag F1 are the occupant's own line of the transcript, in both languages */
  const unq = s => s.replace(/^[“«]|[”»]$/g, '');
  const said = IV.lines.find(l => l.text.en.includes(unq(F1.a.quote.en)));
  assert.ok(said && said.by === IV.person && said.text.ar.includes(unq(F1.a.quote.ar)), 'the statement quoted in F1 is a line spoken by the occupant');

  /* the summary: every sentence cites existing lines; its details are in those lines, in both languages */
  assert.deepEqual(IV.summary.map(s => s.id), IV.summary.map((s, i) => 'S' + (i + 1)));
  for (const s of IV.summary) {
    both(s.text, `${s.id}.text`); both(s.alt, `${s.id}.alt`);
    assert.ok(['supported', 'overstated', 'unsupported'].includes(s.support), `${s.id}: support`);
    assert.ok(s.cites.length, `${s.id}: cites at least one line`);
    for (const n of s.cites) assert.ok(byN.has(n), `${s.id}: line ${n} exists`);
    assert.deepEqual([...s.cites].sort((a, b) => a - b), s.cites, `${s.id}: cites in order`);
    for (const lang of ['en', 'ar']) {
      const cited = s.cites.map(n => byN.get(n).text[lang]).join(' ');
      const speakers = s.cites.map(n => byN.get(n).by);
      assert.ok(s.keys[lang].length, `${s.id} ${lang}: details to look for`);
      for (const w of s.keys[lang]) {
        assert.ok(has(s.text[lang], w, lang), `${s.id} ${lang}: "${w}" is in the sentence`);
        assert.ok(has(cited, w, lang), `${s.id} ${lang}: "${w}" is in its cited lines`);
      }
      for (const v of [s.text[lang], s.alt[lang]]) {
        for (const t of times(v)) assert.ok(cited.includes(t), `${s.id} ${lang}: the time ${t} is in its cited lines`);
        for (const c of codes(v)) assert.ok(cited.includes(c) || speakers.includes(c), `${s.id} ${lang}: ${c} is named in or speaks its cited lines`);
      }
    }
    for (const f of ['text', 'alt']) {
      assert.deepEqual(times(s[f].ar), times(s[f].en), `${s.id}.${f}: the same times in the Arabic draft`);
      assert.deepEqual(codes(s[f].ar).sort(), codes(s[f].en).sort(), `${s.id}.${f}: the same codes in the Arabic draft`);
    }
    assert.equal(!!s.flag, s.support !== 'supported', `${s.id}: a flag explains each indication, and only those`);
    if (s.flag) {
      both(s.flag, `${s.id}.flag`);
      const en = [...s.flag.en.matchAll(/\bline (\d{2})\b/gi)].map(m => +m[1]), ar = [...s.flag.ar.matchAll(/السطر (\d{2})/g)].map(m => +m[1]);
      assert.ok(en.length, `${s.id}: the flag names the lines it rests on`);
      assert.deepEqual(ar, en, `${s.id}: the same lines named in both languages`);
      for (const n of en) assert.ok(s.cites.includes(n), `${s.id}: line ${n} named in the flag is cited`);
      for (const c of [...codes(s.flag.en), ...codes(s.flag.ar)]) assert.ok(known.has(c), `${s.id}: ${c} is in the file`);
    }
  }

  /* one sentence overstates certainty: the cited lines hedge, the draft does not, the scripted edit does */
  const over = IV.summary.filter(s => s.support === 'overstated');
  assert.deepEqual(over.map(s => s.id), ['S3']);
  for (const lang of ['en', 'ar']) for (const w of over[0].hedge[lang]) {
    const cited = over[0].cites.map(n => byN.get(n).text[lang]).join(' ');
    assert.ok(has(cited, w, lang), `S3 ${lang}: the transcript hedges with "${w}"`);
    assert.ok(!has(over[0].text[lang], w, lang), `S3 ${lang}: the draft drops "${w}"`);
    assert.ok(has(over[0].alt[lang], w, lang), `S3 ${lang}: the edit keeps "${w}"`);
  }
  assert.ok(over[0].text.en.includes(F1.statementTime), 'S3 restates the time in the statement as exact');
  assert.ok(over[0].flag.en.includes(K.firstAlarm) && over[0].flag.ar.includes(K.firstAlarm), 'S3: the flag gives the panel time for context');

  /* one sentence has no support: its claim is in no line of the transcript, cited or not, and the edit drops it */
  const un = IV.summary.filter(s => s.support === 'unsupported');
  assert.deepEqual(un.map(s => s.id), ['S7']);
  for (const lang of ['en', 'ar']) for (const w of un[0].claim[lang]) {
    assert.ok(has(un[0].text[lang], w, lang), `S7 ${lang}: the draft says "${w}"`);
    for (const l of IV.lines) assert.ok(!has(l.text[lang], w, lang), `S7 ${lang}: "${w}" is not in L${l.n}`);
    assert.ok(!has(un[0].alt[lang], w, lang), `S7 ${lang}: the edit leaves out "${w}"`);
  }

  /* the Arabic version is a draft for a qualified translator, with what they check */
  assert.deepEqual([IV.translation.from, IV.translation.to, IV.translation.status], ['en', 'ar', 'draft']);
  assert.ok(IV.translation.checks.length >= 3);
  for (const c of IV.translation.checks) both(c, 'translation check');
  assert.match(C.ui.smTrStatus.en, /qualified translator/);
});

test('the references: real standards by name and title only, and every internal document flagged and labelled illustrative', () => {
  const KN = K.knowledge, byId = new Map(KN.sources.map(s => [s.id, s]));
  const refs = new Map(REFS.items.map(r => [r.id, r]));
  /* no placeholder library identifiers, and none of the invented codes that looked like real ones */
  for (const [name, text] of Object.entries({ case: src('cases/fc-0147-file.js'), content: src('content/ai-agentic.js'), demo: DEMOS })) {
    assert.doesNotMatch(text, /\bLIB-/, `${name}: no LIB- placeholder`);
    assert.doesNotMatch(text, /\b(?:SOP-(?:OC|CF|EV|DE|RP)-\d+|GN-AI-\d+|TB-07|FM-LAB-\d+|RPT-OC-\d+|RL-1)\b/, `${name}: no invented code without the ILL- prefix`);
  }
  /* every register entry is either a references.js standard or flagged illustrative, never both */
  for (const s of KN.sources) {
    assert.notEqual(!!s.ref, !!s.illustrative, `${s.id}: a references.js id or illustrative: true`);
    if (s.ref) {
      assert.ok(refs.has(s.ref), `${s.id}: ${s.ref} is in data/references.js`);
      for (const f of ['code', 'title', 'version']) assert.ok(!(f in s), `${s.id}: a published standard takes its name and title from references.js, with no ${f} of its own`);
      const r = refs.get(s.ref); assert.ok(r.code); both(r.title, `${s.ref}.title`);
    } else {
      assert.equal(s.illustrative, true);
      assert.match(s.code, /^ILL-[A-Z]+-\d{2}$/, `${s.id}: an illustrative code`);
      assert.match(s.version, /^v\d+(\.\d+)?$/);
    }
  }
  assert.ok(KN.sources.some(s => s.ref) && KN.sources.some(s => s.illustrative));
  /* the procedures, form and templates the file works with are illustrative register entries */
  const used = [K.review.procedure, K.custodyRules.sop, K.report.template, ...K.plan.steps.filter(s => s.cites).map(s => s.cites)];
  for (const id of used) assert.ok(byId.has(id) && byId.get(id).illustrative, `${id}: an illustrative register entry`);
  /* every ILL- code in the case is a register entry; a plan step names only the document it cites */
  const codes = new Set(KN.sources.filter(s => s.illustrative).map(s => s.code));
  for (const m of JSON.stringify(K).matchAll(/ILL-[A-Z]+-\d{2}/g)) assert.ok(codes.has(m[0]), `${m[0]} is in the register`);
  for (const st of K.plan.steps) {
    const named = new Set([st.tool, ...Object.values(st.result)].flatMap(t => [t.en, t.ar]).flatMap(t => t.match(/ILL-[A-Z]+-\d{2}/g) || []));
    if (named.size) assert.deepEqual([...named], [byId.get(st.cites).code], `${st.id}: names the document it cites`);
  }
  /* a report value naming an internal document is that of a register entry the sentence cites */
  for (const sec of K.report.sections) for (const l of sec.lines) for (const v of Object.values(l.vals)) {
    if (typeof v !== 'string' || !v.startsWith('ILL-')) continue;
    assert.ok(l.src.some(id => byId.has(id) && byId.get(id).illustrative && `${byId.get(id).code} ${byId.get(id).version}` === v), `${sec.id}: ${v} is cited from its register entry`);
  }
  /* the label, and the limits that say so */
  assert.equal(C.ui.illLabel.en, 'Illustrative reference · pending validation');
  both(C.ui.illLabel, 'illLabel'); both(C.ui.knEditionTbc, 'knEditionTbc');
  const uc = C.useCases.find(u => u.id === 'knowledge');
  assert.match(uc.limits.en, /name and title only/); assert.match(uc.limits.en, /illustrative/); assert.match(uc.limits.en, /pending validation/);
  assert.match(C.ui.knEdition.en, /name and title only/);
});

test('the demonstrations show the label wherever an internal document or its citation appears', () => {
  const label = { en: C.ui.illLabel.en, ar: C.ui.illLabel.ar };
  const count = h => (h.match(/class="ag-ill"/g) || []).length;
  const ill = K.knowledge.sources.filter(s => s.illustrative);
  for (const lang of ['en', 'ar']) {
    /* the register: one label per internal entry, none on a published standard, which shows no edition */
    const kn = render('knowledge', lang);
    assert.ok(kn.includes(label[lang]), `${lang}: knowledge shows the label`);
    const rows = kn.split('data-ag-kn-row="').slice(1).map(r => [r.slice(0, r.indexOf('"')), r.slice(0, r.indexOf('</tr>'))]);
    assert.equal(rows.length, K.knowledge.sources.length);
    for (const [id, row] of rows) {
      const s = K.knowledge.sources.find(x => x.id === id);
      assert.equal(count(row), s.illustrative ? 1 : 0, `${lang}: ${id} row`);
      if (s.ref) assert.ok(row.includes(C.ui.knEditionTbc[lang]), `${lang}: ${id} has its edition to be confirmed`);
    }
    assert.ok(count(kn) > ill.length, `${lang}: the selected entry and the citation format carry the label too`);
    assert.match(kn, /<code dir="ltr">\[ILL-[A-Z]+-\d{2} v[\d.]+\]<\/code>[^]*?class="ag-ill"/, `${lang}: the citation format`);
    assert.ok(kn.includes('ag-ill-sw'), `${lang}: the eligible list keys the illustrative entries`);
    /* the review, custody, plan and report cite internal documents, each with the label */
    for (const name of ['review', 'custody', 'planner', 'report']) assert.ok(render(name, lang).includes(label[lang]), `${lang}: ${name} shows the label`);
  }
  const rv = render('review'), proc = K.knowledge.sources.find(s => s.id === K.review.procedure);
  assert.ok(rv.includes(`${proc.code} ${proc.version}`)); assert.match(rv, /class="ag-ill-for"/);
  assert.doesNotMatch(rv, /ILL-[A-Z]+-\d{2} §/, 'checklist rows give the clause; the header names the illustrative procedure');
  const pl = render('planner');
  assert.equal(count(pl), K.plan.steps.filter(s => s.cites).length, 'each plan step that uses an internal document');
  const rp = render('report'), tpl = K.knowledge.sources.find(s => s.id === K.report.template);
  assert.ok(rp.includes(`${tpl.code} ${tpl.version}`));
  const cited = K.report.sections.flatMap(x => x.lines).filter(l => l.src.some(id => (ill.find(s => s.id === id))));
  assert.equal(count(rp), cited.length + 2, 'the template in the header and on the paper, and every sentence citing an internal document');
});

test('the demonstrations keep every approval and decision with the investigator', () => {
  /* decisions are written only in the investigator's event handlers, never while rendering or running */
  const rest = withoutHandlers(DEMOS);
  assert.ok(rest.length < DEMOS.length * 0.9, 'handlers were found and cut out');
  assert.doesNotMatch(rest, /S\.dec(\[[^\]]+\]|\.\w+)\s*=(?!=)/, 'no decision is written outside a handler');
  assert.doesNotMatch(rest, /delete S\.dec/, 'no decision is withdrawn outside a handler');
  assert.equal((DEMOS.match(/dec: \{\}/g) || []).length, 6, 'each demonstration starts with no decisions');

  /* the run executes approved steps only; a high-risk step needs a chosen scope; stop withdraws approvals */
  assert.match(DEMOS, /if \(S\.dec\[id\] === 'approve'\) \{ S\.run\[id\] = 'running'/);
  assert.match(DEMOS, /v === 'approve' && s\.risk === 'high' && !S\.scope\[s\.id\]\) return/);
  assert.match(DEMOS, /if \(locked\(\) \|\| decided\(\) < steps\.length\) return/, 'nothing runs until every step is decided');
  assert.match(DEMOS, /delete S\.dec\[s\.id\]; S\.gone\[s\.id\] = true/);
  assert.match(DEMOS, /S\.timer = ctx\.every\(/);

  /* every gate waits for a human answer to every item */
  assert.match(DEMOS, /if \(S\.dec\.gate \|\| !F\.every\(f => S\.dec\[f\.id\]\)\) return/, 'custody is closed only when every flag is answered');
  assert.match(DEMOS, /const okNote = id => \(S\.draft\[id\] \|\| ''\)\.trim\(\)\.length >= 10/);
  assert.match(DEMOS, /canRecord = \(\) => !!S\.pick && S\.why\.trim\(\)\.length >= 15/, 'a determination needs a rationale');
  assert.match(DEMOS, /S\.dec\.det = \{ h: S\.pick, why: S\.why\.trim\(\) \}/, 'the determination is the investigator\'s own choice');
  assert.match(DEMOS, /const d = S\.dec\.det; if \(!d\) return \[\]/, 'the determination section is blank until then');
  assert.match(DEMOS, /allOk = \(\) => approvedN\(\) === SECS\.length/);
  assert.match(DEMOS, /\[data-ag-rp-sign\]', \(\) => \{ if \(!allOk\(\) \|\| S\.dec\.signed\) return/, 'sign-off waits for every section');
  assert.match(DEMOS, /\[data-ag-sm-sign\]', \(\) => \{ if \(!all\(\) \|\| S\.dec\.signed\) return/, 'the summary is signed only when every sentence is reviewed');
  assert.match(DEMOS, /if \(!s \|\| S\.dec\.signed \|\| !DEC\[v\]\) return/, 'a signed summary cannot be changed');

  /* every demonstration is labelled; the shared simulation notice above it says that no model runs */
  assert.equal((DEMOS.match(/\['synthetic', 'illustrative', 'indication'/g) || []).length, 6);

  /* nothing writes into the case file */
  assert.doesNotMatch(DEMOS, /\bk\.[\w.]+(\[[^\]]+\])?\s*=(?!=)/, 'no assignment into the case');
  assert.doesNotMatch(DEMOS, /\b(k\.[\w.]+|LOG|SRC|SECS|steps)\.(push|splice|pop|shift|unshift|sort|reverse)\(/, 'no in-place change to case lists');
});

test('use case 06: every sentence is reviewed before the investigator signs, and the record keeps the AI draft and the transcript', () => {
  const IV = K.interview, SUM = IV.summary, by = id => SUM.find(s => s.id === id);
  const plan = { S3: 'edit', S7: 'reject' }, order = SUM.map(s => s.id);
  const between = (h, cls) => { const i = h.indexOf(`class="${cls}"`); assert.ok(i >= 0, cls); return h.slice(i, h.indexOf('</p>', i)); };
  for (const lang of ['en', 'ar']) {
    const u = key => C.ui[key][lang], who = K.parties.find(p => p.id === IV.reviewer).name[lang];
    const d = drive('statements', lang);
    let h = d.html();
    /* the draft as written, scripted and said to be so; nothing signed and nothing translated yet */
    assert.ok(h.includes(esc(u('smNoLive'))), `${lang}: says nothing is generated live`);
    for (const s of SUM) assert.ok(h.includes(esc(s.text[lang])), `${lang}: ${s.id} as drafted`);
    for (const l of IV.lines) assert.ok(h.includes(esc(l.text[lang])), `${lang}: L${l.n} in the transcript`);
    assert.ok(h.includes(esc(u('smTrWait'))) && !h.includes(esc(u('smRecLabel'))), `${lang}: no record and no translation before signing`);
    /* a flagged sentence is shown as an indication to check, not a finding */
    for (const id of ['S3', 'S7']) {
      h = d.click('[data-ag-sm-sel]', { agSmSel: id });
      assert.ok(h.includes(esc(by(id).flag[lang])) && h.includes(esc(u('smNotFinding'))) && h.includes('k-indication'), `${lang}: ${id} flagged as an indication`);
      assert.ok(h.includes(esc(u(id === 'S3' ? 'smFlagOver' : 'smFlagUnsup'))), `${lang}: ${id} names what the check indicates`);
    }
    /* a second click on the same choice withdraws it */
    d.click('[data-ag-sm]', { agSm: 'accept', id: 'S1' });
    h = d.click('[data-ag-sm]', { agSm: 'accept', id: 'S1' });
    assert.ok(h.includes(esc(fill(u('smProgress'), { n: 0, t: SUM.length }))), `${lang}: withdrawn`);
    /* signing waits until the last sentence has a decision */
    for (const id of order) {
      h = d.click('[data-ag-sm-sign]');
      assert.ok(!h.includes(esc(u('smRecLabel'))), `${lang}: not signed before ${id} is reviewed`);
      h = d.click('[data-ag-sm]', { agSm: plan[id] || 'accept', id });
    }
    assert.ok(h.includes(esc(fill(u('smProgress'), { n: SUM.length, t: SUM.length }))));
    h = d.click('[data-ag-sm-sign]');
    /* the record: labelled, the summary as decided, the AI draft beside every sentence, the transcript kept */
    assert.ok(h.includes(esc(u('smRecLabel'))), `${lang}: labelled as an AI-assisted draft reviewed by the investigator`);
    const fin = between(h, 'ag-sm-final');
    assert.ok(fin.includes(esc(by('S3').alt[lang])) && !fin.includes(esc(by('S3').text[lang])), `${lang}: the edited wording is signed`);
    assert.ok(!fin.includes(esc(by('S7').text[lang])), `${lang}: the rejected sentence is left out`);
    for (const s of SUM) assert.ok(h.includes(esc(s.text[lang])), `${lang}: the AI draft of ${s.id} is kept`);
    for (const l of IV.lines) assert.ok(h.includes(esc(l.text[lang])), `${lang}: L${l.n} is kept`);
    assert.ok(h.includes(esc(fill(u('smRecCounts'), { a: SUM.length - 2, e: 1, r: 1 }))), `${lang}: counts`);
    assert.ok(h.includes(esc(fill(u('smRecKept'), { n: SUM.length, doc: '⁦' + IV.doc + '⁩', m: IV.lines.length }))), `${lang}: what is kept`);
    assert.ok(h.includes(esc(fill(u('smRecSigned'), { who }))) && h.includes(esc(fill(u('smSignDone'), { who }))), `${lang}: signed by the investigator only`);
    assert.ok(h.includes(esc(u('smOnlyHuman'))));
    /* the Arabic translation: a draft of the kept sentences, awaiting a qualified translator */
    assert.ok(h.includes(esc(u('smTrStatus'))) && !h.includes(esc(u('smTrWait'))), `${lang}: the translation is a draft for review`);
    for (const s of SUM.filter(x => plan[x.id] !== 'reject')) {
      const w = plan[s.id] === 'edit' ? s.alt : s.text;
      assert.ok(h.includes(`<p lang="ar" dir="rtl">${esc(w.ar)}</p>`) && h.includes(`<p lang="en" dir="ltr">${esc(w.en)}</p>`), `${lang}: ${s.id} in the translation draft`);
    }
    assert.ok(!h.includes(`<p lang="ar" dir="rtl">${esc(by('S7').text.ar)}</p>`), `${lang}: a rejected sentence is not translated`);
    for (const c of IV.translation.checks) assert.ok(h.includes(esc(c[lang])));
    /* once signed, nothing changes */
    const signed = h;
    assert.equal(d.click('[data-ag-sm]', { agSm: 'accept', id: 'S7' }), signed, `${lang}: a signed summary is locked`);
  }
});

test('nothing in this phase looks like a chat, answers questions, runs a model or calls out', () => {
  const files = { demo: DEMOS, content: src('content/ai-agentic.js'), file: src('cases/fc-0147-file.js'), css: src('demos/ai-agentic.css') };
  const banned = new RegExp(['co' + 'pilot', 'chat\\s*bot', '\\bchat\\b', 'ask\\s+ai', '\\bprompt\\b', '\\bllm\\b', 'language\\s+model', 'rag\\b', 'embedding', 'vector\\s+search', 'type\\s+a\\s+question'].join('|'), 'i');
  for (const [name, s] of Object.entries(files)) {
    assert.doesNotMatch(s, banned, `${name}: no assistant chat or retrieval wording`);
    assert.doesNotMatch(s, /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|navigator\.sendBeacon/, `${name}: no network calls or persistence`);
    assert.ok(!s.includes(String.fromCharCode(0x2014)), `${name}: no em dash`);
  }
  assert.doesNotMatch(DEMOS, /setInterval|setTimeout|requestAnimationFrame/, 'timers only through the demonstration context');
  assert.doesNotMatch(DEMOS, /<input[^>]*type="(text|search)"/, 'no free-text question box');
  assert.match(C.ui.knNoAnswers.en, /No answers are produced or retrieved/);
  assert.match(C.ui.rpTemplateNote.en, /No text is generated/);
  for (const u of C.useCases) assert.doesNotMatch(u.parts.capability.en + u.summary.en, /\b(AI|model|system|analytics)\s+(determines?|decides?|confirms?|proves?|concludes?|establishes?)/i, `${u.id}: no automated conclusion`);
});
