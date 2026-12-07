'use strict';
/* HTTP layer: static application files and a small JSON API.
     GET /api/health   liveness and readiness for the host's health check
     GET /api/config   runtime settings for the browser (no secrets), including the knowledge base address
     GET /api/pulse    Industry Pulse: the latest snapshot of automatic items and source status
   Adapted from the shared navigator framework's server/app.js (static serving, security
   headers, gzip, path-traversal guard), without its AI assistant endpoint; its news endpoint becomes /api/pulse (server/pulse.js).
   No framework and no dependencies: Node's http module only. */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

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

function createApp({ config, logger, publicDir, version, pulse = null }) {
  const root = path.resolve(publicDir);
  const csp = contentSecurityPolicy(config.knowledgeBaseUrl);
  /* the Pulse snapshot: the live store when the server refreshes, otherwise the file on disk */
  function pulseSnapshot() {
    if (pulse && pulse.snapshot()) return pulse.snapshot();
    try { return JSON.parse(fs.readFileSync(path.join(root, 'data', 'pulse-feed.json'), 'utf8')); } catch { return { schema: 'fain.pulse-feed/1', status: 'empty', sources: [], items: [] }; }
  }

  function notFound(res) { sendJson(res, 404, { error: 'Not found' }); }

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
          knowledgeBaseUrl: config.knowledgeBaseUrl || ''
        });
      }
      if (pathname === '/api/pulse') return sendJson(res, 200, pulseSnapshot());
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
