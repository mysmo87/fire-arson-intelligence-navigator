'use strict';
/* Configuration of the knowledge base and retrieval service, from environment variables only.
   Secrets (database URL, provider keys, the admin token) are read here and never sent to a client,
   logged or written to disk. See .env.example for every variable. */
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const env = process.env;
const num = (v, d, min = 0) => { const n = Number(v); return Number.isFinite(n) && n >= min ? n : d; };
const bool = (v, d) => (v == null || v === '' ? d : /^(1|true|yes|on)$/i.test(String(v)));
const list = (v, d) => (v ? String(v).split(',').map(s => s.trim()).filter(Boolean) : d);

function load() {
  const c = {
    root: ROOT,
    port: num(env.PORT, 8790, 1),
    host: env.HOST || '0.0.0.0',
    dataDir: path.resolve(env.RAG_DATA_DIR || path.join(ROOT, 'data')),
    portalUrl: (env.PORTAL_URL || 'https://mysmo87.github.io/fire-arson-intelligence-navigator').replace(/\/$/, ''),
    /* storage: an in-process index persisted to disk ("memory") or PostgreSQL with pgvector */
    store: (env.RAG_STORE || 'memory').toLowerCase(),
    databaseUrl: env.DATABASE_URL || null,
    /* embeddings: a local open model by default (no per-call cost); "none" runs keyword search only */
    embedding: {
      provider: (env.EMBEDDING_PROVIDER || 'local').toLowerCase(),
      model: env.EMBEDDING_MODEL || 'Xenova/multilingual-e5-small',
      dtype: env.EMBEDDING_DTYPE || 'q8',
      /* passages per model call: smaller batches lower the memory peak of a large build */
      batch: Math.max(1, Math.min(64, Number(env.EMBEDDING_BATCH) || 16)),
      allowDownload: bool(env.EMBEDDING_ALLOW_DOWNLOAD, true)
    },
    /* written answers (Phase D stage 2): off unless switched on and a key is set. The key itself is
       read by the Anthropic SDK from ANTHROPIC_API_KEY and is not held in this object. */
    llm: {
      enabled: bool(env.COPILOT_ENABLED, false),
      provider: (env.LLM_PROVIDER || 'anthropic').toLowerCase(),
      model: env.LLM_MODEL || 'claude-sonnet-5-5',
      effort: ['low', 'medium', 'high'].includes(String(env.LLM_EFFORT || '').toLowerCase()) ? env.LLM_EFFORT.toLowerCase() : 'low',
      maxTokens: Math.min(num(env.LLM_MAX_TOKENS, 3000, 500), 8000),
      /* answers per day across all visitors, and per visitor; the day runs in this time zone */
      dailyCap: num(env.ANSWER_DAILY_CAP, 75, 0),
      perVisitorDaily: num(env.ANSWER_PER_VISITOR_DAILY, 25, 1),
      timeZone: env.ANSWER_TIME_ZONE || 'Asia/Dubai',
      hasKey: Boolean(env.ANTHROPIC_API_KEY)
    },
    security: {
      corsOrigins: list(env.CORS_ORIGINS, ['https://mysmo87.github.io', 'http://localhost:4310']),
      adminToken: env.RAG_ADMIN_TOKEN || null, // admin endpoints are disabled when unset
      publicKey: env.RAG_PUBLIC_KEY || null,   // optional key for the public endpoints
      rateLimitPerMinute: num(env.RATE_LIMIT_PER_MINUTE, 30, 1),
      rateLimitBurst: num(env.RATE_LIMIT_BURST, 10, 1),
      maxBodyBytes: num(env.MAX_BODY_BYTES, 16384, 1024),
      dailyRequestCap: num(env.DAILY_REQUEST_CAP, 5000, 1),
      trustProxy: bool(env.TRUST_PROXY, true)
    },
    retrieval: {
      topK: num(env.RETRIEVAL_TOP_K, 8, 1),
      candidates: num(env.RETRIEVAL_CANDIDATES, 60, 10),
      maxPerDocument: num(env.RETRIEVAL_MAX_PER_DOCUMENT, 2, 1)
    },
    logQueries: bool(env.LOG_QUERIES, false),
    logLevel: env.LOG_LEVEL || 'info'
  };
  c.indexDir = path.join(c.dataDir, 'index');
  c.rawDir = path.join(c.dataDir, 'raw');
  /* the model cache sits with the application, not on the data volume, so a build step can fill it */
  c.modelDir = path.resolve(env.RAG_MODEL_DIR || path.join(ROOT, 'data', 'models'));
  return c;
}
module.exports = { load, ROOT };
