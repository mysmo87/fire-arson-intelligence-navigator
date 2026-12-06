'use strict';
/* Domain 01, Firefighting & Emergency Response: the synthetic incident FI-2291 is internally
   consistent, sits in the synthetic district, and the demonstrations keep every command decision
   with a person (no automatic withdrawal, zone, move-up, crew commitment, robot dispatch or
   imagery handover). The reconnaissance flight agrees with the incident's own timeline, site plan,
   fire spread and sensor readings. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { CONTENT, CASES, WORLD, demos, both } = require('./helpers');

const C = CONTENT['emergency-response'];
const K = CASES['fi-2291'];
const inside = (p, b) => p.x >= 0 && p.y >= 0 && p.x <= b.w && p.y <= b.h;
const within = (p, r, m = 0) => p.x >= r.x - m && p.x <= r.x + r.w + m && p.y >= r.y - m && p.y <= r.y + r.h + m;
const lerp = (a, b, f) => a + (b - a) * f;
/* a series of [t, v] points at time t, and the drone's track [t, x, y, alt] at time t */
const seriesAt = (p, t) => { if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };
const trackAt = (p, t) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const f = (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return { x: lerp(p[i - 1][1], p[i][1], f), y: lerp(p[i - 1][2], p[i][2], f), alt: lerp(p[i - 1][3], p[i][3], f) }; } const z = p[p.length - 1]; return { x: z[1], y: z[2], alt: z[3] }; };
const fireAt = (F, t) => { for (let i = 1; i < F.length; i++) if (t <= F[i].t) { const a = F[i - 1], b = F[i], f = (t - a.t) / (b.t - a.t); return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) }; } return F[F.length - 1]; };
const distTo = (p, r) => Math.hypot(Math.max(r.x - p.x, 0, p.x - (r.x + r.w)), Math.max(r.y - p.y, 0, p.y - (r.y + r.h)));
/* minutes after first arrival as the incident clock, to the second */
const clockOf = (arrival, t) => { const [h, m] = arrival.split(':').map(Number), s = Math.round((h * 60 + m + t) * 60) % 86400; return [s / 3600, (s % 3600) / 60, s % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':'); };

test('emergency-response: the case FI-2291 sits in the synthetic district and names the domain', () => {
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

test('emergency-response: the reconnaissance flight agrees with the incident timeline and the site', () => {
  const rc = K.recon, fl = rc.flight, s = K.site, lot = s.lot, tl = K.telemetry;
  assert.ok(rc, 'the case holds the reconnaissance data');
  assert.ok(within(lot, { x: 0, y: 0, w: s.box.w, h: s.box.h }) && lot.x + lot.w <= s.box.w && lot.y + lot.h <= s.box.h, 'the lot sits on the site plan');
  for (const b of s.buildings) assert.ok(b.x >= lot.x && b.y >= lot.y && b.x + b.w <= lot.x + lot.w && b.y + b.h <= lot.y + lot.h, `${b.id} inside the lot`);

  /* the team arrives with a unit that is on the incident, before anything is flown or logged */
  const team = K.units.find(u => u.id === rc.team);
  assert.ok(team, 'the drone and robot team travels with a unit in attendance');
  assert.ok(rc.window[0] >= team.at && rc.window[1] <= tl.until && rc.window[0] < rc.window[1], 'the showcase window sits inside the incident, after the team arrives');
  assert.ok(fl.start > team.at && fl.end > fl.start && fl.end <= rc.window[1], 'the flight starts after the team arrives and ends inside the window');
  assert.match(fl.id, /^FL-2291-\d{2}$/, 'the flight log is numbered under the incident');
  assert.ok(fl.battery[0] > fl.battery[1] && fl.battery[1] > 0 && fl.files > 0);

  /* the track: in time order, on the site plan, on the ground at take-off and landing, launched beside the team's unit */
  const tr = rc.track;
  tr.forEach((p, i) => { assert.ok(inside({ x: p[1], y: p[2] }, s.box), `track point at +${p[0]} on the site plan`); assert.ok(p[3] >= 0 && p[3] <= 120, 'altitude within a plausible ceiling'); if (i) assert.ok(p[0] > tr[i - 1][0], 'track in time order'); });
  assert.equal(tr[0][0], fl.start); assert.equal(tr[tr.length - 1][0], fl.end);
  assert.equal(tr[0][3], 0, 'on the ground at take-off'); assert.equal(tr[tr.length - 1][3], 0, 'on the ground at landing');
  assert.ok(Math.hypot(tr[0][1] - team.x, tr[0][2] - team.y) <= 40, 'take-off beside the team unit');

  /* sectors partition the lot without overlapping; the roof is a sector where no crews are committed */
  let area = 0;
  rc.sectors.forEach((a, i) => {
    both(assert, a.name, `sector ${a.id}`); area += a.w * a.h;
    assert.ok(a.x >= lot.x && a.y >= lot.y && a.x + a.w <= lot.x + lot.w && a.y + a.h <= lot.y + lot.h, `sector ${a.id} inside the lot`);
    for (const b of rc.sectors.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `sectors ${a.id} and ${b.id} do not overlap`);
  });
  assert.equal(area, lot.w * lot.h, 'the sectors cover the whole lot');
  const fireB = s.buildings.find(b => b.role === 'fire'), roofS = rc.sectors.find(a => a.crews === false);
  assert.ok(roofS && roofS.x === fireB.x && roofS.y === fireB.y && roofS.w === fireB.w && roofS.h === fireB.h, 'the no-crew sector is the roof of the burning building');
  assert.ok(rc.sectors.filter(a => a.crews !== false).length >= 2, 'the commander has sectors to choose between');

  /* every indication: in time order, while airborne, in view of the drone, in its sector, consistent with the fire, sensors and records */
  const sec = id => rc.sectors.find(a => a.id === id);
  rc.hotspots.forEach((h, i) => {
    for (const k of ['title', 'text', 'basis', 'verify']) both(assert, h[k], `${h.id}.${k}`);
    assert.ok(['high', 'moderate', 'low'].includes(h.conf), `${h.id}: confidence wording`);
    if (i) assert.ok(h.at > rc.hotspots[i - 1].at, 'indications in time order');
    assert.ok(h.at > fl.start && h.at < fl.end, `${h.id}: indicated while the drone is airborne`);
    const d = trackAt(tr, h.at);
    assert.ok(d.alt > 0 && Math.hypot(d.x - h.x, d.y - h.y) <= fl.camRange, `${h.id}: in view of the drone at +${h.at}`);
    assert.ok(sec(h.sector) && within(h, sec(h.sector)), `${h.id}: lies in sector ${h.sector}`);
    assert.ok(h.reading > 0 && h.reading < 600, `${h.id}: apparent temperature within the camera's scale`);
    if (h.kind === 'fire') assert.ok(distTo(h, fireAt(K.fire, h.at)) <= 10, `${h.id}: a fire hotspot lies on the fire extent at +${h.at}`);
    if (h.kind === 'uncertain') { assert.equal(h.conf, 'low', `${h.id}: an uncertain hotspot carries low confidence`); assert.ok(distTo(h, fireAt(K.fire, h.at)) > 30, `${h.id}: away from the fire`); }
    if (h.compare) {
      const v = seriesAt(tl.series[h.compare].points, h.at);
      assert.ok(Math.abs(h.reading - v) <= 0.1 * v, `${h.id}: within 10% of the ${h.compare} sensor at the same moment (${h.reading} against ${v})`);
    }
    if (h.hazard) { const z = s.hazards.find(x => x.id === h.hazard); assert.ok(z && Math.hypot(z.x - h.x, z.y - h.y) <= 5, `${h.id}: at the recorded hazard ${h.hazard}`); }
  });
  const w15 = rc.hotspots.find(h => h.kind === 'exposure'), radiant = tl.alerts.find(a => a.series === 'radiant');
  assert.ok(w15 && w15.at < radiant.at && seriesAt(tl.series.radiant.points, w15.at) < tl.series.radiant.threshold, 'the exposure is indicated from the air before the radiant heat sensor alerts');
  assert.ok(within(w15, s.buildings.find(b => b.id === 'w15'), 2), 'the exposure hotspot is on Warehouse 15');

  /* the possible structural concern compares two passes and follows the roof sensor crossing its alert level */
  const c = rc.concern;
  for (const k of ['title', 'text', 'basis', 'verify']) both(assert, c[k], `concern.${k}`);
  assert.ok(c.passes.every(p => tr.some(z => z[0] === p)) && c.passes[0] < c.passes[1] && c.at === c.passes[1], 'the concern compares two track passes and appears on the second');
  const roofCross = tl.series.roof.points.find(p => p[1] >= tl.series.roof.threshold)[0];
  assert.ok(c.at > roofCross, 'the structural concern follows the roof temperature crossing its alert level');
  assert.ok(within(c.area, sec(c.sector)) && within({ x: c.area.x + c.area.w, y: c.area.y + c.area.h }, sec(c.sector)), 'the concern area lies in its sector');
  assert.ok(sec(c.affects) && sec(c.affects).crews !== false, 'the concern names a crew sector within reach');

  /* the robot: from beside the team unit to a stand-off point by its target, outside every building and inside the lot */
  const r = rc.robot, rt = r.route, target = s.hazards.find(x => x.id === r.target);
  assert.ok(target, 'the robot is sent to a recorded hazard');
  assert.ok(Math.hypot(rt[0][0] - team.x, rt[0][1] - team.y) <= 40, 'the robot starts beside the team unit');
  const end = rt[rt.length - 1], standoff = Math.hypot(end[0] - target.x, end[1] - target.y);
  assert.ok(standoff >= 5 && standoff <= 20, 'the robot stops at a stand-off point by the hazard');
  for (let i = 1; i < rt.length; i++) for (let f = 0; f <= 1; f += 0.05) {
    const p = { x: lerp(rt[i - 1][0], rt[i][0], f), y: lerp(rt[i - 1][1], rt[i][1], f) };
    assert.ok(within(p, lot), 'the robot route stays inside the lot');
    for (const b of s.buildings) assert.ok(!within(p, b), `the robot route stays outside ${b.id}`);
  }
  assert.ok(r.speed > 0 && r.speed <= 100, 'the robot moves at walking pace');
  assert.ok(Math.abs(r.readings.count - r.readings.recorded) <= 0.1 * r.readings.recorded, 'the cylinder count agrees with the inspection record to within 10%');
  assert.match(target.detail.en, new RegExp(`About ${r.readings.recorded} cylinders`), 'the recorded count is the one on the inspection record');
  assert.ok(r.readings.rear > r.readings.front, 'the rear row, nearest the fire, reads warmer');
  for (const k of ['title', 'text', 'basis']) both(assert, r.indication[k], `robot indication.${k}`);

  /* the flight log: on the incident clock, in time order, agreeing with the track, take-off, landing and seal */
  const log = rc.log;
  log.forEach((e, i) => {
    both(assert, e.text, `log +${e.t}`);
    assert.equal(e.at, clockOf(K.clock.arrival, e.t), `log entry at +${e.t} is ${clockOf(K.clock.arrival, e.t)} on the incident clock`);
    if (i) assert.ok(e.t > log[i - 1].t, 'flight log in time order');
    if (e.alt != null) { assert.equal(Math.round(trackAt(tr, e.t).alt), e.alt, `log altitude at +${e.t} matches the track`); assert.ok(e.text.en.includes(`${e.alt} m`) && e.text.ar.includes(`${e.alt} م`)); }
    if (e.battery != null) { assert.equal(e.battery, fl.battery[1], 'the landing battery matches the flight'); assert.ok(e.text.en.includes(`${e.battery}%`) && e.text.ar.includes(`${e.battery}%`)); }
  });
  assert.ok(log[0].t >= team.at, 'the log opens after the team arrives');
  assert.ok(log[0].text.en.includes(`${s.wind.kmh} km/h`), 'the pre-flight wind is the wind on the site plan');
  assert.equal(log.find(e => e.kind === 'takeoff').t, fl.start, 'take-off is logged at the flight start');
  assert.equal(log.find(e => e.kind === 'landing').t, fl.end, 'landing is logged at the flight end');
  const seal = log.find(e => e.kind === 'seal');
  assert.ok(seal && seal.t > fl.end && seal.t <= rc.window[1], 'the files and log are sealed after landing, inside the window');
  assert.match(seal.text.en, /no file edited/, 'the seal records that no file was edited');
});

test('emergency-response: the demonstrations leave every command decision to a person', () => {
  const { source, exported } = demos('emergency-response');
  assert.deepEqual(exported.sort(), ['command', 'coverage', 'performance', 'recon', 'telemetry']);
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

  /* reconnaissance: crew commitment, robot dispatch and the imagery handover change only on the commander's click */
  for (const re of [/S\.sector\s*=(?!=)/g, /S\.robot\s*=(?!=)/g, /S\.handed\s*=(?!=)/g]) {
    const lines = source.split('\n').filter(l => re.test(l) && (re.lastIndex = 0, true));
    assert.ok(lines.length >= 1, `${re} is used`);
    for (const l of lines) assert.match(l, /ctx\.on\('click'/, `set only in response to a click: ${l.trim()}`);
  }
  const rc = source.slice(source.indexOf('const recon = K.demo'));
  assert.ok(rc.length > 1000 && rc.indexOf('const recon = K.demo') === 0, 'the reconnaissance showcase is in the file');
  assert.match(rc, /head\('thermal', U\('rcTitle'\), \['synthetic', 'indication'\]\)/, 'the aerial overview is labelled synthetic, with indications');
  assert.match(rc, /box\(U\('rcIndTitle'\), \['indication'\]/, 'hotspots and concerns are listed as indications');
  assert.match(rc, /box\(U\('decisionsTitle'\), \['decision'\]/, 'the commander\'s choices are labelled as decisions');
  assert.match(rc, /gate\(\{ key: 'er-rc-hand', label: U\('handGate'\), ready: S\.t >= fl\.end/, 'the handover is a gate that opens only once the drone has landed');
  assert.match(rc, /disabled: !ok \|\| sent/, 'the robot can be sent only once the drone has imaged the hazard');
  assert.match(rc, /note\(U\('rcIntegrity'\), 'lock'\)/, 'the scene integrity note is shown');
  assert.match(C.ui.rcIntegrity.en, /unedited/); assert.match(C.ui.rcIntegrity.en, /flight log/);
  assert.match(C.ui.rcIndNote.en, /not a finding/, 'indications are possibilities, not findings');
  assert.match(C.ui.handDone.en, /unedited, with flight log \{id\} as provenance/, 'the handover keeps the flight log as provenance');
  assert.doesNotMatch(rc, /S\.(sector|robot|handed)\s*=[^=][^;]*(reading|conf|hotspot|imaged)/, 'no decision follows a reading, a confidence or the coverage');
});
