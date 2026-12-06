'use strict';
/* Domain 06, Fire Prevention & Risk Assessment: what is specific to this domain. The synthetic
   inspection programme is internally consistent (every score adds up from its drivers, every
   correction moves exactly one driver, the incident patterns hold in the data), and the
   demonstrations keep every choice with the planner and the inspector. The shared data model
   is checked for every domain in content.test.js. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { src, WORLD, both: bothA } = require('./helpers');
const D = require('../public/data/domains.js');
const C = require('../public/content/prevention-risk.js');
const K = require('../public/cases/rp-2027.js');
const DEMOS = src('demos/prevention-risk.js');
const both = (o, at) => bothA(assert, o, at);

/* dates as day and month numbers, the same calendar arithmetic the case uses */
const dayNo = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d || 1) / 864e5; };
const monthNo = s => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };
const addMonths = (s, n) => { const [y, m, d] = s.split('-').map(Number), t = (m - 1) + n; return `${y + Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };

/* an independent re-implementation of the published points table */
function contributions(b, P = K.model.points, interval = Object.fromEntries(K.occupancies.map(o => [o.id, o.interval]))) {
  const overdue = dayNo(addMonths(b.lastInsp, interval[b.occ])) < dayNo(K.asAt);
  return {
    use: P.use[b.occ] + P.night[b.night],
    height: b.storeys >= 18 ? P.height.high : b.storeys >= 8 ? P.height.mid : 0,
    age: b.built < 1990 ? P.age.pre1990 : b.built < 2005 ? P.age.from1990 : b.built < 2015 ? P.age.from2005 : 0,
    protection: P.sprinklers[b.spr] + P.detection[b.det] + P.status[b.sys],
    inspection: (overdue ? P.overdue : 0) + P.outcome[b.outcome] + Math.min(P.defectsMax, b.defects * P.defect),
    incidents: Math.min(P.incidentsMax, b.inc5 * P.incident),
    complaints: Math.min(P.complaintsMax, b.complaints * P.complaint),
    hazmat: b.hazmat ? P.hazmat : 0
  };
}
const sum = d => Object.values(d).reduce((a, v) => a + v, 0);

/* the water body of the district, sampled from its path, for a point-in-polygon test */
function waterPolygon(d) {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number), pts = [[n[0], n[1]]];
  let i = 2, cur = [n[0], n[1]];
  for (const seg of d.slice(d.indexOf(' ', 2)).trim().split(/(?=[CLZ])/)) {
    if (seg[0] === 'C') {
      const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6); i += 6;
      for (let t = 0.05; t <= 1.0001; t += 0.05) {
        const u = 1 - t;
        pts.push([u * u * u * cur[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * cur[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]);
      }
      cur = [x3, y3];
    } else if (seg[0] === 'L') { cur = [n[i], n[i + 1]]; i += 2; pts.push(cur); }
  }
  return pts;
}
const inside = ([x, y], poly) => poly.reduce((r, [xi, yi], k) => { const [xj, yj] = poly[(k + poly.length - 1) % poly.length]; return ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ? !r : r; }, false);

test('the content uses synthetic case RP-2027 and NFPA 1730, and each decision point names the planner or the inspector', () => {
  assert.equal(C.case, K.id);
  assert.equal(K.ref, 'RP-2027');
  assert.equal(C.version, 'FAIN_PREVENTION_RISK_D1');
  assert.deepEqual(C.references, ['nfpa-1730']);
  assert.ok(D.domains.find(m => m.id === 'prevention-risk'));
  assert.deepEqual(C.useCases.map(u => [u.id, u.demo]), [['predictive', 'riskmap'], ['profile', 'profile'], ['prioritise', 'inspections'], ['history', 'history']]);
  for (const u of C.useCases) assert.match(u.parts.decision.en, /\b(planner|inspector)\b/i, `${u.id}: the decision point names the planner or the inspector`);
  assert.match(C.scenario.title.en, /^RP-2027: from risk scores to an approved inspection week$/);
  const ov = C.oversight.items.map(o => o.id);
  assert.ok(ov.length >= 5 && ov.length <= 7, 'five to seven safeguards');
  for (const id of ['feedback', 'stale', 'explain', 'override', 'owners', 'monitor']) assert.ok(ov.includes(id), `safeguard ${id}`);
  for (const k of ['fairNote', 'catOverrideNote', 'patNote', 'inOpenChecks']) both(C.ui[k], `ui.${k}`);
  assert.match(C.ui.fairNote.en, /not evidence of low risk/i);
  assert.match(C.ui.catOverrideNote.en, /logged/i);
  assert.match(C.ui.patNote.en, /correlation is not cause/i);
  assert.match(C.ui.inOpenChecks.en, /do not block/i, 'the checks inform the planner and never decide');
});

test('the inspection programme is internally consistent: positions, records, scores and due dates', () => {
  const zones = new Map(WORLD.zones.map(z => [z.id, z])), water = waterPolygon(WORLD.water), ids = new Set();
  const occ = new Map(K.occupancies.map(o => [o.id, o])), V = K.values;
  const week = K.inspections.week.start, P = K.inspections.priority;
  assert.ok(K.buildings.length >= 40, 'about forty premises');
  for (const b of K.buildings) {
    assert.ok(!ids.has(b.id), `${b.id}: unique`); ids.add(b.id);
    assert.match(b.id, new RegExp(`^${b.sector}-\\d{3}$`), `${b.id}: id carries the sector`);
    const z = zones.get(b.sector);
    assert.ok(z, `${b.id}: sector`);
    assert.ok(b.x >= z.x + 14 && b.x <= z.x + z.w - 14 && b.y >= z.y + 14 && b.y <= z.y + z.h - 14, `${b.id}: inside Sector ${b.sector}`);
    assert.ok(!(b.x < z.x + 100 && b.y < z.y + 34), `${b.id}: clear of the sector label`);
    assert.ok(!inside([b.x, b.y], water), `${b.id}: not in the water`);
    assert.ok(occ.has(b.occ), `${b.id}: occupancy`);
    for (const [f, set] of [['spr', V.spr], ['det', V.det], ['sys', V.sys], ['outcome', V.outcome], ['night', V.night]]) assert.ok(b[f] in set, `${b.id}: ${f}`);
    assert.match(b.lastInsp, /^\d{4}-\d{2}-\d{2}$/); for (const f of ['register', 'systems', 'licence']) assert.match(b[f], /^\d{4}-\d{2}$/, `${b.id}: ${f}`);
    assert.ok(dayNo(b.lastInsp) <= dayNo(K.asAt), `${b.id}: last inspection before the as-at date`);

    /* every score is the baseline plus driver contributions that add up exactly */
    assert.deepEqual(b.drivers, contributions(b), `${b.id}: drivers follow the points table`);
    assert.equal(b.score, K.model.base + sum(b.drivers), `${b.id}: score = baseline + drivers`);
    assert.ok(b.score >= 0 && b.score <= 100, `${b.id}: score within 0 to 100`);

    /* records carry their age, and data confidence follows the number out of date */
    assert.deepEqual(b.records.map(r => r.id), K.recordTypes.map(r => r.id), `${b.id}: one entry per record type`);
    for (const r of b.records) assert.equal(r.months, monthNo(K.asAt) - monthNo(r.date), `${b.id}.${r.id}: age in months`);
    assert.equal(b.stale, b.records.filter(r => r.stale).length);
    assert.equal(b.confidence, b.stale >= K.confidenceRule.low ? 'low' : b.stale >= K.confidenceRule.medium ? 'medium' : 'high', `${b.id}: data confidence`);

    /* statutory due date, status at the start of the week, and the priority used for the suggestion */
    assert.equal(b.due, addMonths(b.lastInsp, occ.get(b.occ).interval), `${b.id}: due date`);
    assert.equal(b.dueDays, dayNo(b.due) - dayNo(week));
    assert.equal(b.dueStatus, b.dueDays < 0 ? 'overdue' : b.dueDays <= P.soonDays ? 'soon' : 'later', `${b.id}: due status`);
    assert.equal(b.priority, b.score + (b.dueStatus === 'overdue' ? P.overdue : b.dueStatus === 'soon' ? P.soon : 0), `${b.id}: priority`);
  }
  const bands = K.model.bands.map(b => b.id);
  assert.deepEqual(K.model.calibration.rows.map(r => r.band).sort(), [...bands].sort(), 'calibration covers every band');
  for (const id of bands) assert.ok(K.buildings.some(b => K.model.bands.reduce((r, x) => (b.score >= x.min ? x : r)).id === id), `some premises in the ${id} band`);
  assert.ok(K.buildings.filter(b => b.confidence === 'low').some(b => b.score < 50), 'some under-recorded premises score below 50 (the fairness story)');
});

test('profiles, the weekly programme and the incident history are consistent with the scenario', () => {
  /* each correction moves exactly one driver by its stated amount, and corrections add up */
  for (const id of K.profileIds) {
    const b = K.buildings.find(x => x.id === id), p = K.profiles[id], base = contributions(b);
    assert.ok(p.history.length >= 2, `${id}: inspection history`);
    assert.equal(new Set(p.checks.map(c => c.record)).size, p.checks.length, `${id}: one check per record`);
    for (const c of p.checks) {
      assert.ok(K.recordTypes.some(r => r.id === c.record), `${id}.${c.id}: record type`);
      for (const k of ['field', 'recorded', 'why', 'corrected']) both(c[k], `${id}.${c.id}.${k}`);
      const after = contributions({ ...b, ...c.change });
      const moved = Object.keys(base).filter(k => after[k] !== base[k]);
      if (c.effect) assert.deepEqual([moved, after[c.effect.driver] - base[c.effect.driver]], [[c.effect.driver], c.effect.delta], `${id}.${c.id}: one driver, stated delta`);
      else assert.deepEqual(moved, [], `${id}.${c.id}: no effect`);
    }
    const all = contributions(Object.assign({ ...b }, ...p.checks.map(c => c.change)));
    assert.equal(sum(all) - sum(base), p.checks.reduce((a, c) => a + (c.effect ? c.effect.delta : 0), 0), `${id}: corrections add up`);
  }
  const g = K.buildings.find(x => x.id === 'G-505'), gq = K.profiles['G-505'].checks.find(c => c.record === 'incidents');
  assert.deepEqual([g.score, g.stale, g.score + gq.effect.delta], [44, 4, 52], 'scenario: G-505 scores 44 with four records out of date, 52 after the incident correction');

  /* the suggested week at the default capacity, as the scenario describes it */
  const I = K.inspections, S = I.capacity;
  assert.ok(I.capacities.includes(S));
  for (const r of [...I.addReasons, ...I.removeReasons]) both(r.name, `reason ${r.id}`);
  const ranked = [...K.buildings].sort((a, b) => b.priority - a.priority || a.dueDays - b.dueDays), week = ranked.slice(0, S);
  assert.equal(week[0].id, 'D-207');
  assert.ok(week.some(b => b.id === 'D-201') && !week.some(b => b.id === 'G-509'), 'scenario: D-201 is suggested and G-509 is not');
  assert.equal(K.buildings.filter(b => b.dueStatus === 'overdue' && !week.includes(b)).length, 9, 'scenario: nine overdue inspections left for later weeks');
  const gaps = WORLD.zones.map(z => z.id).filter(z => !week.some(b => b.sector === z) && K.buildings.some(b => b.sector === z && b.confidence === 'low' && b.score >= 30)).sort();
  assert.deepEqual(gaps, ['E', 'G', 'H'], 'scenario: no visit in Sectors E, G and H');

  /* three years of incidents and the flagged patterns hold in the data */
  const H = K.history, causes = new Set(H.causes.map(c => c.id)), settings = new Set(H.settings.map(s => s.id)), hours = new Set(H.hours.map(h => h.id));
  assert.equal(H.months.length, 36); assert.equal(H.monthNames.length, 12); assert.equal(H.periods.length, 3);
  for (const r of H.incidents) assert.ok(H.months[r.m] && causes.has(r.c) && WORLD.zones.some(z => z.id === r.s) && settings.has(r.o) && hours.has(r.h), 'incident fields');
  for (const t of H.themes) assert.ok(causes.has(t.cause), `theme ${t.id}`);
  const X = H.incidents, mo = r => H.months[r.m].mo, pid = r => H.months[r.m].p;
  const el = X.filter(r => r.c === 'electrical'), summer = el.filter(r => [5, 6, 7].includes(mo(r))).length / 9, other = el.filter(r => ![5, 6, 7].includes(mo(r))).length / 27;
  const P = Object.fromEntries(H.patterns.map(p => [p.id, p.values]));
  assert.deepEqual([+summer.toFixed(1), +other.toFixed(1)], [P.summer.summer, P.summer.other], 'summer pattern text matches the data');
  assert.ok(summer > 1.5 * other, 'summer electrical peak');
  const ck = X.filter(r => r.c === 'cooking'), tw = ck.filter(r => r.o === 'tower'), ot = ck.filter(r => r.o !== 'tower');
  const tShare = Math.round(tw.filter(r => r.h === 'evening').length / tw.length * 100), oShare = Math.round(ot.filter(r => r.h === 'evening').length / ot.length * 100);
  assert.deepEqual([tShare, oShare], [P.kitchens.tower, P.kitchens.other], 'kitchen pattern text matches the data');
  assert.ok(tShare >= 55 && tShare > oShare + 10, 'tower cooking fires concentrate in the evening');
  const dl = X.filter(r => r.c === 'deliberate'), dlD = dl.filter(r => r.s === 'D'), byP = H.periods.map(p => dlD.filter(r => pid(r) === p.id).length);
  assert.deepEqual([Math.round(dlD.length / dl.length * 100), byP[0], byP[2]], [P.cluster.share, P.cluster.first, P.cluster.last], 'cluster pattern text matches the data');
  assert.ok(P.cluster.share >= 40 && byP[2] > byP[0], 'deliberate fires cluster in Sector D and rise');
});

test('the demonstrations keep every choice with the planner and the inspector', () => {
  /* the regions of the source that run only in response to the user's own events */
  const handlers = [];
  for (const m of DEMOS.matchAll(/ctx\.on\(/g)) {
    let i = m.index + 'ctx.on('.length, depth = 1;
    while (depth && i < DEMOS.length) { const ch = DEMOS[i++]; if (ch === '(') depth += 1; else if (ch === ')') depth -= 1; }
    handlers.push([m.index, i]);
  }
  assert.ok(handlers.length >= 20, 'event handlers found');
  const inHandler = at => handlers.some(([a, b]) => at > a && at < b);
  const DECISIONS = [
    /\.record\(\)/g, /s\.cat\s*=(?!=)/g, /s\.catBand\s*=(?!=)/g, /s\.pick\s*=(?!=)/g, /S\.cap\s*=(?!=)/g, /S\.why\s*=(?!=)/g,
    /s\.q\[[^\]]+\]\s*=(?!=)/g, /S\.ch\[[^\]]+\]\s*=(?!=)/g, /c\.reason\s*=(?!=)/g, /S\.themes\[[^\]]+\]\s*=(?!=)/g, /delete S\.(ch|themes)\[/g,
    /S\.(bands|always)\.(add|delete)\(/g, /\.log\.push\(/g
  ];
  /* the handler that holds a position, as source text */
  const handlerAt = at => { const h = handlers.find(([a, b]) => at > a && at < b); return h ? DEMOS.slice(h[0], h[1]) : ''; };
  for (const re of DECISIONS) {
    const hits = [...DEMOS.matchAll(re)];
    assert.ok(hits.length, `${re}: used`);
    for (const h of hits) {
      assert.ok(inHandler(h.index), `${re} at ${h.index}: decisions are set only in response to the user's own action`);
      assert.match(handlerAt(h.index), /if \(R\.locked\(\)\) return;/, `${re} at ${h.index}: refused once the decision is recorded`);
    }
  }
  /* the record step runs only from the person's click */
  for (const h of DEMOS.matchAll(/\.record\(\)/g)) assert.match(handlerAt(h.index), /^ctx\.on\('click',/, 'record() only in a click handler');
  assert.doesNotMatch(DEMOS, /\.reopen\(/, 'reopening happens only in the kit, through its own panel');
  assert.doesNotMatch(DEMOS, /S\.rec\b|S\.approved\b|\.signed\b/, 'no recorded state that silently clears');
  /* nothing is decided at the start */
  assert.match(DEMOS, /bands: new Set\(\), always: new Set\(\), why: '' \}/, 'no programme focus at the start');
  assert.match(DEMOS, /\{ q: \{\}, pick: null, why: '', cat: null, catBand: null, log: \[\] \}/, 'no responses, category or sign-off at the start');
  assert.match(DEMOS, /S = \{ cap: I\.capacity, ch: \{\} \}/, 'no changes or approval at the start');
  assert.match(DEMOS, /themes: \{\} \}/, 'no campaign themes at the start');
  /* a written reason before a focus or an override is recorded, a reason for every change, approval only when ready */
  assert.match(DEMOS, /const MIN_WHY = 15;/);
  assert.match(DEMOS, /canRecord = \(\) => S\.bands\.size \+ S\.always\.size > 0 && S\.why\.trim\(\)\.length >= MIN_WHY/);
  assert.match(DEMOS, /canCat = s => s\.pick && \(s\.pick === bandOf\(scoreNow\(s\)\)\.id \|\| s\.why\.trim\(\)\.length >= MIN_WHY\)/, 'a different category needs a reason');
  assert.match(DEMOS, /return n > 0 && n <= S\.cap && !unreasoned\(\);/, 'the week fits capacity and every change has a reason');
  for (const g of ['if (!canRecord()) return;', 'if (!canCat(s)) return;', 'if (!ready(s)) return;']) assert.ok(DEMOS.includes(g), g);
  assert.ok(DEMOS.split('if (!ready()) return;').length - 1 >= 2, 'approval and the campaign plan are guarded');
  /* analytic output is labelled as an indication, choices as decisions */
  assert.equal(DEMOS.split("['synthetic', 'indication']").length - 1, 4, 'every demonstration is marked synthetic and indicative');
  for (const k of ['fcTitle', 'catTitle', 'pfLog', 'campTitle']) assert.match(DEMOS, new RegExp(`box\\(U\\('${k}'\\), \\['decision'\\]`), `${k}: decision box`);
  for (const k of ['pv-sign', 'pv-approve', 'pv-camp']) assert.match(DEMOS, new RegExp(`gate\\(\\{ key: '${k}'`), `${k}: gate`);
  /* no network and no persistence */
  for (const f of ['demos/prevention-risk.js', 'content/prevention-risk.js', 'cases/rp-2027.js']) {
    assert.doesNotMatch(src(f), /\b(fetch|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB)\b/, `${f}: no network or persistence`);
  }
});

test('recorded decisions lock; only a supervising role reopens them, with a reason; every version is kept', () => {
  const blocks = Object.fromEntries(DEMOS.split(/\n\s*const (?=(?:riskmap|profile|inspections|history) = K\.demo)/).slice(1).map(b => [b.slice(0, b.indexOf(' ')), b]));
  const CONTROLS = {
    riskmap: ['pv-band', 'pv-always', 'pv-why', 'pv-rec'],
    profile: ['pv-q', 'pv-cat', 'pv-catwhy', 'pv-catrec', 'pv-sign'],
    inspections: ['pv-cap', 'pv-rm', 'pv-add', 'pv-reason', 'pv-undo', 'pv-approve'],
    history: ['pv-theme', 'pv-area', 'pv-camp']
  };
  for (const [name, controls] of Object.entries(CONTROLS)) {
    const b = blocks[name];
    assert.ok(b, `${name}: found`);
    /* each demonstration with a record step uses the kit's decision record */
    assert.match(b, new RegExp(`const R = lock\\(el, ctx, '${name}', \\{`), `${name}: uses the decision record`);
    const sel = b.match(/controls: '([^']+)'/)[1];
    for (const c of controls) assert.ok(sel.includes(`[data-${c}]`), `${name}: ${c} locks once recorded`);
    assert.match(b, /role: \(\) => U\('lkBy(Planner|Inspector)'\)/, `${name}: the recording role comes from the content`);
    assert.match(b, /\$\{R\.html\(\)\}/, `${name}: shows the record banner and the change record`);
    assert.match(b, /R\.apply\(\);/, `${name}: locks the controls after every render`);
    assert.equal((b.match(/R\.record\(\)/g) || []).length, 1, `${name}: one record step`);
  }
  /* view controls stay usable while locked: indications remain visible and explorable */
  for (const v of ['pv-occ', 'pv-thr', 'pv-b', 'pv-pf', 'pv-mode', 'pv-per', 'pv-cell', 'pv-pat']) assert.ok(!Object.values(blocks).some(b => (b.match(/controls: '([^']+)'/) || [])[1].includes(`[data-${v}]`)), `${v} is a view control, never locked`);
  /* the inspection week: approval locks it (the review finding) */
  assert.match(blocks.inspections, /done: R\.locked\(\)/);
  /* a profile keeps one record per building */
  assert.match(blocks.profile, /scope: \(\) => S\.id/);

  /* reopening roles and reasons are scripted in the content, in both languages */
  const RO = C.reopen;
  assert.ok(RO && RO.roles.length >= 2 && RO.reasons.length >= 3 && RO.reasons.length <= 6, 'a short list of roles and reasons');
  assert.equal(new Set(RO.roles.map(r => r.id)).size, RO.roles.length); assert.equal(new Set(RO.reasons.map(r => r.id)).size, RO.reasons.length);
  for (const r of RO.roles) { both(r.name, `role ${r.id}`); for (const d of r.demos) assert.ok(C.useCases.some(u => u.demo === d), `role ${r.id}: demonstration ${d}`); }
  for (const r of RO.reasons) both(r.name, `reason ${r.id}`);
  for (const d of Object.keys(CONTROLS)) assert.ok(RO.roles.filter(r => r.demos.includes(d)).length >= 2, `${d}: a choice of supervising roles`);
  assert.deepEqual(RO.roles.map(r => r.name.en), ['Head of fire prevention', 'Senior inspector', 'Prevention planning manager']);
  assert.match(C.oversight.items.find(x => x.id === 'override').safeguard.en, /locked: only a supervising role can reopen it/);
});

test('the decision record reads the same in domains 05 and 06', () => {
  const F = require('../public/content/insurance-fraud.js');
  const shared = Object.keys(C.ui).filter(k => /^lk[A-Z]/.test(k) && !/^lk(By[A-Z]\w*|InWeek|NotInWeek|NotChosen|NotConsidered|CatReason)$/.test(k));
  for (const k of ['lkLabel', 'lkBanner', 'lkReopen', 'lkReopenTitle', 'lkSupervisory', 'lkRoleL', 'lkReasonL', 'lkNoteL', 'lkChoose', 'lkConfirm', 'lkCancel', 'lkNeed',
    'lkHistory', 'lkEmpty', 'lkRecorded', 'lkReopened', 'lkSame', 'lkChange', 'lkNone', 'lkLockedTip', 'lkSessionNote']) assert.ok(shared.includes(k), `${k} defined`);
  for (const k of shared) assert.deepEqual(F.ui[k], C.ui[k], `${k}: same words in both domains`);
  /* the same placement: the record sits last in the side column, after the decision or the gate */
  for (const id of ['insurance-fraud', 'prevention-risk']) {
    const s = src(`demos/${id}.js`);
    assert.equal((s.match(/R\.html\(\)\}?\n\s*(<\/aside>|;)|\+ R\.html\(\);/g) || []).length, 4, `${id}: the record closes the side column in every demonstration`);
  }
});
