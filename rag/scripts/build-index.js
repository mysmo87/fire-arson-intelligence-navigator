#!/usr/bin/env node
'use strict';
/* npm run index [-- --full] [-- --no-embed]
   Builds or updates the knowledge base index in RAG_DATA_DIR/index. */
const cfg = require('../src/config').load();
const log = require('../src/log');
const Embed = require('../src/embed');
const { build } = require('../src/kb/build');
(async () => {
  const args = process.argv.slice(2);
  if (args.includes('--no-embed')) cfg.embedding.provider = 'none';
  const embedder = cfg.embedding.provider === 'none' ? null : Embed.create(cfg, log);
  const { counts } = await build(cfg, { embedder, log, full: args.includes('--full') });
  console.log(JSON.stringify(counts));
})().catch(e => { console.error(e); process.exit(1); });
