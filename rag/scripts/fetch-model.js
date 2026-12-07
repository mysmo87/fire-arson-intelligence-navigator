#!/usr/bin/env node
'use strict';
/* Build step: downloads the embedding model into the model folder (RAG_MODEL_DIR, by default
   rag/data/models inside the image) so the running service needs no download (set
   EMBEDDING_ALLOW_DOWNLOAD=false at run time). This step always downloads, whatever that setting says:
   hosts such as Railway pass service variables to the build too. Does nothing for
   EMBEDDING_PROVIDER=none. */
const cfg = require('../src/config').load();
if (cfg.embedding.provider !== 'local') { console.log('no local model needed'); process.exit(0); }
cfg.embedding.allowDownload = true;
require('../src/embed').create(cfg, console).ready().then(() => console.log('model ready in', cfg.modelDir)).catch(e => { console.error('model download failed:', e.message); process.exit(1); });
