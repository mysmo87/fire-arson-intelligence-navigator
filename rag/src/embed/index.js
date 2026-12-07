'use strict';
/* Embedding providers behind one interface, so the service is not tied to one vendor:
     info()                  { provider, model, dims }
     embedQuery(text)        Float32Array (unit length) or null
     embedPassages(texts)    Float32Array[] or null
   "local": an open multilingual model run in process on the CPU (default; no per-call cost).
   "none":  keyword search only. Further providers (a hosted embeddings API) plug in here with the
   same three functions; the index records which model built it and is rebuilt when that changes. */
function create(cfg, log = console) {
  const p = cfg.embedding.provider;
  if (p === 'none') return require('./none').create();
  if (p === 'local') return require('./local').create(cfg, log);
  throw new Error(`EMBEDDING_PROVIDER "${p}" has no adapter yet. Use "local" or "none".`);
}
module.exports = { create };
