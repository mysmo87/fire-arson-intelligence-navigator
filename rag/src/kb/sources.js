'use strict';
/* Every source of knowledge base documents, as { doc, chunks } pairs:
     - Collection 08, the Navigator's own knowledge (always, from the portal's context layer)
     - Collections 01 to 07, external documents acquired under an ingestion permission and
       processed by scripts/acquire.js into RAG_DATA_DIR/processed/<id>.json
   Registry entries that are reference or metadata only are indexed as catalogue records (their
   verified bibliographic details and official link), never as full text. */
const fs = require('node:fs');
const path = require('node:path');
const Navigator = require('../ingest/navigator');
const Registry = require('../registry');

function navigator(cfg) {
  const { docs, nav, release } = Navigator.load(cfg);
  return docs.map(d => Navigator.toKb(d, nav, release));
}
function processed(cfg) {
  const dir = path.join(cfg.dataDir, 'processed');
  if (!fs.existsSync(dir)) return [];
  const reg = Registry.load(cfg), ok = new Set(reg.entries.filter(e => e.ingestion === 'permitted' && e.retrieval === 'full-text').map(e => 'ext:' + e.id));
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    /* a processed file is used only while its registry entry still permits full-text ingestion */
    .filter(p => ok.has(p.doc.id));
}
function catalogue(cfg) {
  const reg = Registry.load(cfg), haveText = new Set(processed(cfg).map(p => p.doc.registryId));
  return reg.entries.filter(e => e.retrieval !== 'none' && !haveText.has(e.id)).map(e => Registry.catalogueRecord(e, cfg));
}
function all(cfg) { return [...navigator(cfg), ...processed(cfg), ...catalogue(cfg)]; }
module.exports = { navigator, processed, catalogue, all };
