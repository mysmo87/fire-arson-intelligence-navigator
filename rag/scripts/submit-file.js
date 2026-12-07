#!/usr/bin/env node
'use strict';
/* npm run submit -- --id <registry id> --file <path>
   Adds a file that a person downloaded themselves, under its licence, for an open document whose
   host does not serve automated clients. The registry must permit full-text ingestion; the file is
   screened like a fetched one and may be held for review. Run npm run index afterwards. */
const fs = require('node:fs');
const cfg = require('../src/config').load();
const { submit } = require('../src/ingest/acquire');

(async () => {
  const a = process.argv.slice(2), arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const id = arg('--id'), file = arg('--file');
  if (!id || !file) { console.error('usage: npm run submit -- --id <registry id> --file <path>'); process.exit(2); }
  const buf = fs.readFileSync(file);
  const type = /\.pdf$/i.test(file) ? 'application/pdf' : /\.html?$/i.test(file) ? 'text/html' : 'text/plain';
  const r = await submit(cfg, id, buf, type);
  console.log(JSON.stringify(r, null, 1));
  process.exit(r.status === 'acquired' || r.status === 'unchanged' || r.status === 'held-for-review' ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
