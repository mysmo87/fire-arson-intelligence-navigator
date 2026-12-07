'use strict';
/* Request security for the knowledge base service: security headers, a CORS allowlist, an optional
   client key, per-client rate limits, a daily request cap, body size limits and input validation.
   Admin endpoints use a separate bearer token, are never offered to browsers through CORS, and do
   not exist (404) when no admin token is configured. */
const crypto = require('node:crypto');
const log = require('../log');

function headers(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.setHeader('X-Frame-Options', 'DENY');
}

function cors(cfg) {
  const allowed = new Set(cfg.security.corsOrigins);
  return (req, res, { admin = false } = {}) => {
    const origin = req.headers.origin;
    if (!origin || admin) return { ok: !origin || !admin, origin: null }; // browsers never reach admin endpoints
    if (!allowed.has(origin)) return { ok: false, origin };
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Client-Key');
    res.setHeader('Access-Control-Max-Age', '600');
    return { ok: true, origin };
  };
}

function clientIp(req, trustProxy) {
  const xf = trustProxy && req.headers['x-forwarded-for'];
  return (xf ? String(xf).split(',')[0].trim() : req.socket.remoteAddress) || 'unknown';
}

/* token bucket per client plus a daily cap across all clients (a cost control for the paid model
   calls of Phase D as much as an abuse control) */
function limiter(cfg) {
  const perMin = cfg.security.rateLimitPerMinute, burst = cfg.security.rateLimitBurst, cap = cfg.security.dailyRequestCap;
  const buckets = new Map(); let day = '', used = 0;
  setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.t > 10 * 60e3) buckets.delete(k); }, 60e3).unref();
  return (id, cost = 1) => {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== day) { day = today; used = 0; }
    if (used + cost > cap) return { ok: false, reason: 'daily-cap', retryAfter: Math.ceil((Date.parse(today + 'T00:00:00Z') + 864e5 - Date.now()) / 1000) };
    const now = Date.now(); let b = buckets.get(id);
    if (!b) buckets.set(id, (b = { tokens: burst, t: now }));
    b.tokens = Math.min(burst, b.tokens + ((now - b.t) / 60e3) * perMin); b.t = now;
    if (b.tokens < cost) return { ok: false, reason: 'rate', retryAfter: Math.ceil(((cost - b.tokens) / perMin) * 60) };
    b.tokens -= cost; used += cost;
    return { ok: true, remaining: Math.floor(b.tokens), dailyUsed: used };
  };
}

const safeEqual = (a, b) => {
  if (!a || !b) return false;
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};
function adminAuthorised(req, cfg) {
  if (!cfg.security.adminToken) return false;
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || '');
  return !!m && safeEqual(m[1].trim(), cfg.security.adminToken);
}
function clientKeyOk(req, cfg) { return !cfg.security.publicKey || safeEqual(req.headers['x-client-key'], cfg.security.publicKey); }

function readJson(req, max) {
  return new Promise((resolve, reject) => {
    const type = String(req.headers['content-type'] || '');
    if (!/^application\/json\b/i.test(type)) return reject(Object.assign(new Error('Content-Type must be application/json'), { status: 415 }));
    const len = Number(req.headers['content-length'] || 0);
    if (len > max) return reject(Object.assign(new Error('Request body too large'), { status: 413 }));
    let size = 0; const parts = [];
    req.on('data', c => { size += c.length; if (size > max) { reject(Object.assign(new Error('Request body too large'), { status: 413 })); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { resolve(parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('Malformed JSON'), { status: 400 })); } });
    req.on('error', reject);
  });
}

/* a question: plain text, 2 to 800 characters, control and bidirectional-override characters removed */
function cleanQuestion(q) {
  if (typeof q !== 'string') return null;
  const s = q.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, '').replace(/\s+/g, ' ').trim();
  return s.length >= 2 && s.length <= 800 ? s : null;
}
const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
function cleanContext(c) {
  if (!c || typeof c !== 'object') return null;
  const out = {};
  for (const k of ['view', 'domain', 'useCase', 'technology', 'theme']) if (typeof c[k] === 'string' && ID.test(c[k])) out[k] = c[k];
  return Object.keys(out).length ? out : null;
}
function cleanFilters(f) {
  if (!f || typeof f !== 'object') return {};
  const out = {}, arr = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(x)).slice(0, 12) : undefined);
  for (const k of ['collections', 'domains', 'technologies', 'jurisdictions', 'sourceTypes', 'knowledge']) { const v = arr(f[k]); if (v && v.length) out[k] = v; }
  if (f.lang === 'en' || f.lang === 'ar') out.lang = f.lang;
  if (f.excludeSynthetic === true) out.excludeSynthetic = true;
  if (f.currentOnly === true) out.currentOnly = true;
  return out;
}
module.exports = { headers, cors, clientIp, limiter, adminAuthorised, clientKeyOk, readJson, cleanQuestion, cleanContext, cleanFilters, safeEqual };
