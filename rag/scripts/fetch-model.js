#!/usr/bin/env node
'use strict';
/* Build step: downloads the embedding model into RAG_DATA_DIR/models so the running service needs no
   download (set EMBEDDING_ALLOW_DOWNLOAD=false at run time). Does nothing for EMBEDDING_PROVIDER=none. */
const cfg = require('../src/config').load();
if (cfg.embedding.provider !== 'local') { console.log('no local model needed'); process.exit(0); }
require('../src/embed').create(cfg, console).ready().then(() => console.log('model ready in', cfg.modelDir)).catch(e => { console.error('model download failed:', e.message); process.exit(1); });
