'use strict';
/* Fire & Arson Intelligence Navigator, Version 2.0: knowledge base and retrieval service.
   A separate backend from the public site. Public endpoints answer retrieval requests from the
   portal; admin endpoints (ingestion, reindexing, the review queue) need RAG_ADMIN_TOKEN and are
   not reachable from browsers. No secret is ever returned, logged or written to disk.

   Public   GET  /health                 liveness and index status
            GET  /v1/meta                collections and index summary
            POST /v1/retrieve            hybrid retrieval with citations and navigation
            POST /v1/ask                 the same passages, then a written answer that cites them,
                                         streamed as server-sent events (off unless switched on)
            GET  /v1/documents/:id       catalogue details of one document (no full text)
   Admin    GET  /admin/stats            store statistics
            GET  /admin/registry         registry validation report
            GET  /admin/review           documents waiting for a person to review
            POST /admin/reindex          rebuild or update the index ({ "full": true } to rebuild)
            POST /admin/acquire          acquire permitted documents ({ "ids": [...] } optional)
            POST /admin/review/approve   release a held document after a person has reviewed it
            POST /admin/upload/:id       submit a file a person downloaded under its licence, for an
                                         open document whose host does not serve automated clients
                                         (PDF, HTML or plain text body; same permission and screening) */
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const Config = require('./config');
const log = require('./log');
const Sec = require('./http/security');
const { MemoryStore } = require('./store/memory');
const Embed = require('./embed');
const Hybrid = require('./search/hybrid');
const Assemble = require('./search/assemble');
const Registry = require('./registry');
const { build } = require('./kb/build');
const Answer = require('./answer');
const VERSION = require('../package.json').version;

function createApp({ cfg = Config.load(), store = null, embedder = undefined, logger = log, llmClient = null } = {}) {
  if (embedder === undefined) embedder = cfg.embedding.provider === 'none' ? null : Embed.create(cfg, logger);
  const answers = Answer.create(cfg, { client: llmClient, logger });
  const state = { store, search: null, busy: null, startedAt: new Date().toISOString(), ready: false, error: null };
  const cors = Sec.cors(cfg), limit = Sec.limiter(cfg), adminLimit = Sec.limiter({ security: { ...cfg.security, rateLimitPerMinute: 20, rateLimitBurst: 5, dailyRequestCap: 500 } });
  const setStore = s => { state.store = s; state.search = Hybrid.create({ store: s, embedder, cfg, log: logger }); state.ready = true; };
  if (store) setStore(store);

  async function init() {
    if (state.store) return;
    try {
      if (cfg.store === 'pgvector') {
        const { PgStore } = require('./store/pgvector');
        const pg = await new PgStore(cfg, { dims: embedder ? embedder.info().dims || 384 : 384 }).init();
        if (!pg.meta.documents) { logger.info('empty database; building the index'); await pg.syncFrom((await build(cfg, { embedder, log: logger })).store); }
        setStore(pg);
      } else if (MemoryStore.exists(cfg.indexDir)) setStore(await MemoryStore.load(cfg.indexDir));
      else { logger.info('no index found; building from the Navigator knowledge'); setStore((await build(cfg, { embedder, log: logger })).store); }
      if (embedder) embedder.ready().catch(e => logger.warn('embedding model unavailable; keyword search only', { error: e.message }));
    } catch (e) { state.error = 'index unavailable'; logger.error('index load failed', { error: e.message }); }
  }

  const send = (res, status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
  const fail = (res, status, code, message) => send(res, status, { error: code, message });

  async function titles(ids, prefix) {
    const out = [];
    for (const id of ids) { const d = await state.store.getDoc(prefix(id)); out.push({ id, title: d ? d.title : null, navigate: d ? d.navigate : null }); }
    return out;
  }

  async function retrieve(body) {
    const question = Sec.cleanQuestion(body.question);
    if (!question) return [400, { error: 'invalid-question', message: 'question must be text of 2 to 800 characters' }];
    const lang = body.lang === 'ar' || body.lang === 'en' ? body.lang : undefined;
    const topK = Number.isInteger(body.topK) && body.topK > 0 ? Math.min(body.topK, 12) : undefined;
    const r = await state.search.search(question, { lang, context: Sec.cleanContext(body.context), filters: Sec.cleanFilters(body.filters), topK });
    return [200, {
      lang: r.signals.lang, coverage: r.signals.coverage, citations: Assemble.citations(r.results),
      related: {
        useCases: await titles(r.related.useCases, id => { const [d, u] = id.split('/'); return `fain:domain/${d}/use-case/${u}`; }),
        technologies: await titles(r.related.technologies, id => `fain:technology/${id}`),
        domains: await titles(r.related.domains, id => `fain:domain/${id}`)
      },
      signals: { semantic: r.signals.semantic, jurisdictions: r.signals.jurisdictions, externalSources: r.signals.externalSources, illustrative: r.signals.illustrative }
    }, r.results, question];
  }

  /* POST /v1/ask: the passages first (as /v1/retrieve returns them), then the written answer as it is
     produced. Events: passages, delta { t }, done { answer, refs, lang, truncated }, and notice { code }
     when no answer is written (no-evidence, answer-cap, answer-limit, answer-declined,
     answer-unavailable); the passages stay usable in every case. */
  async function ask(req, res, client, body, setNote) {
    const [s, b, results, question] = await retrieve(body);
    if (s !== 200) return send(res, s, b);
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' });
    const ev = (name, data) => { if (!res.writableEnded && !res.destroyed) res.write(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`); };
    const note = { lang: b.lang, coverage: b.coverage, results: b.citations.length };
    setNote(note);
    ev('passages', b);
    if (!b.citations.length || b.coverage === 'none') { ev('notice', { code: 'no-evidence' }); note.answer = 'no-evidence'; return res.end(); }
    const q = answers.quota.take(client);
    if (!q.ok) { const code = q.reason === 'visitor' ? 'answer-limit' : 'answer-cap'; ev('notice', { code }); note.answer = code; return res.end(); }
    const ac = new AbortController();
    res.on('close', () => { if (!res.writableFinished) ac.abort(); });
    const ping = setInterval(() => { if (!res.writableEnded) res.write(': ping\n\n'); }, 10e3);
    let wrote = false;
    try {
      const a = await answers.write({ question, results, signal: ac.signal, onText: t => { wrote = true; ev('delta', { t }); } });
      if (a.stop === 'refusal' || !a.text) { ev('notice', { code: 'answer-declined' }); note.answer = 'declined'; }
      else { ev('done', { answer: a.text, refs: a.refs, lang: a.lang, truncated: a.stop === 'max_tokens' }); note.answer = 'written'; }
    } catch (e) {
      if (!wrote) answers.quota.give(client);
      note.answer = ac.signal.aborted ? 'cancelled' : 'failed';
      if (!ac.signal.aborted) { logger.warn('answer failed', { error: e.name, status: e.status || null }); ev('notice', { code: 'answer-unavailable' }); }
    } finally { clearInterval(ping); }
    return res.end();
  }

  function readRaw(req, max) {
    return new Promise((resolve, reject) => {
      const parts = []; let n = 0;
      req.on('data', c => { n += c.length; if (n > max) { reject(new Error('too large')); req.destroy(); } else parts.push(c); });
      req.on('end', () => resolve(Buffer.concat(parts)));
      req.on('error', reject);
    });
  }

  function exclusive(name, fn) {
    if (state.busy) return Promise.resolve([409, { error: 'busy', message: `${state.busy} is already running` }]);
    state.busy = name;
    return fn().finally(() => { state.busy = null; });
  }

  async function admin(req, res, route, url) {
    if (route === 'GET /admin/stats') return send(res, 200, { ...(await state.store.stats()), busy: state.busy, startedAt: state.startedAt });
    if (route === 'GET /admin/registry') { const r = Registry.load(cfg); const by = k => r.entries.reduce((o, e) => ((o[e[k]] = (o[e[k]] || 0) + 1), o), {}); return send(res, 200, { entries: r.entries.length, byStatus: by('status'), byCollection: by('collection'), byIngestion: by('ingestion'), rejected: r.rejected }); }
    if (route === 'GET /admin/review') {
      const r = Registry.load(cfg), q = r.entries.filter(e => e.ingestion === 'review').map(e => ({ id: e.id, title: e.title, publisher: e.publisher, licence: e.licence, url: e.url }));
      const reviewFile = path.join(cfg.dataDir, 'review.json');
      const flagged = fs.existsSync(reviewFile) ? JSON.parse(fs.readFileSync(reviewFile, 'utf8')) : [];
      return send(res, 200, { licenceReview: q, contentReview: flagged });
    }
    if (route === 'POST /admin/reindex') {
      const body = await Sec.readJson(req, 4096).catch(() => ({}));
      const [s, b] = await exclusive('reindex', async () => { const r = await build(cfg, { embedder, log: logger, full: body.full === true });
        let sync = null;
        if (state.store.kind === 'pgvector') { sync = await state.store.syncFrom(r.store); setStore(state.store); } else setStore(r.store);
        return [200, { ok: true, counts: r.counts, build: r.store.meta.build, sync }]; });
      return send(res, s, b);
    }
    if (route === 'POST /admin/acquire') {
      const body = await Sec.readJson(req, 16384).catch(() => ({}));
      const Acquire = require('./ingest/acquire');
      const ids = Array.isArray(body.ids) ? body.ids.filter(x => typeof x === 'string').slice(0, 300) : null;
      const [s, b] = await exclusive('acquire', async () => [200, await Acquire.run(cfg, { ids, log: logger, dryRun: body.dryRun === true })]);
      return send(res, s, b);
    }
    const up = /^POST \/admin\/upload\/([a-z0-9][a-z0-9.-]{0,120})$/.exec(route);
    if (up) {
      const Acquire = require('./ingest/acquire');
      const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (!['application/pdf', 'text/html', 'text/plain'].includes(type)) return fail(res, 415, 'unsupported-media-type', 'Send the file as application/pdf, text/html or text/plain');
      let buf;
      try { buf = await readRaw(req, Acquire.MAX_BYTES); } catch (e) { return fail(res, 413, 'too-large', 'The file is larger than the limit'); }
      const [s2, b] = await exclusive('upload', async () => { const r = await Acquire.submit(cfg, up[1], buf, type); return [r.status === 'refused' ? 403 : 200, r]; });
      return send(res, s2, s2 === 200 && b.status === 'acquired' ? { ...b, next: 'POST /admin/reindex to index it' } : b);
    }
    if (route === 'POST /admin/review/approve') {
      const body = await Sec.readJson(req, 4096).catch(() => ({}));
      const ok = typeof body.id === 'string' && require('./ingest/acquire').approve(cfg, body.id);
      return send(res, ok ? 200 : 404, ok ? { ok: true, next: 'POST /admin/reindex to index it' } : { error: 'not-found', message: 'No held document with that id' });
    }
    return fail(res, 404, 'not-found', 'No such endpoint');
  }

  async function handle(req, res) {
    const t0 = Date.now(), url = new URL(req.url, 'http://localhost'), p = url.pathname.replace(/\/+$/, '') || '/';
    const route = `${req.method} ${p.startsWith('/v1/documents/') ? '/v1/documents/:id' : p}`;
    const client = log.clientId(Sec.clientIp(req, cfg.security.trustProxy));
    Sec.headers(res);
    let note = {};
    res.on('finish', () => logger.info('request', { route, status: res.statusCode, ms: Date.now() - t0, client, ...note }));
    try {
      const isAdmin = p.startsWith('/admin');
      if (isAdmin) {
        if (!cfg.security.adminToken) return fail(res, 404, 'not-found', 'No such endpoint');
        if (req.headers.origin) return fail(res, 403, 'forbidden', 'Not available from a browser');
        const rl = adminLimit('admin:' + client); if (!rl.ok) { res.setHeader('Retry-After', rl.retryAfter); return fail(res, 429, 'rate-limited', 'Too many requests'); }
        if (!Sec.adminAuthorised(req, cfg)) { await new Promise(r => setTimeout(r, 250)); return fail(res, 401, 'unauthorised', 'Admin token required'); }
        if (!state.ready) return fail(res, 503, 'starting', 'The index is loading');
        return await admin(req, res, route, url);
      }
      const c = cors(req, res);
      if (!c.ok) return fail(res, 403, 'origin-not-allowed', 'This origin may not use the service');
      if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
      if (route === 'GET /health') return send(res, state.error ? 503 : 200, { status: state.error ? 'degraded' : state.ready ? 'ok' : 'starting', version: VERSION,
        index: state.store ? { documents: state.store.docs.size, built: (state.store.meta || {}).built || null } : null, embedding: embedder ? embedder.info().model : null, copilot: { enabled: answers.enabled() }, answers: { enabled: answers.enabled() } });
      if (!Sec.clientKeyOk(req, cfg)) return fail(res, 401, 'client-key', 'A valid client key is required');
      const rl = limit(client); if (!rl.ok) { res.setHeader('Retry-After', rl.retryAfter); return fail(res, 429, rl.reason === 'daily-cap' ? 'daily-cap' : 'rate-limited', 'Too many requests; try again shortly'); }
      if (!state.ready) return fail(res, 503, 'starting', 'The knowledge base is loading; try again shortly');
      if (route === 'GET /v1/meta') {
        const s = await state.store.stats();
        return send(res, 200, { version: VERSION, documents: s.documents, chunks: s.chunks, byCollection: s.byCollection, byKnowledge: s.byKnowledge, built: s.meta.built || null, embedding: (s.meta.embedding || {}).model || null, languages: ['en', 'ar'] });
      }
      if (route === 'POST /v1/retrieve') {
        const body = await Sec.readJson(req, cfg.security.maxBodyBytes);
        const [s, b] = await retrieve(body);
        note = { lang: b.lang, coverage: b.coverage, results: (b.citations || []).length, ...(cfg.logQueries && body.question ? { q: String(body.question).slice(0, 120) } : {}) };
        return send(res, s, b);
      }
      if (route === 'GET /v1/documents/:id') {
        const id = decodeURIComponent(p.slice('/v1/documents/'.length));
        if (!/^(fain|ext):[A-Za-z0-9/._-]{1,160}$/.test(id)) return fail(res, 400, 'invalid-id', 'Malformed document id');
        const d = await state.store.getDoc(id); if (!d) return fail(res, 404, 'not-found', 'No such document');
        const { checksum, links, meta, ...pub } = d;
        return send(res, 200, pub);
      }
      if (route === 'POST /v1/ask') {
        if (!answers.enabled()) return fail(res, 503, 'copilot-not-enabled', 'Answer generation is not enabled on this service');
        const body = await Sec.readJson(req, cfg.security.maxBodyBytes);
        return await ask(req, res, client, body, n => { note = Object.assign(n, cfg.logQueries && body.question ? { q: String(body.question).slice(0, 120) } : {}); });
      }
      return fail(res, 404, 'not-found', 'No such endpoint');
    } catch (e) {
      if (e.status) return fail(res, e.status, 'bad-request', e.message);
      logger.error('request failed', { route, error: e.message });
      return fail(res, 500, 'server-error', 'Something went wrong');
    }
  }
  return { handle, init, state, answersEnabled: () => answers.enabled() };
}

function start() {
  const cfg = Config.load(); log.setLevel(cfg.logLevel);
  const app = createApp({ cfg });
  const server = http.createServer((req, res) => app.handle(req, res));
  server.requestTimeout = 30e3; server.headersTimeout = 15e3; server.keepAliveTimeout = 5e3;
  server.listen(cfg.port, cfg.host, () => log.info('listening', { port: cfg.port, store: cfg.store, embedding: cfg.embedding.provider, admin: !!cfg.security.adminToken, copilot: app.answersEnabled() }));
  app.init();
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
  return server;
}
if (require.main === module) start();
module.exports = { createApp, start };
