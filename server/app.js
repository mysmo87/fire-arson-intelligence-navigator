'use strict';
/* HTTP layer: static application files and a small JSON API.
     GET /api/health   liveness and readiness for the host's health check
     GET /api/config   runtime settings for the browser (no secrets), including the knowledge base address
     GET /api/pulse    Industry Pulse: the latest snapshot of automatic items and source status
     POST /api/events  anonymous activity events from the portal's own pages (server/activity.js)
     GET  /api/audit[?format=csv]  activity totals, or every event as CSV (Authorization: Bearer AUDIT_ADMIN_TOKEN)
     POST /api/audit/reset         { confirm: "RESET" } empties the activity log (same key)
   Adapted from the shared navigator framework's server/app.js (static serving, security
   headers, gzip, path-traversal guard), without its AI assistant endpoint; its news endpoint becomes /api/pulse (server/pulse.js).
   No framework and no dependencies: Node's http module only. */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const EVENTS_MAX_BODY = 16 * 1024, EVENTS_BATCH_MAX = 50, RESET_MAX_BODY = 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt']);

/* the page may call this server and, when one is configured, the knowledge base service (Ask panel) */
function contentSecurityPolicy(knowledgeBaseUrl) {
  const kb = knowledgeBaseUrl ? ' ' + new URL(knowledgeBaseUrl).origin : '';
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "connect-src 'self'" + kb,
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'"
  ].join('; ');
}

function securityHeaders(req, res, trustProxy, csp) {
  res.setHeader('Content-Security-Policy', csp);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  if (trustProxy && req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}

function sendJson(res, status, body, extraHeaders = {}) {
  const data = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(data), ...extraHeaders });
  res.end(data);
}

/* a small token bucket per client address, kept in memory */
function limiter({ perMinute, burst }) {
  const buckets = new Map();
  return {
    take(key) {
      const now = Date.now(), b = buckets.get(key) || { tokens: burst, at: now };
      b.tokens = Math.min(burst, b.tokens + ((now - b.at) / 60000) * perMinute); b.at = now;
      if (buckets.size > 5000) buckets.clear();
      if (b.tokens < 1) { buckets.set(key, b); return { ok: false, retryAfter: Math.ceil((1 - b.tokens) / perMinute * 60) }; }
      b.tokens -= 1; buckets.set(key, b); return { ok: true };
    }
  };
}
function clientIp(req, trustProxy) {
  const fwd = trustProxy && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket.remoteAddress || 'unknown';
}
/* only the portal's own pages may send events or reset the log */
function sameOrigin(req) {
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
function readJsonBody(req, max) {
  return new Promise((resolve, reject) => {
    if (!/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) return reject(Object.assign(new Error('Send JSON.'), { status: 415 }));
    let size = 0, over = false; const chunks = [];
    /* past the limit the rest is read and dropped, so the answer (413) still reaches the client */
    req.on('data', c => { size += c.length; if (over) { if (size > max * 8) req.destroy(); return; } if (size > max) { over = true; chunks.length = 0; reject(Object.assign(new Error('Too large.'), { status: 413 })); } else chunks.push(c); });
    req.on('end', () => { if (over) return; try { const v = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(); resolve(v); } catch { reject(Object.assign(new Error('Invalid JSON.'), { status: 400 })); } });
    req.on('error', reject);
  });
}
function sameSecret(given, expected) {
  const a = crypto.createHash('sha256').update(String(given)).digest(), b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

function createApp({ config, logger, publicDir, version, pulse = null, activity = null }) {
  const root = path.resolve(publicDir);
  const csp = contentSecurityPolicy(config.knowledgeBaseUrl);
  const eventLimit = limiter({ perMinute: 60, burst: 30 }), staffLimit = limiter({ perMinute: 10, burst: 10 });
  /* the Pulse snapshot: the live store when the server refreshes, otherwise the file on disk */
  function pulseSnapshot() {
    if (pulse && pulse.snapshot()) return pulse.snapshot();
    try { return JSON.parse(fs.readFileSync(path.join(root, 'data', 'pulse-feed.json'), 'utf8')); } catch { return { schema: 'fain.pulse-feed/1', status: 'empty', sources: [], items: [] }; }
  }

  function notFound(res) { sendJson(res, 404, { error: 'Not found' }); }

  /* ---------- activity audit ---------- */
  const staffKey = (config.activity || {}).adminToken || '';
  function staffAuthorized(req) {
    const m = /^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || ''));
    return !!(staffKey && m && sameSecret(m[1].trim(), staffKey));
  }
  /* the staff key is checked after a rate limit, so it cannot be guessed quickly */
  function staffGate(req, res) {
    if (!activity) { sendJson(res, 503, { error: 'The activity audit is switched off.', reason: 'off' }); return false; }
    if (!staffKey) { sendJson(res, 503, { error: 'Staff access is not set up (AUDIT_ADMIN_TOKEN).', reason: 'not_configured' }); return false; }
    const rl = staffLimit.take(clientIp(req, config.trustProxy));
    if (!rl.ok) { sendJson(res, 429, { error: 'Too many attempts. Please wait a moment.' }, { 'Retry-After': String(rl.retryAfter) }); return false; }
    if (!staffAuthorized(req)) { logger.warn('audit_denied', {}); sendJson(res, 401, { error: 'The staff key is not correct.', reason: 'unauthorized' }); return false; }
    return true;
  }
  async function handleEvents(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' });
    if (!sameOrigin(req)) return sendJson(res, 403, { error: 'Cross-origin requests are not allowed.' });
    if (!activity) return sendJson(res, 503, { error: 'The activity audit is switched off.', reason: 'off' });
    const rl = eventLimit.take(clientIp(req, config.trustProxy));
    if (!rl.ok) return sendJson(res, 429, { error: 'Too many requests.' }, { 'Retry-After': String(rl.retryAfter) });
    let body;
    try { body = await readJsonBody(req, EVENTS_MAX_BODY); } catch (e) { return sendJson(res, e.status || 400, { error: e.message }); }
    const list = Array.isArray(body.events) ? body.events.slice(0, EVENTS_BATCH_MAX) : [body];
    let accepted = 0;
    for (const ev of list) if (ev && typeof ev === 'object' && typeof ev.type === 'string' && activity.record(ev.type, ev)) accepted += 1;
    return sendJson(res, 202, { ok: true, accepted });
  }
  async function handleAudit(req, res) {
    if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET' });
    if (!staffGate(req, res)) return;
    if (new URL(req.url, 'http://localhost').searchParams.get('format') === 'csv') {
      const csv = await activity.csv();
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="navigator-activity-${new Date().toISOString().slice(0, 10)}.csv"` });
      return res.end(csv);
    }
    return sendJson(res, 200, { ...(await activity.summary()), log: activity.status() });
  }
  async function handleAuditReset(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'POST' });
    if (!sameOrigin(req)) return sendJson(res, 403, { error: 'Cross-origin requests are not allowed.' });
    if (!staffGate(req, res)) return;
    let body;
    try { body = await readJsonBody(req, RESET_MAX_BODY); } catch (e) { return sendJson(res, e.status || 400, { error: e.message }); }
    if (body.confirm !== 'RESET') return sendJson(res, 400, { error: 'Type RESET to confirm.', reason: 'not_confirmed' });
    const removed = await activity.clearAll();
    logger.warn('audit_reset', { removed });
    return sendJson(res, 200, { reset: true, removed });
  }

  function serveStatic(req, res, pathname) {
    let rel;
    try { rel = decodeURIComponent(pathname); } catch { return sendJson(res, 400, { error: 'Bad path' }); }
    if (rel.endsWith('/')) rel += 'index.html';
    if (rel.split('/').some(seg => seg.startsWith('.'))) return notFound(res);
    const file = path.resolve(root, '.' + rel);
    if (file !== root && !file.startsWith(root + path.sep)) return notFound(res);
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) return notFound(res);
      const ext = path.extname(file).toLowerCase();
      const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Last-Modified': st.mtime.toUTCString() };
      if (req.headers['if-modified-since'] && new Date(req.headers['if-modified-since']) >= new Date(st.mtime.toUTCString())) {
        res.writeHead(304, headers); return res.end();
      }
      const gzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(String(req.headers['accept-encoding'] || '')) && st.size > 1024;
      if (gzip) { headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding'; } else headers['Content-Length'] = st.size;
      res.writeHead(200, headers);
      if (req.method === 'HEAD') return res.end();
      const stream = fs.createReadStream(file);
      stream.on('error', () => res.destroy());
      (gzip ? stream.pipe(zlib.createGzip()) : stream).pipe(res);
    });
  }

  function fail(res, pathname, err) {
    logger.error('unhandled', { path: pathname, detail: String(err && err.message).slice(0, 300) });
    if (!res.headersSent) sendJson(res, 500, { error: 'Internal error' }); else res.destroy();
  }

  return function handler(req, res) {
    const started = Date.now();
    securityHeaders(req, res, config.trustProxy, csp);
    let pathname;
    try { pathname = new URL(req.url, 'http://localhost').pathname; } catch { return sendJson(res, 400, { error: 'Bad request' }); }
    res.on('finish', () => {
      if (pathname.startsWith('/api/')) logger.info('http', { method: req.method, path: pathname, status: res.statusCode, ms: Date.now() - started });
    });
    try {
      if (pathname === '/api/health') return sendJson(res, 200, { status: 'ok', version });
      if (pathname === '/api/config') {
        const d = config.display;
        return sendJson(res, 200, {
          timezone: d.timezone, defaultLang: d.defaultLang, kioskMode: d.kioskMode,
          idleWarnSeconds: d.idleWarnSeconds, idleResetSeconds: d.idleResetSeconds,
          knowledgeBaseUrl: config.knowledgeBaseUrl || '',
          activity: !!activity
        });
      }
      if (pathname === '/api/pulse') return sendJson(res, 200, pulseSnapshot());
      if (pathname === '/api/events') return void handleEvents(req, res).catch(err => fail(res, pathname, err));
      if (pathname === '/api/audit') return void handleAudit(req, res).catch(err => fail(res, pathname, err));
      if (pathname === '/api/audit/reset') return void handleAuditReset(req, res).catch(err => fail(res, pathname, err));
      if (pathname.startsWith('/api/')) return notFound(res);
      if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, HEAD' });
      return serveStatic(req, res, pathname);
    } catch (err) {
      logger.error('unhandled', { path: pathname, detail: String(err && err.message).slice(0, 300) });
      if (!res.headersSent) sendJson(res, 500, { error: 'Internal error' }); else res.destroy();
    }
  };
}

const CSP = contentSecurityPolicy(''); // the policy without a knowledge base
module.exports = { createApp, CSP, contentSecurityPolicy };
