'use strict';
/* Domain 02, Fire Origin & Cause Investigation: what is specific to this domain. The synthetic
   synthetic case is internally consistent, and the demonstrations keep every choice with the
   investigator. The shared data model is checked for every domain in content.test.js. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { src, both: bothA } = require('./helpers');
const D = require('../public/data/domains.js');
const C = require('../public/content/origin-cause.js');
const K = require('../public/cases/fc-0147.js');
const DEMOS = src('demos/origin-cause.js');
const both = (o, at) => bothA(assert, o, at);
const secs = t => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + (s || 0); };

test('the content uses synthetic case FC-0147, and each decision point names the investigator', () => {
  assert.equal(C.case, K.id);
  assert.equal(K.ref, 'FC-0147');
  for (const u of C.useCases) assert.match(u.parts.decision.en, /investigator/i, `${u.id}: the decision point names the investigator`);
  assert.ok(D.domains.find(m => m.id === 'origin-cause'));
});

test('the synthetic case is internally consistent', () => {
  const rooms = new Map(K.rooms.map(r => [r.id, r]));
  for (const d of K.detectors) {
    const r = rooms.get(d.room);
    assert.ok(r, `${d.id}: room`);
    assert.ok(d.x > r.x && d.x < r.x + r.w && d.y > r.y && d.y < r.y + r.h, `${d.id}: inside ${d.room}`);
  }
  assert.deepEqual(Object.keys(K.capture.coverage).sort(), [...rooms.keys()].sort(), 'coverage for every room');
  for (const g of K.capture.gaps) assert.ok(rooms.has(g.room), `${g.id}: room`);

  const T = K.timeline, lanes = new Set(T.lanes.map(l => l.id)), ev = new Map(T.events.map(e => [e.id, e]));
  for (const e of T.events) {
    assert.ok(lanes.has(e.lane), `${e.id}: lane`);
    assert.ok(secs(e.at) >= secs(T.from) && secs(e.at) <= secs(T.to), `${e.id}: inside the window`);
    if (e.detector) assert.equal(e.at, K.detectors.find(d => d.id === e.detector).at, `${e.id}: matches the panel time of ${e.detector}`);
  }
  assert.equal(T.events.filter(e => e.detector).length, K.detectors.length, 'every detector activation is on the timeline');
  const [raw, ref] = T.offset.match.map(id => ev.get(id));
  assert.equal(raw.clock, T.offset.clock);
  assert.equal(secs(raw.at) + T.offset.seconds, secs(ref.at), 'the suggested offset aligns the matched event');
  for (const f of T.flags) for (const id of f.events || []) assert.ok(ev.has(id), `flag ${f.type}: event ${id}`);

  const H = new Set(K.hypotheses.map(h => h.id)), E = new Set(K.evidence.map(e => e.id));
  for (const h of K.hypotheses) assert.ok(K.classes[h.cls] && h.cls !== 'undetermined', `${h.id}: class`);
  assert.ok(K.classes.undetermined, 'undetermined is always available');
  for (const [h, row] of Object.entries(K.assessments)) {
    assert.ok(H.has(h), h);
    for (const [e, v] of Object.entries(row)) { assert.ok(E.has(e), `${h}.${e}`); assert.ok(v in K.marks, `${h}.${e}: mark`); }
  }

  const M = K.model, ids = K.detectors.map(d => d.id).sort(), t0 = Math.min(...K.detectors.map(d => secs(d.at)));
  assert.deepEqual(Object.keys(M.observed).sort(), ids);
  for (const d of K.detectors) assert.equal(M.observed[d.id], secs(d.at) - t0, `${d.id}: observed time follows the panel log`);
  assert.deepEqual(Object.keys(M.runs).sort(), M.origins.flatMap(o => M.vents.map(v => `${o.id}-${v.id}`)).sort(), 'one run per origin and ventilation scenario');
  for (const [k, run] of Object.entries(M.runs)) {
    assert.deepEqual(Object.keys(run).sort(), ids, `${k}: covers every detector`);
    for (const [c, u] of Object.values(run)) assert.ok(c >= 0 && u >= 0, `${k}: times and uncertainty`);
  }
  for (const i of M.inputs) assert.ok(M.inputState[i.state], `input state ${i.state}`);
});


test('the demonstrations keep every choice with the investigator', () => {
  assert.match(DEMOS, /S\.own \? cap\.annotations/, 'suggested annotations stay hidden until the investigator has recorded their own observations');
  assert.match(C.ui.ownFirstText.en, /anchoring/i);
  assert.doesNotMatch(DEMOS, /S\.final\s*=(?!=)(?!\s*e\.target\.value)/, 'the system never selects a hypothesis');
  assert.match(C.ui.noSystemChoice.en, /does not select or rank/i);
  assert.match(C.ui.warnElimination.en, /NFPA 921/);
  assert.match(C.ui.warnElimination.en, /not enough/i);
  assert.match(DEMOS, /data-cv-gate \$\{allGaps\(\) \? '' : 'disabled'\}/, 'documentation is confirmed only after every gap has a response');
  assert.match(DEMOS, /canRecord = \(\) => S\.final && S\.why\.trim\(\)\.length >= 15/, 'a decision is recorded only with a rationale');
  assert.match(C.ui.offsetApplied.en, /original/i, 'accepting a clock offset keeps the original times');
  assert.match(C.ui.modelCaution.en, /does not establish/i);
});
