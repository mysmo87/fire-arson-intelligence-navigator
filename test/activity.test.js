'use strict';
/* Activity audit: the log keeps only known events with ids from the portal's own content (never
   free text or anything about the person), the staff page needs the staff key, the CSV cannot carry
   a spreadsheet formula, and the browser side counts visits, pages and sections without slowing
   the page or sending anything from the static preview. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const { loadConfig } = require('../server/config');
const { createApp } = require('../server/app');
const { createActivityLog } = require('../server/activity');
const { bundle } = require('../scripts/export-context');

const silent = { debug() {}, info() {}, warn() {}, error() {} };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'fain-activity-'));
const KEY = 'a-staff-key-of-sufficient-length';
const content = () => { const b = bundle(); b.examples = require('../public/data/ask-examples.js'); return b; };
const flush = log => log.list(); // waits for queued appends

test('only known events with ids from the portal content are kept, and never free text', async () => {
  const log = createActivityLog({ dir: tmp(), bundle: content(), logger: silent });
  assert.equal(log.record('visit_started', { lang: 'ar', entry: 'domains', device: 'phone', kiosk: false, ip: '10.0.0.1', name: 'A Person' }), true);
  assert.equal(log.record('use_case_viewed', { domain: 'origin-cause', useCase: 'reconstruction' }), true);
  assert.equal(log.record('use_case_viewed', { domain: 'origin-cause', useCase: 'not-a-use-case' }), false, 'an unknown use case is dropped');
  assert.equal(log.record('use_case_viewed', { domain: 'insurance-fraud', useCase: 'reconstruction' }), false, 'a use case of another domain is dropped');
  assert.equal(log.record('domain_section', { domain: 'origin-cause', tab: 'nope' }), false);
  assert.equal(log.record('question_asked', { how: 'typed', lang: 'en', page: 'home', q: 'What did John Smith do?', question: 'x' }), true);
  assert.equal(log.record('question_asked', { how: 'example', example: 99 }), true, 'an unknown example index is dropped, the event kept');
  assert.equal(log.record('technology_viewed', { technology: '<script>' }), true);
  assert.equal(log.record('made_up', {}), false);
  const events = await flush(log);
  assert.equal(events.length, 5);
  assert.deepEqual(Object.keys(events[0]).sort(), ['at', 'device', 'entry', 'kiosk', 'lang', 'type']);
  const asked = events.find(e => e.type === 'question_asked');
  assert.equal(asked.q, undefined); assert.equal(asked.question, undefined);
  assert.equal(events.find(e => e.type === 'technology_viewed').technology, undefined);
  assert.equal(events.filter(e => e.type === 'question_asked')[1].example, undefined);
});

test('the summary ranks pages, sections and questions by their names, with the journeys', async () => {
  let t = new Date('2026-12-07T06:00:00Z');
  const log = createActivityLog({ dir: tmp(), bundle: content(), logger: silent, now: () => t });
  log.record('visit_started', { lang: 'en', entry: 'home', device: 'desktop' });
  log.record('page_viewed', { page: 'home', first: true }); log.record('page_viewed', { page: 'domains', first: true });
  log.record('domain_viewed', { domain: 'origin-cause' });
  log.record('domain_section', { domain: 'origin-cause', tab: 'capabilities' });
  log.record('use_case_viewed', { domain: 'origin-cause', useCase: 'reconstruction', first: true });
  log.record('use_case_viewed', { domain: 'origin-cause', useCase: 'hypotheses' }); // a second use case in the same visit
  log.record('showcase_used', { domain: 'origin-cause', useCase: 'reconstruction', first: true });
  log.record('ask_opened', { page: 'domains', first: true });
  log.record('question_asked', { how: 'example', example: 0, lang: 'en', page: 'domains', scoped: true, first: true });
  log.record('question_result', { result: 'answered', coverage: 'good', passages: 8, refs: 4, topic: '01', first: true });
  log.record('question_asked', { how: 'typed', lang: 'en', page: 'domains', scoped: true }); // a second question
  log.record('question_result', { result: 'answered', coverage: 'partial', passages: 5, refs: 2, topic: '02' });
  log.record('citation_opened', { kind: 'publisher', first: true });
  log.record('pulse_item_opened', { where: 'pulse', kind: 'curated', category: 'industry-news', item: 'cur-01' });
  t = new Date('2026-12-07T06:09:00Z');
  log.record('visit_ended', { reason: 'left', seconds: 540, views: 2 });
  const s = await log.summary();
  assert.equal(s.visits.count, 1); assert.equal(s.visits.averageSeconds, 540);
  assert.equal(s.top.pages['Explore Use Cases'], 1);
  assert.equal(s.top.domains['Fire Origin & Cause Investigation'], 1);
  assert.equal(s.top.sections['Use cases and showcases'], 1);
  assert.equal(s.top.useCases['Fire Origin & Cause Investigation: Incident reconstruction'], 1, 'use cases are named with their domain and title');
  assert.equal(s.ask.asked, 2); assert.equal(s.ask.example, 1); assert.equal(s.ask.answerRate, 100);
  assert.equal(s.ask.examples['How do investigators determine the area of origin of a fire?'], 1);
  assert.equal(s.ask.topics['Standards and guidelines'], 1);
  assert.equal(s.top.pulseItems[Object.keys(s.top.pulseItems)[0]], 1);
  assert.notEqual(Object.keys(s.top.pulseItems)[0], 'cur-01', 'curated items are named by their source title');
  assert.deepEqual(s.funnel.explore.map(x => x.count), [1, 1, 1, 1], 'the journeys count visits, not clicks');
  assert.deepEqual(s.funnel.ask.map(x => x.count), [1, 1, 1, 1]);
  assert.equal(s.hours[10], 1, 'hours are in the display time zone (Dubai is UTC+4)');
  assert.equal(s.byDay[0].date, '2026-12-07');
});

test('the CSV names everything and cannot carry a spreadsheet formula; the reset empties the log', async () => {
  const log = createActivityLog({ dir: tmp(), bundle: content(), logger: silent });
  log.record('visit_started', { lang: 'ar' });
  log.record('technology_viewed', { technology: 'drones-robotics' });
  const csv = await log.csv();
  assert.ok(csv.startsWith('﻿time,event,'));
  assert.match(csv, /Visits,Arabic/);
  assert.match(csv, /Technologies viewed/);
  assert.doesNotMatch(csv, /drones-robotics/, 'ids are replaced by names');
  assert.equal(await log.clearAll(), 2);
  assert.equal((await log.list()).length, 0);
});

/* ---------- HTTP */
function start(env = {}, dir = tmp()) {
  const config = loadConfig({ DATA_DIR: dir, ...env });
  const activity = createActivityLog({ dir, bundle: content(), logger: silent });
  const app = createApp({ config, logger: silent, publicDir: path.join(__dirname, '..', 'public'), version: 't', activity });
  const server = http.createServer(app);
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, activity })));
}
function req(server, pathname, { method = 'GET', headers = {}, body } = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, path: pathname, method, headers: { host: `127.0.0.1:${port}`, ...headers } }, res => {
      const chunks = []; res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    r.on('error', reject); if (body) r.write(body); r.end();
  });
}
const json = { 'content-type': 'application/json' };

test('events come only from the portal itself, as small JSON batches', async t => {
  const { server, activity } = await start();
  t.after(() => server.close());
  const { port } = server.address();
  const batch = JSON.stringify({ events: [{ type: 'visit_started', lang: 'en' }, { type: 'page_viewed', page: 'pulse' }, { type: 'nope' }] });
  const ok = await req(server, '/api/events', { method: 'POST', headers: { ...json, origin: `http://127.0.0.1:${port}` }, body: batch });
  assert.equal(ok.status, 202); assert.equal(JSON.parse(ok.body).accepted, 2);
  assert.equal((await req(server, '/api/events', { method: 'POST', headers: { ...json, origin: 'https://evil.example' }, body: batch })).status, 403);
  assert.equal((await req(server, '/api/events', { method: 'POST', headers: { ...json, 'sec-fetch-site': 'cross-site' }, body: batch })).status, 403);
  assert.equal((await req(server, '/api/events', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: batch })).status, 415);
  assert.equal((await req(server, '/api/events', { method: 'POST', headers: json, body: JSON.stringify({ events: [{ type: 'page_viewed', pad: 'x'.repeat(20000) }] }) })).status, 413);
  assert.equal((await req(server, '/api/events')).status, 405);
  assert.equal((await activity.list()).length, 2);
  const c = JSON.parse((await req(server, '/api/config')).body);
  assert.equal(c.activity, true);
});

test('the staff page needs the staff key, and the reset needs RESET', async t => {
  const locked = await start();
  t.after(() => locked.server.close());
  assert.equal((await req(locked.server, '/api/audit', { headers: { authorization: `Bearer ${KEY}` } })).status, 503, 'no key set: nobody can read it');

  const { server } = await start({ AUDIT_ADMIN_TOKEN: KEY });
  t.after(() => server.close());
  assert.equal((await req(server, '/api/audit')).status, 401);
  assert.equal((await req(server, '/api/audit', { headers: { authorization: 'Bearer wrong-key-wrong-key' } })).status, 401);
  const ok = await req(server, '/api/audit', { headers: { authorization: `Bearer ${KEY}` } });
  assert.equal(ok.status, 200); assert.equal(ok.headers['cache-control'], 'no-store');
  const s = JSON.parse(ok.body); assert.equal(s.log.available, true); assert.ok(s.funnel && s.top && s.ask);
  const csv = await req(server, '/api/audit?format=csv', { headers: { authorization: `Bearer ${KEY}` } });
  assert.equal(csv.status, 200); assert.match(csv.headers['content-disposition'], /attachment; filename="navigator-activity-/);
  const auth = { ...json, authorization: `Bearer ${KEY}` };
  assert.equal((await req(server, '/api/audit/reset', { method: 'POST', headers: auth, body: '{}' })).status, 400);
  assert.equal((await req(server, '/api/audit/reset', { method: 'POST', headers: { ...auth, origin: 'https://evil.example' }, body: '{"confirm":"RESET"}' })).status, 403);
  const reset = await req(server, '/api/audit/reset', { method: 'POST', headers: auth, body: '{"confirm":"RESET"}' });
  assert.equal(reset.status, 200); assert.equal(JSON.parse(reset.body).reset, true);
});

test('guessing the staff key is slowed down', async t => {
  const { server } = await start({ AUDIT_ADMIN_TOKEN: KEY });
  t.after(() => server.close());
  const codes = [];
  for (let i = 0; i < 12; i++) codes.push((await req(server, '/api/audit', { headers: { authorization: 'Bearer guess-guess-guess-' + i } })).status);
  assert.ok(codes.includes(429), codes.join(','));
});

test('settings: kept on the Railway volume by default, a short key is refused, a backslash path is refused', () => {
  const railway = loadConfig({ RAILWAY_PROJECT_ID: 'p', RAILWAY_VOLUME_MOUNT_PATH: '/data' }).activity;
  assert.equal(railway.dataDir, '/data'); assert.equal(railway.persistent, true);
  assert.equal(loadConfig({ RAILWAY_PROJECT_ID: 'p' }).activity.persistent, false, 'no volume on Railway: not kept');
  assert.equal(loadConfig({ RAILWAY_PROJECT_ID: 'p', RAILWAY_VOLUME_MOUNT_PATH: '/data', DATA_DIR: '/tmp/x' }).activity.persistent, false);
  const short = loadConfig({ AUDIT_ADMIN_TOKEN: 'short' }).activity;
  assert.equal(short.adminToken, ''); assert.equal(short.tokenTooShort, true);
  assert.throws(() => loadConfig({ DATA_DIR: '\\data' }), /forward slashes/);
  assert.equal(loadConfig({ ACTIVITY_LOG: 'false' }).activity.enabled, false);
});

/* ---------- the browser side */
function browser({ served = true, activity = true, kioskMode = false } = {}) {
  const SRC = fs.readFileSync(path.join(__dirname, '..', 'public', 'activity.js'), 'utf8');
  const sent = [], listeners = {}, timers = [];
  const add = (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); };
  const ctx = {
    window: { innerWidth: 1600, addEventListener: add }, location: { origin: 'https://portal.example' },
    document: { body: { dataset: { view: 'home' } }, addEventListener: add, visibilityState: 'visible' },
    I18N: { lang: 'en' }, Element: class {},
    fetch: (url, opts) => { sent.push(...JSON.parse(opts.body).events); return Promise.resolve({}); },
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: () => {}
  };
  vm.runInNewContext(SRC, ctx);
  const A = ctx.window.FAIN_ACTIVITY;
  A.start({ served, activity, kioskMode }, 'home');
  const fire = type => (listeners[type] || []).forEach(fn => fn({ target: null }));
  return { A, sent, fire, ctx, listeners };
}

test('the browser counts visits and pages, in batches, and nothing on the static preview', () => {
  const { A, sent, fire } = browser();
  A.page('home'); A.page('home'); A.page('pulse');
  A.event('pulse_filter', { category: 'industry-news', empty: '' });
  A.flush(true);
  assert.deepEqual(sent.map(e => e.type), ['visit_started', 'page_viewed', 'page_viewed', 'pulse_filter'], 'the same page twice in a row counts once');
  assert.equal(sent[0].device, 'desktop'); assert.equal(sent[3].empty, undefined);
  assert.equal(sent[1].first, true); assert.equal(sent[2].first, true, 'each page once a visit');
  A.event('question_asked', { how: 'typed' }); A.event('question_asked', { how: 'typed' }); A.flush(true);
  assert.deepEqual(sent.slice(-2).map(e => e.first), [true, undefined], 'the second question in a visit is not its first');
  A.page('home'); A.flush(true); assert.equal(sent.at(-1).first, undefined, 'a page seen earlier in the visit');
  fire('pagehide');
  assert.equal(sent.at(-1).type, 'visit_ended'); assert.equal(sent.at(-1).reason, 'left'); assert.equal(sent.at(-1).views, 3);

  const off = browser({ served: false });
  off.A.page('home'); off.A.event('presentation_mode'); off.A.flush(true);
  assert.equal(off.sent.length, 0, 'the static preview sends nothing');
  const disabled = browser({ activity: false });
  disabled.A.page('home'); disabled.A.flush(true);
  assert.equal(disabled.sent.length, 0);
});

test('a kiosk reset ends the visit, and the next touch starts another on the page on screen', () => {
  const { A, sent, fire, ctx } = browser({ kioskMode: true });
  A.page('home'); A.page('domains');
  A.reset('idle');
  A.page('home'); // the cleared screen returns to the start: not a page view
  const before = sent.length;
  assert.equal(sent.at(-1).type, 'visit_ended'); assert.equal(sent.at(-1).reason, 'idle');
  ctx.document.body.dataset.view = 'home';
  fire('pointerdown');
  A.flush(true);
  assert.deepEqual(sent.slice(before).map(e => e.type), ['visit_started', 'page_viewed']);
  assert.equal(sent[before].kiosk, true);
});

test('what is on screen: domains, sections and use cases; a technology or a stage only when chosen', () => {
  const { A, sent, listeners, ctx } = browser();
  const show = d => listeners['fain:context'].forEach(fn => fn({ detail: d }));
  let picked = false, from = null;
  ctx.window.FAIN_TECHVIEW = { current: () => ({ picked }) };
  ctx.window.FAIN_LIFE = { current: () => ({ from }) };
  ctx.window.FAIN_DOMAIN = { current: () => ({ sub: 'showcases' }) };
  A.page('domains');
  show({ view: 'domains', domain: 'origin-cause', tab: 'overview' });
  show({ view: 'domains', domain: 'origin-cause', tab: 'overview' }); // nothing new on screen
  show({ view: 'domains', domain: 'origin-cause', tab: 'capabilities', useCase: 'x' });
  A.page('technologies');
  show({ view: 'technologies', technology: 'ai-ml' }); // the first technology, shown by default
  picked = true; show({ view: 'technologies', technology: 'drones-robotics' });
  A.page('lifecycle');
  show({ view: 'lifecycle', stage: 'response' }); // the first stage, shown by default
  show({ view: 'lifecycle', stage: 'analysis' });
  A.page('domains'); A.page('lifecycle'); from = 'origin-cause';
  show({ view: 'lifecycle', stage: 'collection' }); // opened from a domain page's stage link
  A.flush(true);
  const got = sent.filter(e => !['visit_started', 'page_viewed'].includes(e.type))
    .map(e => [e.type, e.domain || e.technology || e.stage, e.tab || e.useCase].filter(Boolean).join(':'));
  assert.deepEqual(got, ['domain_viewed:origin-cause', 'domain_section:origin-cause:overview', 'domain_section:origin-cause:capabilities',
    'use_case_viewed:origin-cause:x', 'technology_viewed:drones-robotics', 'stage_viewed:analysis', 'stage_viewed:collection']);
});
