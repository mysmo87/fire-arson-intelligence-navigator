'use strict';
/* The HTTP layer and runtime configuration: API responses, static serving and its guards,
   security headers, and the settings read from the environment. */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { loadConfig } = require('../server/config');
const { createApp, CSP } = require('../server/app');

const silent = { debug() {}, info() {}, warn() {}, error() {} };

function start(env = {}) {
  const config = loadConfig(env);
  const app = createApp({ config, logger: silent, publicDir: path.join(__dirname, '..', 'public'), version: '0.0.0-test' });
  const server = http.createServer(app);
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}
function get(server, pathname, { method = 'GET', headers = {} } = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: pathname, method, headers }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('configuration defaults suit a classroom presentation', () => {
  const c = loadConfig({});
  assert.equal(c.port, 3000);
  assert.equal(c.display.timezone, 'Asia/Dubai');
  assert.equal(c.display.defaultLang, 'en');
  assert.equal(c.display.kioskMode, false, 'kiosk reset must be off unless asked for');
  assert.ok(c.display.idleResetSeconds > c.display.idleWarnSeconds);
});

test('configuration reads and validates environment variables', () => {
  const c = loadConfig({ PORT: '8080', DEFAULT_LANG: 'ar', KIOSK_MODE: 'true', IDLE_WARN_SECONDS: '30', IDLE_RESET_SECONDS: '45' });
  assert.equal(c.port, 8080);
  assert.equal(c.display.defaultLang, 'ar');
  assert.equal(c.display.kioskMode, true);
  assert.throws(() => loadConfig({ DEFAULT_LANG: 'fr' }), /DEFAULT_LANG/);
  assert.throws(() => loadConfig({ KIOSK_MODE: 'maybe' }), /KIOSK_MODE/);
  assert.throws(() => loadConfig({ DISPLAY_TIMEZONE: 'Not/AZone' }), /DISPLAY_TIMEZONE/);
  assert.throws(() => loadConfig({ IDLE_WARN_SECONDS: '90', IDLE_RESET_SECONDS: '60' }), /IDLE_RESET_SECONDS/);
});

test('API: health and runtime config, nothing else', async t => {
  const server = await start({ KIOSK_MODE: 'false' });
  t.after(() => server.close());
  const h = await get(server, '/api/health');
  assert.equal(h.status, 200);
  assert.deepEqual(JSON.parse(h.body), { status: 'ok', version: '0.0.0-test' });
  const c = await get(server, '/api/config');
  assert.equal(c.status, 200);
  assert.deepEqual(Object.keys(JSON.parse(c.body)).sort(), ['defaultLang', 'idleResetSeconds', 'idleWarnSeconds', 'kioskMode', 'timezone']);
  assert.equal(c.headers['cache-control'], 'no-store');
  for (const p of ['/api/news', '/api/copilot', '/api/']) assert.equal((await get(server, p)).status, 404, p);
});

test('static files are served with security headers', async t => {
  const server = await start();
  t.after(() => server.close());
  const r = await get(server, '/');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /text\/html/);
  assert.match(r.body, /Fire &amp; Arson Intelligence Navigator/);
  assert.equal(r.headers['content-security-policy'], CSP);
  assert.match(CSP, /script-src 'self'(;|$)/, 'no inline or remote scripts');
  assert.equal(r.headers['x-content-type-options'], 'nosniff');
  assert.equal(r.headers['x-frame-options'], 'DENY');
  const gz = await get(server, '/app.js', { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(gz.headers['content-encoding'], 'gzip');
  const head = await get(server, '/styles.css', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.body, '');
});

test('path traversal and hidden files are refused', async t => {
  const server = await start();
  t.after(() => server.close());
  for (const p of ['/../package.json', '/..%2fpackage.json', '/%2e%2e/server/config.js', '/.env', '/fonts/.hidden', '/data/../../railway.json']) {
    assert.equal((await get(server, p)).status, 404, p);
  }
  assert.equal((await get(server, '/%E0%A4%A')).status, 400);
});
