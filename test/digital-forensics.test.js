'use strict';
/* Domain 04, Digital & Forensic Intelligence: what is specific to this domain. The synthetic
   synthetic case DF-0412 is internally consistent (cameras see what they record, clocks reconcile,
   the extraction stays within its authority, laboratory statuses only move forward), and the
   demonstrations keep every choice with the examiner, the analyst and the investigator. The
   shared data model is checked for every domain in content.test.js. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { src, WORLD, both: bothA } = require('./helpers');
const D = require('../public/data/domains.js');
const C = require('../public/content/digital-forensics.js');
const K = require('../public/cases/df-0412.js');
const DEMOS = src('demos/digital-forensics.js');
const CSS = src('demos/digital-forensics.css');
const both = (o, at) => bothA(assert, o, at);
/* times on a night that runs past midnight: anything before noon belongs to the next day */
const secs = t => { const [h, m, s] = t.split(':').map(Number), v = h * 3600 + m * 60 + (s || 0); return v < 43200 ? v + 86400 : v; };

test('the content uses synthetic case DF-0412, and each decision point names a person', () => {
  assert.equal(C.case, K.id);
  assert.equal(K.ref, 'DF-0412');
  assert.equal(K.synthetic, true);
  assert.deepEqual(K.domains, ['digital-forensics']);
  assert.ok(D.domains.find(m => m.id === 'digital-forensics'));
  assert.deepEqual(C.useCases.map(u => [u.id, u.demo]), [['device', 'extraction'], ['cctv', 'cctv'], ['lab', 'lab'], ['timeline', 'timeline']]);
  for (const u of C.useCases) assert.match(u.parts.decision.en, /\b(examiner|analyst|investigator)\b/i, `${u.id}: the decision point names a person`);
  assert.deepEqual(C.references, ['iso-27037', 'astm-e1618', 'iso-17025', 'nfpa-921']);
  const z = WORLD.zones.find(s => s.id === K.location.sector);
  assert.ok(z && K.location.x > z.x && K.location.x < z.x + z.w && K.location.y > z.y && K.location.y < z.y + z.h, 'the car park is inside its sector of the synthetic district');
});

test('the car park, the cameras and the clocks are consistent', () => {
  const S = K.site, inside = (x, y) => x >= 0 && x <= S.box.w && y >= 0 && y <= S.box.h;
  const cams = new Map(S.cameras.map(c => [c.id, c])), levels = new Set(S.levels.map(l => l.id));
  for (const c of S.cameras) { assert.ok(levels.has(c.level), `${c.id}: level`); assert.ok(inside(c.x, c.y), `${c.id}: on the plan`); both(c.name, `${c.id}.name`); }
  for (const b of S.bays) {
    const m = b.id.match(/^(\d)-([A-D])(\d+)$/), row = S.levels.find(l => l.id === b.level).rows.find(r => r.id === m[2]);
    assert.ok(row && Number(m[3]) >= 1 && Number(m[3]) <= row.n, `${b.id}: a bay in row ${m[2]} of ${b.level}`);
  }
  /* every detection lies inside its camera's field of view and range */
  const V = K.cctv, rec = new Map(V.recorders.flatMap(r => r.cams.map(c => [c, r])));
  assert.deepEqual([...rec.keys()].sort(), [...cams.keys()].sort(), 'every camera is on exactly one recorder');
  for (const d of V.detections) {
    const c = cams.get(d.cam), dx = d.x - c.x, dy = d.y - c.y, dist = Math.hypot(dx, dy);
    let off = Math.abs((Math.atan2(dy, dx) * 180 / Math.PI) - c.dir) % 360; if (off > 180) off = 360 - off;
    assert.ok(inside(d.x, d.y), `${d.id}: on the plan`);
    assert.ok(dist <= c.range && off <= c.fov / 2, `${d.id}: inside the view of ${d.cam}`);
    assert.ok(V.types[d.type] && V.quality[d.q], `${d.id}: type and quality`);
  }
  /* each suggested offset reconciles its own check: measured against the reference clock, or estimated from a matched event */
  const ev = new Map(K.timeline.events.map(e => [e.id, e]));
  for (const r of V.recorders) {
    if (r.basis === 'measured') assert.equal(secs(r.check.cam) + r.offset, secs(r.check.ref), `${r.id}: the clock check gives the offset`);
    else { assert.equal(r.basis, 'estimated'); assert.equal(r.match.ref, ev.get(r.match.event).at); assert.equal(secs(r.match.cam) + r.offset, secs(r.match.ref), `${r.id}: the matched event gives the offset`); }
    assert.ok(V.bases[r.basis], `${r.id}: basis`);
  }
  const det = new Map(V.detections.map(d => [d.id, d]));
  for (const r of V.reid) {
    const a = det.get(r.a), b = det.get(r.b);
    assert.ok(a && b && a !== b && (a.cam !== b.cam || Math.abs(secs(a.at) - secs(b.at)) > 600), `${r.id}: two separate sightings`);
    assert.ok(r.sim > 0 && r.sim < 1, `${r.id}: a similarity score, never certainty`);
    const t = d => secs(d.at) + rec.get(d.cam).offset;
    assert.ok(t(a) < t(b), `${r.id}: in order once the offsets are applied`);
  }
  for (const g of V.gaps) assert.ok(cams.has(g.cam) && secs(g.from) < secs(g.to), `${g.id}: gap`);
  /* the timeline */
  const T = K.timeline, lanes = new Set(T.lanes.map(l => l.id)), night = T.windows.find(w => w.id === 'night');
  for (const e of T.events) {
    assert.ok(lanes.has(e.lane), `${e.id}: lane`);
    assert.ok(secs(e.at) >= secs(night.from) && secs(e.at) <= secs(night.to), `${e.id}: inside the night`);
    if (e.level) assert.ok(levels.has(e.level) && inside(e.x, e.y), `${e.id}: on the plan`);
  }
  const ids = new Set([...T.events.map(e => e.id), ...V.detections.map(d => d.id), ...T.phone]);
  for (const f of T.flags) {
    for (const id of f.events || []) assert.ok(ids.has(id), `${f.id}: event ${id}`);
    if (f.lane) assert.ok(lanes.has(f.lane), `${f.id}: lane`);
    if (f.gap) assert.ok(V.gaps.find(g => g.id === f.gap), `${f.id}: CCTV gap`);
    assert.ok(f.follow.length >= 2, `${f.id}: follow-up options for the investigator`);
  }
  for (const l of T.lanes) for (const c of l.cams || []) assert.ok(cams.has(c), `${l.id}: camera ${c}`);
});

test('the extraction stays within its legal authority', () => {
  const X = K.extraction, A = X.authority, cats = new Set(X.categories.map(c => c.id));
  assert.match(X.hash.acquisition, /^[0-9a-f]{64}$/, 'SHA-256 acquisition hash');
  assert.equal(X.hash.working, X.hash.acquisition, 'the working copy matches the acquisition hash');
  assert.deepEqual([...cats].sort(), [...A.permitted].sort(), 'only permitted categories are shown');
  for (const a of X.artefacts) {
    assert.ok(cats.has(a.cat), `${a.id}: permitted category`);
    assert.ok(secs(a.at) >= secs(A.from) && secs(a.at) <= secs(A.to), `${a.id}: inside the authorised window`);
    both(a.text, `${a.id}.text`);
  }
  for (const w of X.withheld) {
    assert.deepEqual(Object.keys(w).sort(), ['id', 'n', 'name'], `${w.id}: withheld items are counted, never described`);
    assert.ok(Number.isInteger(w.n) && w.n > 0);
  }
  const arts = new Set(X.artefacts.map(a => a.id));
  for (const s of X.suggestions) { assert.ok(arts.has(s.art), `${s.id}: artefact`); assert.ok(X.reasons[s.reason], `${s.id}: reason`); both(s.why, `${s.id}.why`); }
  assert.deepEqual(Object.keys(X.tags).sort(), ['legal', 'not', 'relevant']);
  for (const id of K.timeline.phone) assert.ok(arts.has(id), `timeline phone artefact ${id}`);
});

test('laboratory statuses only move forward, and results exist only for analysed exhibits', () => {
  const B = K.lab, order = B.statuses.map(s => s.id), H = new Set(B.hypotheses.map(h => h.id));
  assert.equal(B.laboratory.accreditation, 'ISO/IEC 17025');
  assert.match(B.method.en, /ASTM E1618/);
  for (const x of B.exhibits) {
    assert.equal(x.status.length, B.updates.length, `${x.id}: one status per update`);
    x.status.forEach((s, i) => { assert.ok(order.includes(s), `${x.id}: status ${s}`); if (i) assert.ok(order.indexOf(s) >= order.indexOf(x.status[i - 1]), `${x.id}: status never moves back`); });
    assert.ok(B.roles[x.role], `${x.id}: role`);
    if (x.status.includes('validated')) { assert.ok(B.classes[x.result], `${x.id}: result class`); both(x.indication, `${x.id}.indication`); both(x.caution, `${x.id}.caution`); assert.ok(x.peaks.length, `${x.id}: trace`); }
    else assert.equal(x.result, null, `${x.id}: nothing to show until validated`);
  }
  assert.ok(B.exhibits.some(x => x.role === 'comparison') && B.exhibits.some(x => x.role === 'control'), 'comparison and control samples');
  for (const c of B.checks) { assert.ok(B.exhibits.find(x => x.id === c.exhibit && x.role === 'sample'), `check ${c.exhibit}`); assert.ok(H.has(c.hyp) && B.marks[c.mark], `check ${c.exhibit}.${c.hyp}`); }
});

test('the demonstrations keep every choice with a person, and analytic output stays an indication', () => {
  /* decisions are set only inside user event handlers */
  const lines = DEMOS.split('\n');
  for (const [i, l] of lines.entries()) {
    if (/\bS\.(tag|reid|off|draft|why|rec|follow|released)\b(\[[^\]]*\])*\s*=(?!=)/.test(l)) assert.match(l, /ctx\.on\(/, `line ${i + 1}: a decision is set only by the user's own action`);
  }
  assert.doesNotMatch(DEMOS, /setTimeout|setInterval/, 'timers only through the kit');
  assert.match(DEMOS, /'indication'/); assert.match(DEMOS, /'decision'/);
  assert.match(DEMOS, /S\.off\[recOf\(cam\)\.id\] === 'accept'/, 'an offset applies only once accepted');
  assert.match(DEMOS, /validated\(x\) \? K\.spark/, 'a trace is shown only once validated');
  assert.match(DEMOS, /const ready = \(\) => reviewed\(\) === X\.suggestions\.length/, 'release needs every suggestion reviewed');
  assert.match(DEMOS, /\.trim\(\)\.length >= 10/, 'a finding is recorded only with a reason');
  assert.doesNotMatch(DEMOS, /\b(fetch|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB)\b/);
  /* wording */
  assert.match(C.ui.exSearchAid.en, /search aid, not an interpretation/i);
  assert.match(C.ui.reidNote.en, /not identification/i);
  assert.match(C.ui.reidNote.en, /not facial recognition/i);
  assert.match(C.ui.labFuel.en, /expected in a vehicle/i);
  assert.match(C.ui.offNote.en, /only once accepted/i);
  assert.match(C.ui.labHeldLong.en, /validation/i);
  for (const k of ['exDecRelevant', 'reidDecSame', 'labRecorded', 'tlFollowed', 'exGateDone', 'cvGateDone', 'labGateDone', 'tlGateDone']) assert.match(C.ui[k].en, /examiner|analyst|investigator/i, `${k}: names who decided`);
  /* SVGs lay out left to right, and Arabic text inside them keeps its order */
  for (const c of ['dg-pl', 'dg-tl', 'dg-scope', 'dg-chrom']) assert.match(CSS, new RegExp(`\\.${c}\\{[^}]*direction:ltr`), `${c}: left to right`);
  assert.ok((DEMOS.match(/E\(iso\(/g) || []).length >= 10, 'Arabic text in SVGs is isolated');
});
