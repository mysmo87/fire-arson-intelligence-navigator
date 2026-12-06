'use strict';
/* Domain 05, Insurance & Financial Fraud Investigation: what is specific to this domain. The
   synthetic case CL-7730 is internally consistent and keeps the picture open; the content links
   to it; and the demonstrations keep every decision with the handler, the investigator or the
   analyst. The shared data model is checked for every domain in content.test.js. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { src, both: bothA, WORLD } = require('./helpers');
const D = require('../public/data/domains.js');
const C = require('../public/content/insurance-fraud.js');
const K = require('../public/cases/cl-7730.js');
const DEMOS = src('demos/insurance-fraud.js');
const both = (o, at) => bothA(assert, o, at);
const unique = (xs, at) => assert.equal(new Set(xs).size, xs.length, `${at}: ids are unique`);
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

test('the synthetic case CL-7730 is internally consistent', () => {
  assert.equal(K.ref, 'CL-7730'); assert.equal(K.synthetic, true); assert.deepEqual(K.domains, ['insurance-fraud']);
  const G = WORLD.zones.find(z => z.id === K.location.sector);
  assert.equal(G.type, 'logistics', 'the premises are in the logistics sector');
  assert.ok(K.location.x > G.x && K.location.x < G.x + G.w && K.location.y > G.y && K.location.y < G.y + G.h, 'location inside Sector G');

  /* policy and claim: invented round amounts, the sum insured raised about four months before the fire */
  const P = K.policy;
  assert.equal(K.claim.heads.reduce((a, h) => a + h.amount, 0), 3000000, 'claim heads add up to the amount claimed');
  for (const v of [P.sumInsured.from, P.sumInsured.to, P.interruption, ...K.claim.heads.map(h => h.amount)]) assert.equal(v % 1000, 0, `${v}: round amount`);
  assert.equal(days(P.sumInsured.changed, K.fire.date), 129, 'sum insured raised 129 days before the fire');
  assert.equal(days(P.broker.changed, K.fire.date), 193, 'broker changed 193 days before the fire');

  /* claims queue: ids unique, in order of notification, every flag of a known type with its reason and data */
  const Q = K.claims, types = new Set(Q.flagTypes.map(f => f.id));
  unique(Q.queue.map(c => c.id), 'claims'); unique(Q.flagTypes.map(f => f.id), 'flag types');
  assert.ok(Q.queue.length >= 8 && Q.queue.length <= 12, 'about ten claims');
  assert.ok(Q.queue.some(c => c.id === K.ref), 'CL-7730 is in the queue');
  const order = Q.queue.map(c => c.notified);
  assert.deepEqual(order, [...order].sort(), 'the queue is in order of notification, not ranked by flags');
  assert.deepEqual(Q.options.map(o => o.id), ['proceed', 'info', 'refer'], 'the handler can proceed, request information or refer; there is no decline option');
  for (const c of Q.queue) {
    assert.ok(c.amount > 0 && c.amount % 1000 === 0, `${c.id}: round amount`);
    assert.ok(WORLD.zones.some(z => z.id === c.sector), `${c.id}: sector of the synthetic district`);
    assert.ok(c.notified >= c.loss, `${c.id}: notified on or after the loss`);
    for (const k of ['holder', 'type', 'trade', 'note']) both(c[k], `${c.id}.${k}`);
    for (const f of c.flags) { assert.ok(types.has(f.f), `${c.id}: flag ${f.f}`); both(f.why, `${c.id}.${f.f}.why`); both(f.data, `${c.id}.${f.f}.data`); }
    assert.ok(!('nationality' in c), `${c.id}: no nationality field`);
  }
  const late = Q.queue.filter(c => c.flags.some(f => f.f === 'LN'));
  for (const c of late) assert.ok(days(c.loss, c.notified) > 14, `${c.id}: late notification matches its rule`);

  /* finance: 24 months, every series complete, events inside the window */
  const F = K.finance;
  assert.equal(F.months.length, 24);
  unique(F.months.map(m => m.id), 'months');
  for (const s of F.series) { assert.equal(s.values.length, 24, `${s.id}: 24 values`); assert.ok(s.values.every(v => v >= 0 && v % 10 === 0), `${s.id}: round values`); }
  unique(F.events.map(e => e.id), 'events');
  assert.equal(F.months[F.anchor.month].id, K.fire.date.slice(0, 7), 'the fire anchors the last month');
  for (const e of F.events) {
    assert.ok(e.month >= 0 && e.month < F.anchor.month, `${e.id}: before the fire`);
    for (const k of ['date', 'title', 'source', 'relevance']) both(e[k], `${e.id}.${k}`);
    assert.ok(e.innocent.length >= 1, `${e.id}: at least one innocent explanation to check`);
    e.innocent.forEach((x, i) => both(x, `${e.id}.innocent.${i}`));
  }
  assert.equal(F.events.find(e => e.id === 'sum').month, F.anchor.month - 4, 'sum insured raised four months before the fire');
  assert.ok(F.events.find(e => e.id === 'expansion').month < F.events.find(e => e.id === 'sum').month, 'the documented expansion plan predates the higher cover');
  assert.deepEqual(F.marks.map(m => m.id), ['relevant', 'explained', 'none']);

  /* indicators: 8 to 12, in the four groups, each with an innocent explanation */
  const I = K.indicators, groups = new Set(I.groups.map(g => g.id));
  assert.deepEqual([...groups], ['policy', 'financial', 'claim', 'incident']);
  assert.ok(I.items.length >= 8 && I.items.length <= 12);
  unique(I.items.map(x => x.id), 'indicators');
  for (const x of I.items) {
    assert.ok(groups.has(x.group), `${x.id}: group`); assert.ok(Number.isInteger(x.weight) && x.weight >= 1 && x.weight <= 3, `${x.id}: weight`);
    for (const k of ['title', 'records', 'innocent']) both(x[k], `${x.id}.${k}`);
  }
  for (const g of groups) assert.ok(I.items.some(x => x.group === g), `group ${g} has indicators`);
  assert.deepEqual(I.statuses.map(s => s.id), ['present', 'absent', 'unknown']);
  assert.deepEqual(I.referral.map(r => r.id), ['none', 'enquiries', 'refer']);
  assert.match(I.items.find(x => x.id === 'cause').records.en, /NFPA 921/, 'the origin and cause indicator links to the fire investigation');

  /* network: nodes inside the box, links resolve, history paths name proposed links */
  const N = K.network, nodes = new Map(N.nodes.map(n => [n.id, n])), links = new Map(N.links.map(l => [l.id, l]));
  unique(N.nodes.map(n => n.id), 'nodes'); unique(N.links.map(l => l.id), 'links');
  for (const n of N.nodes) {
    assert.ok(N.types[n.type], `${n.id}: type`);
    assert.ok(n.x >= 20 && n.x <= N.box.w - 20 && n.y >= 20 && n.y <= N.box.h - 30, `${n.id}: inside the chart box`);
    both(n.label, `${n.id}.label`); both(n.detail, `${n.id}.detail`);
  }
  for (const l of N.links) {
    assert.ok(nodes.has(l.a) && nodes.has(l.b), `${l.id}: endpoints`);
    assert.ok(['context', 'proposed'].includes(l.status), `${l.id}: starts as context or proposed, never confirmed`);
    both(l.rel, `${l.id}.rel`);
    if (l.status === 'proposed') { assert.ok(['exact', 'partial'].includes(l.level), `${l.id}: match level`); both(l.basis, `${l.id}.basis`); both(l.match, `${l.id}.match`); }
  }
  assert.ok(N.links.some(l => l.level === 'partial'), 'at least one partial match to test the analyst');
  for (const h of N.history) {
    assert.ok(nodes.has(h.node), `${h.id}: node`); assert.ok(N.kinds[h.kind], `${h.id}: kind`);
    assert.match(h.date, /^\d{4}-\d{2}$/); both(h.title, `${h.id}.title`); both(h.outcome, `${h.id}.outcome`);
    for (const p of h.paths) for (const id of p) assert.equal((links.get(id) || {}).status, 'proposed', `${h.id}: path link ${id} is a proposed link`);
  }
});

test('the content uses synthetic case CL-7730 and names who decides at each point', () => {
  assert.equal(C.case, K.id);
  assert.ok(D.domains.find(m => m.id === 'insurance-fraud'));
  assert.deepEqual(C.useCases.map(u => u.id), ['claims', 'motive', 'indicators', 'entities']);
  assert.deepEqual(C.useCases.map(u => u.demo), ['triage', 'motive', 'indicators', 'entities']);
  assert.deepEqual(C.references, ['nfpa-921']);
  for (const u of C.useCases) assert.match(u.parts.decision.en, /handler|investigator|analyst/i, `${u.id}: the decision point names who decides`);
  assert.equal(C.scenario.id, K.id);
  const rows = new Set(C.evidence.rows.map(r => r.source));
  for (const s of ['insurance-claims', 'financial-records', 'corporate-registry', 'incident-records']) assert.ok(rows.has(s), `evidence draws on ${s}`);
  const safe = C.oversight.items.map(x => x.id);
  for (const id of ['bias', 'explain', 'automated', 'innocence', 'gateways', 'separation']) assert.ok(safe.includes(id), `safeguard ${id}`);
  assert.match(C.ui.motCaution.en, /context, not evidence of fraud or of deliberate ignition/i);
  assert.match(C.ui.fairness.en, /Nationality, area and business type are not inputs/);
  assert.match(C.ui.queueOrder.en, /indication only/i);
  assert.match(C.ui.totalNote.en, /No threshold triggers a referral/);
  assert.match(C.ui.sharedNote.en, /not evidence of wrongdoing/);
  assert.match(C.ui.gatewayNote.en, /legal gateways/);
});

test('the demonstrations keep every decision with the handler, the investigator or the analyst', () => {
  /* decisions start empty: nothing is pre-set, and nothing is recorded until the person records it */
  assert.match(DEMOS, /const S = \{ sel: 'CL-7730', filter: 'all', dec: \{\} \}/);
  assert.match(DEMOS, /mark: \{\}, why: \{\} \}/);
  assert.match(DEMOS, /st: \{\}, inn: \{\}, ref: '', why: '' \}/);
  assert.match(DEMOS, /view: 'all', link: \{\} \}/);
  /* every assignment to a decision field happens inside a user event handler, and is refused once recorded */
  const DECISION = /\bS\.(dec|mark|why|st|inn|ref|link)\b(\[[^\]]*\])?\s*=(?!=)/;
  const lines = DEMOS.split('\n').filter(l => DECISION.test(l));
  assert.ok(lines.length >= 7, `found ${lines.length} decision assignments`);
  for (const l of lines) {
    assert.match(l, /^\s*ctx\.on\('(click|input|change)'/, `decision set outside a user event handler: ${l.trim().slice(0, 90)}`);
    assert.match(l, /if \(R\.locked\(\)( \|\| !ready\(\))?\) return;/, `a recorded decision cannot change: ${l.trim().slice(0, 90)}`);
  }
  /* no timers, no loops that assign decisions */
  assert.doesNotMatch(DEMOS, /setTimeout|setInterval|ctx\.every|K\.player/, 'no timed or automatic steps');
  assert.doesNotMatch(DEMOS, /forEach\([^)]*S\.(dec|mark|st|link)\[/, 'no bulk decisions');
  /* each demonstration labels its indications and its decision area */
  const blocks = DEMOS.split(/\n\s*const (?=(?:triage|motive|indicators|entities) = K\.demo)/).slice(1);
  assert.equal(blocks.length, 4);
  for (const b of blocks) {
    const name = b.slice(0, b.indexOf(' '));
    assert.match(b, /'indication'/, `${name}: indications are labelled`);
    assert.match(b, /'decision'|gate\(\{/, `${name}: the decision area is labelled`);
  }
  /* gates open only when every item has a human response */
  assert.match(DEMOS, /const ready = \(\) => decided\(\) === Q\(\)\.queue\.length;/, 'triage closes only when every claim has a decision');
  assert.match(DEMOS, /const ready = \(\) => unset\(\)\.length === 0;/, 'the referral decision opens only when every indicator has a status');
  assert.match(DEMOS, /const canRecord = \(\) => ready\(\) && !!S\.ref && S\.why\.trim\(\)\.length >= 20;/, 'a referral needs a rationale');
  assert.match(DEMOS, /const ready = \(\) => open\(\) === 0 && missing\(\) === 0;/, 'the financial context is recorded only when every event is marked and explained');
  assert.match(DEMOS, /const ready = \(\) => left\(\) === 0;/, 'the network review is recorded only when every proposed link has a decision');
  /* the scorecard total never drives an option */
  assert.doesNotMatch(DEMOS, /S\.ref\s*=(?!=)(?!\s*val\(t, 'fr-ref'\))/, 'the referral option comes only from the investigator');
  assert.doesNotMatch(DEMOS, /w\('present'\)\s*[<>]=?/, 'no threshold on the total');
  /* history connects only through confirmed links */
  assert.match(DEMOS, /const ok = l => stOf\(l\) === 'context' \|\| stOf\(l\) === 'confirmed';/);
});

/* the regions of the demonstration source that run only in response to the person's click */
function clickRegions(s) {
  const out = [];
  for (const m of s.matchAll(/ctx\.on\('click',/g)) {
    let i = m.index + 'ctx.on('.length, depth = 1;
    while (depth && i < s.length) { const ch = s[i++]; if (ch === '(') depth += 1; else if (ch === ')') depth -= 1; }
    out.push([m.index, i]);
  }
  return out;
}

test('recorded decisions lock; only a supervising role reopens them, with a reason; every version is kept', () => {
  const blocks = Object.fromEntries(DEMOS.split(/\n\s*const (?=(?:triage|motive|indicators|entities) = K\.demo)/).slice(1).map(b => [b.slice(0, b.indexOf(' ')), b]));
  const CONTROLS = { triage: ['fr-tri', 'fr-tri-gate'], motive: ['fr-mark', 'fr-why', 'fr-mot-gate'], indicators: ['fr-st', 'fr-inn', 'fr-ref', 'fr-rwhy', 'fr-rec'], entities: ['fr-link', 'fr-ent-gate'] };
  for (const [name, controls] of Object.entries(CONTROLS)) {
    const b = blocks[name];
    assert.ok(b, `${name}: found`);
    /* each demonstration with a record step uses the kit's decision record */
    assert.match(b, new RegExp(`const R = lock\\(el, ctx, '${name}', \\{`), `${name}: uses the decision record`);
    const sel = b.match(/controls: '([^']+)'/)[1];
    for (const c of controls) assert.ok(sel.includes(`[data-${c}]`), `${name}: ${c} locks once recorded`);
    assert.match(b, /role: \(\) => U\('lkBy(Handler|Investigator|Analyst)'\)/, `${name}: the recording role comes from the content`);
    assert.match(b, /\$\{R\.html\(\)\}|\+ R\.html\(\)/, `${name}: shows the record banner and the change record`);
    assert.match(b, /R\.apply\(\);\n\s*\}/, `${name}: locks the controls after every render`);
    assert.equal((b.match(/R\.record\(\)/g) || []).length, 1, `${name}: one record step`);
    assert.match(b, /if \(.*!R\.locked\(\)\) R\.record\(\);/, `${name}: records only once its checks pass and it is not already recorded`);
  }
  /* the record function is called only from the person's own click */
  const regions = clickRegions(DEMOS), calls = [...DEMOS.matchAll(/\.record\(/g)];
  assert.equal(calls.length, 4);
  for (const c of calls) assert.ok(regions.some(([a, z]) => c.index > a && c.index < z), `record() at ${c.index} is inside a click handler`);
  assert.doesNotMatch(DEMOS, /\.reopen\(/, 'reopening happens only in the kit, through its own panel');
  /* the review finding: changing an indicator no longer clears a recorded referral; the inputs lock instead */
  assert.doesNotMatch(DEMOS, /S\.rec\b/, 'no recorded text that silently clears');
  assert.match(blocks.indicators, /\$\{R\.locked\(\) \? dec\(fill\(U\('recorded'\)/, 'the recorded referral stays shown while locked');

  /* reopening roles and reasons are scripted in the content, in both languages */
  const RO = C.reopen;
  assert.ok(RO && RO.roles.length >= 2 && RO.reasons.length >= 3 && RO.reasons.length <= 6, 'a short list of roles and reasons');
  unique(RO.roles.map(r => r.id), 'reopen roles'); unique(RO.reasons.map(r => r.id), 'reopen reasons');
  for (const r of RO.roles) { both(r.name, `role ${r.id}`); for (const d of r.demos) assert.ok(C.useCases.some(u => u.demo === d), `role ${r.id}: demonstration ${d}`); }
  for (const r of RO.reasons) both(r.name, `reason ${r.id}`);
  for (const d of Object.keys(CONTROLS)) assert.ok(RO.roles.filter(r => r.demos.includes(d)).length >= 2, `${d}: a choice of supervising roles`);
  assert.deepEqual(RO.roles.map(r => r.name.en), ['Claims team leader', 'Senior investigator', 'Head of the fraud investigation unit']);
  assert.match(C.ui.lkSupervisory.en, /^Only a supervising role can reopen a recorded decision\./);
  assert.match(C.ui.lkBanner.en, /^Decisions recorded · locked · v\{v\} · \{time\} · \{role\}$/);
  assert.match(C.oversight.items.find(x => x.id === 'automated').safeguard.en, /locked: only a supervising role can reopen it/);
});

test('the kit decision record is generic, and its state machine locks, reopens only with a role and a reason, and lists what changed', () => {
  const vm = require('node:vm');
  const kitSrc = src('demos/kit.js');
  /* the helper holds no domain content: every word comes from the caller */
  const helper = kitSrc.slice(kitSrc.indexOf('/* ------------------------------------------------------------------ decision record */'), kitSrc.indexOf('window.FAIN_KIT = {'));
  assert.ok(helper.length > 2000, 'helper found');
  assert.doesNotMatch(helper, /\b(claims?|insur\w*|fraud|polic(y|ies)|referr\w*|inspect\w*|planner|handler|investigat\w*|analyst|building|premises|arson|fire|incident|evidence|campaign)\b/i, 'no domain words in the helper');
  assert.doesNotMatch(helper, /[؀-ۿ]/, 'no Arabic text in the helper');
  assert.doesNotMatch(helper.replace(/\/\*[\s\S]*?\*\//g, ''), /'[^'\n`<>${}]*[A-Za-z]{3,} [A-Za-z]{3,}[^'\n`<>${}]*'/, 'no sentences in the helper code');
  assert.doesNotMatch(helper, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|setTimeout|setInterval|confirm\(|prompt\(|alert\(/, 'no service, no persistence, no timer, no browser dialog');

  /* load the kit without a page */
  const ctxObj = { esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) };
  Object.assign(ctxObj, { window: ctxObj, I18N: { lang: 'en' }, FAIN_FLOW: { icon: n => `<svg data-ic="${n}"></svg>` } });
  vm.createContext(ctxObj); vm.runInContext(kitSrc, ctxObj);
  const KIT = ctxObj.FAIN_KIT, plain = x => JSON.parse(JSON.stringify(x));
  assert.equal(typeof KIT.recordLock, 'function');

  /* the ledger alone: record, lock, reopen with role and reason, v2 lists only what changed */
  const led = KIT.recordLock.ledger();
  const role = { id: 'r', label: 'R' }, reason = { id: 'n', label: 'N' };
  assert.equal(led.reopen({ role, reason }), null, 'nothing to reopen before a record');
  const v1 = led.record({ items: [{ id: 'a', label: 'A', value: 'x' }, { id: 'b', label: 'B', value: 'y' }], at: '10:00', by: 'P', summary: 'S1' });
  assert.equal(v1.v, 1); assert.equal(v1.changes, null); assert.equal(led.locked(), true);
  assert.equal(led.record({ items: [{ id: 'a', label: 'A', value: 'z' }] }), null, 'no second record while locked');
  assert.equal(led.reopen({ role, reason: null }), null, 'a reason is needed');
  assert.equal(led.reopen({ role: null, reason }), null, 'a role is needed');
  assert.equal(led.locked(), true, 'still locked after refused reopenings');
  const ro = led.reopen({ role, reason, note: '  checked  ', at: '10:05' });
  assert.equal(ro.note, 'checked'); assert.equal(led.locked(), false);
  const v2 = led.record({ items: [{ id: 'a', label: 'A', value: 'z' }, { id: 'b', label: 'B', value: 'y' }, { id: 'c', label: 'C', value: 'w' }], at: '10:06', by: 'P', absent: '-' });
  assert.equal(v2.v, 2);
  assert.deepEqual(plain(v2.changes.map(c => [c.id, c.from, c.to])), [['a', 'x', 'z'], ['c', '-', 'w']], 'v2 lists only what changed, item: before to after');
  led.reopen({ role, reason, at: '10:07' });
  const v3 = led.record({ items: v2.items.map(x => ({ id: x.id, label: x.label, value: x.value })) });
  assert.deepEqual(plain(v3.changes), [], 'no changes from v2');
  assert.deepEqual(plain(led.entries().map(e => e.type + (e.v || ''))), ['record1', 'reopen', 'record2', 'reopen', 'record3'], 'earlier versions are kept in order');
  assert.ok(Object.isFrozen(led.entries()[0]) && Object.isFrozen(led.entries()[0].items), 'recorded versions cannot be rewritten');
  led.entries().length = 0; assert.equal(led.entries().length, 5, 'the record cannot be emptied from outside');

  /* the controller on a minimal page: its own handlers drive the reopening panel */
  const handlers = [], shown = { html: '' };
  const fakeEl = { firstElementChild: null, querySelectorAll: () => [], querySelector: () => null };
  const ctx = { on: (type, sel, fn) => handlers.push({ type, sel, fn }) };
  const fire = (type, sel, target = {}) => handlers.filter(h => h.type === type && h.sel === sel).forEach(h => h.fn({ key: '' }, target));
  const t = Object.fromEntries(['lkLabel', 'lkReopen', 'lkReopenTitle', 'lkSupervisory', 'lkRoleL', 'lkReasonL', 'lkNoteL', 'lkChoose', 'lkConfirm', 'lkCancel', 'lkNeed', 'lkHistory', 'lkEmpty', 'lkNone'].map(k => [k, k.toUpperCase()]));
  Object.assign(t, { lkBanner: 'BANNER v{v} {time} {role}', lkRecorded: 'REC v{v} {time} {role}', lkReopened: 'REOPENED {role} {reason} {time}', lkSame: 'SAME v{v}', lkChange: '{item}: {from} > {to}' });
  let value = 'one', renders = 0;
  const R = KIT.recordLock(fakeEl, ctx, { key: 'xx-lk', controls: '[data-x]', t, role: 'Person', clock: () => '09:30',
    roles: [{ id: 'sup', label: 'Supervisor' }], reasons: [{ id: 'new', label: 'New information' }],
    items: () => [{ id: 'i', label: 'Item', value }], summary: () => 'Summary one', onChange: () => { renders += 1; } });
  assert.match(R.html(), /EMPTY/, 'an empty change record before anything is recorded');
  assert.doesNotMatch(R.html(), /BANNER/);
  R.record();
  assert.equal(R.locked(), true);
  assert.match(R.html(), /BANNER v1 09:30 Person/, 'the banner names the version, time and role');
  assert.match(R.html(), /REC v1 09:30 Person[\s\S]*Summary one/, 'v1 with its summary');
  fire('click', '[data-xx-lk-reopen]');
  assert.match(R.html(), /SUPERVISORY[\s\S]*<select data-xx-lk-role>[\s\S]*<select data-xx-lk-reason>/, 'the inline panel asks for a role and a reason');
  assert.match(R.html(), /data-xx-lk-confirm disabled/, 'confirm stays disabled until both are chosen');
  fire('click', '[data-xx-lk-confirm]');
  assert.equal(R.locked(), true, 'refused without a role and a reason');
  fire('change', '[data-xx-lk-role]', { value: 'sup' });
  fire('click', '[data-xx-lk-confirm]');
  assert.equal(R.locked(), true, 'refused without a reason');
  fire('change', '[data-xx-lk-reason]', { value: 'new' });
  assert.doesNotMatch(R.html(), /data-xx-lk-confirm disabled/);
  fire('click', '[data-xx-lk-confirm]');
  assert.equal(R.locked(), false, 'reopened'); assert.equal(renders, 1, 'the demonstration re-renders after reopening');
  assert.match(R.html(), /REOPENED Supervisor New information 09:30/);
  value = 'two'; R.record();
  assert.match(R.html(), /REC v2 09:30 Person<\/span><\/b><ul><li>Item: ⁨one⁩ &gt; ⁨two⁩<\/li><\/ul>/, 'v2 lists exactly the change');
  assert.equal(R.version(), 2);
});

test('every style rule of the domain is scoped to the fr- prefix', () => {
  const css = src('demos/insurance-fraud.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const loose = [];
  for (const m of css.matchAll(/([^{}]+)\{/g)) {
    const sel = m[1].trim();
    if (sel.startsWith('@')) continue;
    for (const part of sel.split(',')) if (!/\.fr-/.test(part)) loose.push(part.trim());
  }
  assert.deepEqual(loose, [], 'selectors without an .fr- class would apply in other domains');
});
