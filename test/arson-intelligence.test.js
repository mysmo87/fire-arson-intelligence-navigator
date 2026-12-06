'use strict';
/* Domain 03, Arson & Criminal Intelligence: what is specific to this domain. The synthetic series
   SR-0310 is internally consistent and agrees with the narrative, the content points at it, and
   the demonstrations keep every choice with the analyst. The shared data model is checked for
   every domain in content.test.js. */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { src, both: bothA, WORLD } = require('./helpers');
const C = require('../public/content/arson-intelligence.js');
const K = require('../public/cases/sr-0310.js');
const DEMOS = src('demos/arson-intelligence.js');
const both = (o, at) => bothA(assert, o, at);
const unique = (xs, at) => assert.equal(new Set(xs).size, xs.length, `${at}: ids are unique`);

/* the linkage rules as the demonstration applies them (demos/arson-intelligence.js) */
const hour = t => +t.slice(0, 2);
const band = t => (hour(t) < 6 ? 'night' : hour(t) < 18 ? 'day' : 'evening');
const km = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * WORLD.metresPerUnit / 1000;
const UNKNOWN = { method: ['unknown'], accelerant: ['pending', 'notsampled'] };
function score(a, b) {
  const c = K.linkage.features.map(f => {
    if (f.id === 'tod') return band(a.time) === band(b.time) ? 'agree' : 'differ';
    if (f.id === 'day') { const d = Math.abs(a.day - b.day); return Math.min(d, 7 - d) <= 1 ? 'agree' : 'differ'; }
    if (f.id === 'distance') return km(a, b) <= K.linkage.nearKm ? 'agree' : 'differ';
    const u = UNKNOWN[f.id] || [], x = a[f.id], y = b[f.id];
    return x == null || y == null || u.includes(x) || u.includes(y) ? 'unknown' : x === y ? 'agree' : 'differ';
  });
  const ag = c.filter(s => s === 'agree').length, kn = c.filter(s => s !== 'unknown').length;
  return { sim: kn ? Math.round(100 * ag / kn) : 0, known: kn };
}
/* the source with every ctx.on(...) handler cut out, so what remains is rendering and set-up */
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
/* the demonstration file loaded without a browser: a stand-in kit is enough to reach the handling check */
function loadDemos() {
  const window = { FAIN_KIT: { strings: () => k => k, caseOf: () => K, demo: build => ({ build, mount() {} }) } };
  vm.runInNewContext(DEMOS, { window });
  return window.FAIN_DEMOS['arson-intelligence'];
}
function suggestions() {
  const list = K.incidents, out = [];
  list.forEach((b, j) => { for (let i = j - 1; i >= 0; i--) { const s = score(list[i], b); if (s.sim >= K.linkage.suggestAt) { out.push({ a: list[i].id, b: b.id, ...s }); break; } } });
  return out;
}

test('the series SR-0310 is internally consistent', () => {
  const inc = K.incidents, ids = new Set(inc.map(i => i.id));
  unique(inc.map(i => i.id), 'incidents');
  assert.equal(inc.length, 12);
  assert.equal(K.weekdays.length, 7); K.weekdays.forEach((d, i) => both(d, `weekday ${i}`));
  const from = Date.parse(K.period.from + 'T00:00:00Z');
  for (const [i, x] of inc.entries()) {
    assert.match(x.id, /^FI-\d{4}$/); assert.match(x.time, /^([01]\d|2[0-3]):[0-5]\d$/);
    const d = new Date(x.date + 'T12:00:00Z');
    assert.equal((d.getUTCDay() + 6) % 7, x.day, `${x.id}: weekday matches the date`);
    assert.equal(Math.floor((d - from) / 864e5 / 7) + 1, x.week, `${x.id}: week of the series`);
    assert.ok(x.week >= 1 && x.week <= K.period.weeks, `${x.id}: inside the ten weeks`);
    if (i) assert.ok(x.date >= inc[i - 1].date, `${x.id}: incidents in date order`);
    const z = WORLD.zones.find(w => w.id === x.sector);
    assert.ok(['C', 'D'].includes(x.sector) && z, `${x.id}: sector`);
    assert.ok(x.x > z.x && x.x < z.x + z.w && x.y > z.y && x.y < z.y + z.h, `${x.id}: inside Sector ${x.sector}, clear of the water`);
    for (const [k, cat] of [['premises', 'premises'], ['material', 'materials'], ['method', 'methods'], ['access', 'access'], ['accelerant', 'accelerant'], ['status', 'statuses']]) {
      assert.ok(K[cat][x[k]], `${x.id}: ${k} "${x[k]}" is a recorded category`);
    }
    both(x.notes, `${x.id}.notes`);
  }
  for (const cat of ['premises', 'materials', 'methods', 'access', 'accelerant', 'statuses', 'bands']) for (const [k, v] of Object.entries(K[cat])) both(v, `${cat}.${k}`);

  /* linkage */
  unique(K.linkage.features.map(f => f.id), 'features'); K.linkage.features.forEach(f => both(f.name, f.id));
  unique(K.linkage.decisions.map(d => d.id), 'decisions'); K.linkage.decisions.forEach(d => both(d.name, d.id));
  assert.deepEqual(K.linkage.decisions.map(d => d.id), ['linked', 'not', 'info'], 'linked, not linked, or needs more information');

  /* network */
  const N = K.network, nodes = new Map(N.nodes.map(n => [n.id, n]));
  unique(N.nodes.map(n => n.id), 'network nodes'); unique(N.links.map(l => l.id), 'network links');
  for (const n of N.nodes) {
    assert.ok(N.nodeTypes[n.type], `${n.id}: node type`);
    assert.ok(n.x >= 20 && n.x <= N.w - 20 && n.y >= 20 && n.y <= N.h - 40, `${n.id}: inside the chart`);
    if (n.type === 'incident') assert.ok(ids.has(n.id), `${n.id}: an incident of the series`);
    else { both(n.label, `${n.id}.label`); both(n.note, `${n.id}.note`); assert.match(n.id, /^(P|V|T|AD)-\d+$/, `${n.id}: pseudonymous`); }
  }
  for (const l of N.links) {
    assert.ok(nodes.has(l.a) && nodes.has(l.b), `${l.id}: endpoints`);
    assert.ok(N.types[l.type], `${l.id}: provenance type`); assert.ok(['proposed', 'context'].includes(l.status), `${l.id}: status`);
    assert.ok(l.strength >= 0 && l.strength <= 1, `${l.id}: strength`); assert.match(l.record, /^[A-Z]{2}-[A-Z0-9]+$/, `${l.id}: source record`);
    both(l.text, `${l.id}.text`);
    if (l.type === 'calls') assert.match(l.text.en, /legal authority/i, `${l.id}: call records name their legal authority`);
  }
  for (const v of Object.values(N.types)) both(v, 'link type');
  assert.ok(N.nodes.some(n => n.subject === false), 'a witness is in the chart and is never a subject');
  for (const n of N.nodes.filter(x => x.subject === false)) assert.ok(N.links.filter(l => l.a === n.id || l.b === n.id).every(l => l.status === 'context'), `${n.id}: a witness has no proposed association`);

  /* patterns */
  const P = K.patterns;
  assert.equal(P.bands[0].from, 0); assert.equal(P.bands[P.bands.length - 1].to, 24);
  P.bands.forEach((b, i) => { both(b.label, b.id); if (i) assert.equal(b.from, P.bands[i - 1].to, `${b.id}: bands are contiguous`); });
  for (const a of P.areas) { both(a.name, a.id); assert.ok(a.x - a.r >= P.view.x && a.x + a.r <= P.view.x + P.view.w && a.y - a.r >= P.view.y && a.y + a.r <= P.view.y + P.view.h, `${a.id}: inside the map view`); }
  for (const x of inc) assert.ok(x.x > P.view.x && x.x < P.view.x + P.view.w && x.y > P.view.y && x.y < P.view.y + P.view.h, `${x.id}: inside the map view`);
  for (const o of [...P.windows, ...P.measures]) both(o.name, o.id);
  unique(P.areas.map(a => a.id), 'areas'); unique(P.windows.map(a => a.id), 'windows'); unique(P.measures.map(a => a.id), 'measures');

  /* intelligence */
  const I = K.intel, reps = new Set(I.reports.map(r => r.id)), recips = new Set(I.recipients.map(r => r.id));
  unique(I.reports.map(r => r.id), 'reports'); unique(I.matches.map(m => m.id), 'matches');
  for (const r of I.reports) {
    assert.ok(I.types[r.type], `${r.id}: type`); both(r.text, `${r.id}.text`); both(r.from, `${r.id}.from`); assert.match(r.received, /^2026-\d{2}-\d{2}$/);
    assert.ok(I.authorities[r.authority], `${r.id}: who can authorise a change`);
  }
  for (const m of I.matches) {
    assert.ok(reps.has(m.report), `${m.id}: report`); assert.ok(ids.has(m.target) || nodes.has(m.target), `${m.id}: target ${m.target}`);
    assert.ok(m.strength > 0 && m.strength <= 1, `${m.id}: strength`); both(m.reason, `${m.id}.reason`);
  }
  assert.deepEqual([...new Set(I.matches.map(m => m.target))].sort(), [...I.targets].sort(), 'the board shows every matched target');
  assert.ok(I.reports.every(r => I.matches.some(m => m.report === r.id)), 'every report has a suggested match');
  for (const g of [...I.sourceGrades, ...I.infoGrades, ...I.recipients, ...I.uses, ...Object.values(I.types)]) both(g.name, 'grading, recipient or use');
  assert.deepEqual(I.sourceGrades.map(g => g.id), ['A', 'B', 'C', 'D', 'E']);
  assert.deepEqual(I.infoGrades.map(g => g.id), ['1', '2', '3', '4', '5']);
});

test('the handling rules table: every report’s code is in it, every code is described, and sanitised summaries name no one', () => {
  const I = K.intel, recips = new Set(I.recipients.map(r => r.id)), uses = new Set(I.uses.map(u => u.id));
  unique([...recips, ...uses], 'recipients and uses');
  for (const r of I.reports) assert.ok(Object.prototype.hasOwnProperty.call(I.handling, r.handling), `${r.id}: handling code ${r.handling} is in the rules table`);
  assert.ok(Object.keys(I.handling).length >= 3);
  for (const [code, h] of Object.entries(I.handling)) {
    assert.match(code, /^H\d$/);
    both(h.name, `${code}.name`); both(h.rule, `${code}.rule`);
    assert.ok(h.share && Object.keys(h.share).length, `${code}: permitted recipients`);
    for (const [to, level] of Object.entries(h.share)) { assert.ok(recips.has(to), `${code}: recipient ${to}`); assert.ok(I.levels[level], `${code}: level ${level}`); }
    assert.ok(Array.isArray(h.uses), `${code}: permitted uses`); for (const u of h.uses) assert.ok(uses.has(u), `${code}: use ${u}`);
    assert.ok(Object.keys(h.share).length < recips.size || h.uses.length < uses.size || Object.values(h.share).includes('sanitised'), `${code}: restricts something`);
  }
  for (const [lv, v] of Object.entries(I.levels)) { assert.ok(['full', 'sanitised'].includes(lv)); both(v, `level ${lv}`); }
  for (const [id, a] of Object.entries(I.authorities)) { both(a.name, `${id}.name`); both(a.role, `${id}.role`); }
  for (const x of [...I.recipients, ...I.uses]) both(x.short, `${x.id}.short`);
  assert.match(I.session, /^\d{2}:\d{2}:\d{2}$/);
  /* a report whose code permits a sanitised summary carries one, and it names no person, vehicle, phone or address */
  for (const r of I.reports) {
    const h = I.handling[r.handling];
    if (Object.values(h.share).includes('sanitised')) both(r.sanitised, `${r.id}.sanitised`);
    if (r.sanitised) for (const t of [r.sanitised.en, r.sanitised.ar]) assert.doesNotMatch(t, /\b(P|V|T|AD)-\d+\b|FI-\d{4}/, `${r.id}: the sanitised summary withholds identifiers`);
  }
  /* the scenario's codes cover both refusals: a recipient left out and a level limited to a summary */
  assert.ok(Object.values(I.handling).some(h => Object.values(h.share).includes('sanitised')));
  assert.ok(Object.values(I.handling).some(h => !h.uses.length) && Object.values(I.handling).some(h => h.uses.length));
});

test('the handling check, without the DOM: permitted exactly as the rules table says, and never by itself beyond it', () => {
  const D = loadDemos(), I = K.intel, { check, routes } = D.intel;
  assert.equal(typeof check, 'function'); assert.equal(typeof routes, 'function');
  const RANK = { sanitised: 1, full: 2 };
  for (const [code, h] of Object.entries(I.handling)) {
    for (const x of I.recipients) for (const level of ['full', 'sanitised']) {
      const top = h.share[x.id], want = !!top && RANK[top] >= RANK[level], c = check(I.handling, code, { to: x.id, level });
      assert.equal(c.ok, want, `${code} → ${x.id} (${level})`);
      if (c.ok) assert.equal(c.basis, 'code');
      else { assert.ok(['recipient', 'level'].includes(c.why)); assert.equal(c.why === 'level', !!top, `${code} → ${x.id}: the reason`); }
      /* only an agreement recorded for that recipient lifts a refusal */
      const other = I.recipients.filter(y => y.id !== x.id).map(y => y.id);
      assert.equal(check(I.handling, code, { to: x.id, level }, other).ok, want, `${code} → ${x.id}: another recipient's agreement does not count`);
      assert.equal(check(I.handling, code, { to: x.id, level }, [x.id]).ok, true, `${code} → ${x.id}: permitted once its authority agrees`);
      if (!want) assert.equal(check(I.handling, code, { to: x.id, level }, [x.id]).basis, 'consent');
    }
    for (const u of I.uses) {
      const want = h.uses.includes(u.id);
      assert.equal(check(I.handling, code, { to: u.id, level: 'use' }).ok, want, `${code}: use ${u.id}`);
      assert.equal(check(I.handling, code, { to: u.id, level: 'use' }, [u.id]).ok, true);
    }
  }
  /* anything outside the table is refused */
  assert.equal(check(I.handling, 'H9', { to: 'team', level: 'full' }).ok, false, 'an unknown code permits nothing');
  assert.equal(check(I.handling, 'H1', { to: 'team', level: 'anything' }).ok, false, 'an unknown level is refused');
  assert.equal(check(I.handling, 'H1', { to: 'unknown', level: 'full' }).ok, false, 'an unknown recipient is refused');
  assert.equal(check(I.handling, 'H1', null).ok, false);
  /* routes: built from the same table, each permitted when taken, and a request only until one is recorded */
  for (const [code, h] of Object.entries(I.handling)) for (const x of [...I.recipients.map(r => ({ to: r.id, level: 'full' })), ...I.uses.map(u => ({ to: u.id, level: 'use' }))]) {
    if (check(I.handling, code, x).ok) continue;
    const R = routes(I.handling, code, x);
    assert.ok(R.some(y => y.route === 'request'), `${code} → ${x.to}: a request to the originator is offered`);
    for (const y of R.filter(z => z.route !== 'request')) for (const a of y.acts) assert.ok(check(I.handling, code, a).ok, `${code} → ${x.to}: route ${y.route} is itself permitted`);
    assert.equal(R.some(y => y.route === 'sanitised'), x.level !== 'use' && h.share[x.to] === 'sanitised', `${code} → ${x.to}: a sanitised summary only where the code permits one`);
    assert.ok(!routes(I.handling, code, x, {}, { [x.to]: 'requested' }).some(y => y.route === 'request'), 'no second request');
  }
});

test('the linkage indications and patterns in the data agree with the narrative', () => {
  const s = suggestions();
  assert.equal(s.length, 9, 'nine suggested pairs, as the scenario says');
  assert.equal(s.filter(x => x.known <= K.linkage.lowKnown).length, 1, 'one of them on incomplete data');
  assert.ok(s.some(x => x.a === 'FI-1905' && x.b === 'FI-1916'), 'a decoy pair outside the main series is suggested');
  assert.ok(!s.some(x => x.a === 'FI-1913' || x.b === 'FI-1913'), 'the daytime litter bin fire is not suggested');
  const P = K.patterns, peak = K.incidents.filter(i => P.peak.days.includes(i.day) && hour(i.time) >= P.peak.from && hour(i.time) < P.peak.to);
  assert.equal(K.incidents.filter(i => i.sector === 'D').length, 9, 'cluster: nine of twelve in Sector D');
  assert.equal(peak.length, 9, 'peak: nine of twelve between 20:00 and 24:00, Thursday to Saturday');
  assert.equal(K.intel.matches.length, 7, 'seven suggested matches');
  assert.equal(K.incidents.filter(i => i.status === 'incendiary').length, 8, 'eight classified incendiary, as the summary says');
  const steps = C.scenario.steps.map(x => x.text.en).join(' ');
  assert.match(steps, /Nine pairs/); assert.match(steps, /Seven matches/); assert.match(steps, /Nine of the twelve incidents fall in Sector D, and nine between 20:00 and 24:00/);
});

test('the content uses synthetic case SR-0310, and each decision point names the analyst or the investigator', () => {
  assert.equal(C.case, K.id); assert.equal(K.ref, 'SR-0310');
  assert.deepEqual(K.domains, ['arson-intelligence']);
  assert.deepEqual(C.references, ['nfpa-921'], 'no intelligence standard is claimed');
  assert.match(C.scenario.title.en, /^SR-0310/);
  assert.deepEqual(C.useCases.map(u => [u.id, u.demo]), [['linkage', 'linkage'], ['network', 'network'], ['patterns', 'patterns'], ['integration', 'intel']]);
  for (const u of C.useCases) assert.match(u.parts.decision.en, /\b(analyst|investigator)\b/i, `${u.id}: the decision point names who decides`);
  const h3 = C.scenario.nodes.find(n => n.id === 'h3');
  assert.equal(h3.kind, 'human'); assert.match(h3.role.en, /investigator decides/i, 'the series and the tasking are the investigator’s decision');
  const strings = [K, C].flatMap(function walk(o) { return o && typeof o === 'object' ? (typeof o.en === 'string' ? [o.en] : Object.values(o).flatMap(walk)) : []; });
  for (const s of strings) assert.doesNotMatch(s, /\bsuspects?\b|\barsonist\b|\boffender is\b|\bidentif(?:y|ies) (?:the|a) (?:person|offender)\b/i, `no wording that identifies a suspect: "${s}"`);
});

test('the demonstrations keep every choice with the analyst', () => {
  /* decisions are assigned only inside the user's own event handlers, and start empty */
  const assign = /S\.(?:dec|match|src|info|dis|none|req|areas|windows|measures)\[[^\]]*\]\s*=(?!=)|S\.done\s*=\s*true/g;
  assert.ok((DEMOS.match(assign) || []).length >= 14, 'decision assignments found');
  const rest = withoutHandlers(DEMOS);
  assert.ok(rest.length < DEMOS.length * 0.95, 'handlers were found and cut out');
  assert.deepEqual(rest.match(assign), null, 'no decision is set outside an event handler');
  for (const [demo, init] of [['linkage', /const S = \{ sel: SUG\[0\], show: 'all', dec: \{\}, done: false \}/], ['network', /const S = \{ sel: 'L2', type: 'all', dec: \{\}, done: false \}/],
    ['patterns', /areas: \{\}, windows: \{\}, measures: \{\}, done: false \}/], ['intel', /match: \{\}, src: \{\}, info: \{\}, dis: \{\}, none: \{\}, req: \{\}, block: \{\}, log: \[\], t: 0, done: false \}/]]) assert.match(DEMOS, init, `${demo}: no decision is preset`);

  /* each demonstration labels its indications and its decisions */
  const parts = DEMOS.split(/\/\* ={10,} 0\d /).slice(1);
  assert.equal(parts.length, 4);
  for (const [i, p] of parts.entries()) {
    assert.match(p, /'indication'/, `demo ${i + 1}: indications are labelled`);
    assert.match(p, /'decision'/, `demo ${i + 1}: decisions are labelled`);
    assert.match(p, /gate\(\{ key: 'ia-/, `demo ${i + 1}: ends in a decision gate`);
  }
  assert.match(DEMOS, /window\.FAIN_DEMOS\['arson-intelligence'\] = \{ linkage, network, patterns, intel \};/);

  /* domain safeguards */
  assert.match(DEMOS, /filter\(p => S\.dec\[p\] === 'linked'\)/, 'the series is built from the analyst’s "linked" decisions only');
  assert.match(DEMOS, /ready: !left, wait: fill\(U\('lkGateWait'\)/, 'the series is proposed only once every suggested pair is decided');
  assert.match(DEMOS, /status\(l\) === 'confirmed' && \(\(l\.a === id && isInc\(l\.b\)\)/, 'scope needs a confirmed link to an incident');
  assert.match(DEMOS, /n\.subject !== false && scopeLinks/, 'a witness never comes into scope');
  assert.match(DEMOS, /dim: n\.type !== 'incident' && !inScope\(n\)/, 'out-of-scope entities stay dimmed');
  assert.match(DEMOS, /const included = \(\) => reps\.filter\(r => accepted\(r\.id\)\.length > 0\)/, 'the summary holds only reports with an accepted match');
  /* dissemination is enforced from the case's rules table: one place records it, right after the check */
  const intel = DEMOS.split(/\/\* ={10,} 04 /)[1];
  assert.equal((DEMOS.match(/S\.dis\[[^\]]+\]\s*=(?!=)/g) || []).length, 1, 'one place records a dissemination');
  assert.match(intel, /const c = check\(N\.handling, R\.handling, x, agreed\(r\)\);\n[^\n]*log\(r, x\.to, x\.level, c\.ok \? 'permitted' : 'blocked'\);\n\s*if \(c\.ok\) \{ S\.dis\[r\] =/, 'it is recorded only when the handling check permits it, and every attempt is logged');
  assert.match(intel, /routes\(N\.handling, /, 'the compliant routes come from the same table');
  for (const x of [...K.intel.recipients, ...K.intel.uses]) assert.doesNotMatch(DEMOS, new RegExp(`['"\`]${x.id}['"\`]`), `the demonstration does not hard-code "${x.id}"`);
  assert.doesNotMatch(DEMOS, /['"`]H\d['"`]/, 'the demonstration does not hard-code a handling code');
  assert.doesNotMatch(intel, /\.allow\b/, 'no flag-only check is left');
  /* a request stays pending: only the visitor's own simulated response changes it */
  assert.equal((intel.match(/\[to\]: a === 'agree' \? 'agreed' : 'declined'/g) || []).length, 1);
  assert.match(intel, /else if \(a === 'agree' \|\| a === 'decline'\) \{ if \(reqOf\(r\)\[to\] === 'requested'\)/, 'a response only answers a pending request');
  assert.doesNotMatch(withoutHandlers(intel), /[^=!]=\s*'agreed'|:\s*'agreed'/, 'nothing outside a handler records an agreement');
  assert.match(intel, /data-ia-in-act="\$\{level\}"/); assert.match(intel, /val: 'none'/, 'not disseminating is always an option');
  for (const k of ['inBlockedT', 'inBlkWho', 'inRouteRequest', 'inStRequested', 'inSimulate', 'inAudit']) assert.match(intel, new RegExp(`U\\('${k}'\\)`), `the notice, the request and the audit use ${k}`);
  assert.match(C.ui.inBlockedT.en, /^Blocked by handling code \{code\}$/);
  assert.match(C.ui.inBlkWho.en, /\{who\}/); assert.match(C.ui.inStRequested.en, /^Requested · awaiting \{who\}$/);
  assert.match(C.ui.inSimulate.en, /^Simulate \{role\} response$/); assert.match(C.ui.inSimAgree.en, /simulated/i); assert.match(C.ui.inSimDecline.en, /simulated/i);
  const uc = C.useCases.find(u => u.id === 'integration'), sg = C.oversight.items.find(x => x.id === 'grading');
  for (const t of [uc.limits.en, uc.parts.capability.en, sg.safeguard.en]) assert.doesNotMatch(t, /\bflagged\b/i, 'dissemination is refused, not only flagged');
  assert.match(sg.safeguard.en, /refused/); assert.match(uc.limits.en, /refuses/);
  assert.doesNotMatch(DEMOS, /\bgenerate\w*\(|innerText\s*=|prompt\(|chat/i, 'no generated text and no chat');
  assert.match(C.ui.lkCaution.en, /not proof of a common offender/i); assert.match(C.ui.lkCaution.en, /missing data lowers comparability/i);
  assert.match(C.ui.nwAssocT.en, /^Association is not involvement/);
  assert.match(C.ui.nwProportion.en, /legal authority/i);
  assert.match(C.ui.inIllustrative.en, /illustrative/i); assert.match(C.ui.inIllustrative.en, /each service applies its own/i);
  assert.match(C.ui.inTemplate.en, /No text is generated/);
  assert.match(C.ui.ptUncertain.en, /small sample/i); assert.match(C.ui.ptDisplacement.en, /^Displacement/);
});
