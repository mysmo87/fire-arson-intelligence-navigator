'use strict';
/* A local, open multilingual embedding model (default: multilingual-e5-small, 384 dimensions,
   English and Arabic in one vector space), run with ONNX on the CPU. The e5 family expects the
   prefixes "query: " and "passage: ". Model files are cached in RAG_DATA_DIR/models; with
   EMBEDDING_ALLOW_DOWNLOAD=false the service uses only files already there (download them at
   build time in production). */
const DIMS = { 'Xenova/multilingual-e5-small': 384, 'Xenova/multilingual-e5-base': 768 };

function create(cfg, log) {
  let extractor = null, loading = null;
  const model = cfg.embedding.model;
  async function ready() {
    if (extractor) return true;
    if (!loading) loading = (async () => {
      const t = await import('@huggingface/transformers');
      t.env.cacheDir = cfg.modelDir;
      t.env.allowRemoteModels = cfg.embedding.allowDownload;
      t.env.allowLocalModels = true;
      const t0 = Date.now();
      extractor = await t.pipeline('feature-extraction', model, { dtype: cfg.embedding.dtype });
      log.info('embedding model ready', { model, ms: Date.now() - t0 });
      return true;
    })().catch(e => { loading = null; throw e; });
    return loading;
  }
  async function run(texts) {
    await ready();
    const out = [], B = cfg.embedding.batch || 16;
    for (let i = 0; i < texts.length; i += B) {
      const r = await extractor(texts.slice(i, i + B), { pooling: 'mean', normalize: true });
      const [n, d] = r.dims, data = r.data;
      for (let j = 0; j < n; j++) out.push(Float32Array.from(data.subarray(j * d, (j + 1) * d)));
    }
    return out;
  }
  return {
    info: () => ({ provider: 'local', model, dims: DIMS[model] || null }),
    ready,
    embedQuery: async text => (await run(['query: ' + text]))[0],
    embedPassages: async texts => run(texts.map(t => 'passage: ' + t))
  };
}
module.exports = { create };
