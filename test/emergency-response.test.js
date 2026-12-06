'use strict';
/* Domain 01, Firefighting & Emergency Response: the synthetic incident FI-2291 is internally
   consistent, sits in the training district, and the demonstrations keep every command decision
   with a person (no automatic withdrawal, zone or move-up). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { CONTENT, CASES, WORLD, demos, both } = require('./helpers');

const C = CONTENT['emergency-response'];
const K = CASES['fi-2291'];
const inside = (p, b) => p.x >= 0 && p.y >= 0 && p.x <= b.w && p.y <= b.h;

test('emergency-response: the case FI-2291 sits in the training district and names the domain', () => {
  assert.ok(C && K, 'content and case are present');
  assert.equal(C.case, 'fi-2291'); assert.equal(K.ref, 'FI-2291'); assert.deepEqual(K.domains, ['emergency-response']);
  const z = WORLD.zones.find(q => q.id === K.location.sector);
  assert.ok(z && z.type === 'industrial', 'the warehouse is in an industrial sector');
  assert.ok(K.location.x >= z.x && K.location.x <= z.x + z.w && K.location.y >= z.y && K.location.y <= z.y + z.h, 'location inside its sector');
  assert.ok(C.references.includes('nfpa-1710'));
});

test('emergency-response: the site plan, fire spread, units and indications are consistent', () => {
  const s = K.site, box = s.box;
  for (const b of s.buildings) { assert.ok(inside(b, box) && b.x + b.w <= box.w && b.y + b.h <= box.h, b.id); both(assert, b.name, b.id); }
  for (const p of [...s.hydrants, ...s.hazards, ...s.sides, s.gate]) assert.ok(inside(p, box), `${p.id || 'gate'} inside the site plan`);
  for (const h of s.hazards) { both(assert, h.name, h.id); both(assert, h.short, h.id); both(assert, h.detail, h.id); }
  const fire = s.buildings.find(b => b.role === 'fire');
  K.fire.forEach((f, i) => {
    if (i) assert.ok(f.t > K.fire[i - 1].t && f.w >= K.fire[i - 1].w, 'fire keyframes in time order and not shrinking');
    assert.ok(f.x >= fire.x - 1 && f.x + f.w <= fire.x + fire.w + 1 && f.y >= fire.y - 1 && f.y + f.h <= fire.y + fire.h + 1, `fire at +${f.t} min stays in ${fire.id}`);
  });
  const ids = new Set(WORLD.stations.map(x => x.id));
  K.units.forEach((u, i) => { assert.ok(ids.has(u.station), `${u.id}: station`); assert.ok(K.unitTypes[u.type], `${u.id}: type`); assert.ok(inside(u, box)); if (i) assert.ok(u.at >= K.units[i - 1].at, 'arrival order'); });
  K.indications.forEach((x, i) => {
    both(assert, x.title, x.id); both(assert, x.text, x.id); both(assert, x.basis, x.id);
    if (i) assert.ok(x.at >= K.indications[i - 1].at, 'indications in time order');
    for (const o of x.options || []) both(assert, o.text, `${x.id}.${o.id}`);
    if (x.zone) assert.ok(K.zones.includes(x.zone), 'a suggested zone is one the commander can choose');
  });
  for (const m of K.modes) both(assert, m.name, m.id);
});

test('emergency-response: coverage, performance and telemetry data line up', () => {
  const cv = K.coverage, st = Object.fromEntries(WORLD.stations.map(s => [s.id, s.appliances]));
  for (const [id, n] of Object.entries({ ...cv.committed })) assert.ok(n + (cv.offline[id] || 0) <= st[id], `${id}: no more appliances committed than it has`);
  const committedUnits = K.units.filter(u => u.type !== 'command').reduce((a, u) => ({ ...a, [u.station]: (a[u.station] || 0) + 1 }), {});
  assert.deepEqual(committedUnits, cv.committed, 'committed appliances match the units at the incident');
  for (const m of cv.moves) {
    both(assert, m.name, m.id); both(assert, m.text, m.id);
    for (const id of Object.keys(m.change)) assert.ok(st[id] != null || cv.standby.some(p => p.id === id), `${m.id}: ${id} is a station or standby point`);
  }
  for (const w of Object.keys(WORLD.zoneTypes)) assert.ok(cv.weights[w] > 0, `weight for ${w}`);

  const pf = K.performance;
  assert.equal(pf.months.length, 12);
  for (const [id, s] of Object.entries(pf.stations)) for (const k of ['calls', 'handling', 'turnout', 'travel']) assert.equal(s[k].length, 12, `${id}.${k}`);
  const s4 = pf.stations.S4.handling.map((h, i) => h + pf.stations.S4.turnout[i] + pf.stations.S4.travel[i]);
  assert.ok(s4.every(t => t > pf.targetMin), 'the Station 4 flag matches its data: over target every month');
  const s2 = pf.stations.S2.turnout; assert.ok(s2[11] - s2[8] >= 0.5, 'the Station 2 turnout flag matches its data');
  for (const o of pf.outliers) { assert.ok(pf.stations[o.station], o.id); assert.ok(o.month >= 0 && o.month < 12, o.id); assert.ok(o.total > pf.targetMin, o.id); }

  const tl = K.telemetry;
  for (const [k, s] of Object.entries(tl.series)) {
    s.points.forEach((p, i) => { assert.ok(p[0] >= 0 && p[0] <= tl.until, `${k}: time in range`); if (i) assert.ok(p[0] > s.points[i - 1][0], `${k}: time order`); });
    assert.ok(s.threshold > 0 && s.threshold < s.max, `${k}: threshold within the scale`);
  }
  for (const a of tl.alerts) {
    assert.ok(tl.series[a.series], `${a.id}: series`); assert.ok(a.options.length >= 2, `${a.id}: the commander has a choice`);
    const s = tl.series[a.series];
    if (!s.gap || a.at < s.gap[0] || a.at > s.gap[1]) {
      const v = (() => { const p = s.points; for (let i = 1; i < p.length; i++) if (a.at <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (a.at - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; })();
      assert.ok(v >= s.threshold, `${a.id}: raised only once the reading crosses its alert level`);
    } else assert.ok(a.at >= s.gap[0], `${a.id}: the dropout alert falls in the gap`);
  }
});

test('emergency-response: the demonstrations leave every command decision to a person', () => {
  const { source, exported } = demos('emergency-response');
  assert.deepEqual(exported.sort(), ['command', 'coverage', 'performance', 'telemetry']);
  /* decisions change only inside click handlers */
  for (const re of [/S\.zone\s*=(?!=)/g, /S\.mode\s*=(?!=)/g, /S\.opt\s*=(?!=)/g, /S\.withdrawAt\s*=(?!=)/g, /S\.done\s*=\s*true/g]) {
    const lines = source.split('\n').filter(l => re.test(l) && (re.lastIndex = 0, true));
    assert.ok(lines.length >= 1, `${re} is used`);
    for (const l of lines) if (!/const S = /.test(l)) assert.match(l, /ctx\.on\('click'|if \(id === 'roof'\)/, `set only in response to a click: ${l.trim()}`);
  }
  /* withdrawal follows the commander's answer, never a threshold */
  assert.match(source, /if \(id === 'roof'\) S\.withdrawAt = o === 'withdraw' \? S\.t : null/);
  assert.doesNotMatch(source, /withdrawAt\s*=\s*[^;]*threshold/);
  /* outputs are labelled, decisions are labelled */
  assert.ok((source.match(/'indication'/g) || []).length >= 6, 'indications are labelled');
  assert.ok((source.match(/\['decision'\]|'decision'\]/g) || []).length >= 3, 'decision areas are labelled');
  assert.match(source, /gate\(\{ key: 'er-cv-confirm'/, 'the move-up needs the dispatcher to confirm');
  assert.match(source, /ready: !!S\.opt/, 'the gate opens only once an option, including no move-up, is chosen');
});
