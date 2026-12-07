#!/usr/bin/env node
'use strict';
/* npm run acquire [-- --dry-run] [-- --ids a,b,c]
   Fetches and processes the registry entries whose ingestion is "permitted". Nothing else is fetched.
   Then run `npm run index` to index what was acquired and `npm run report` for the report. */
const cfg = require('../src/config').load();
const log = require('../src/log');
const { run } = require('../src/ingest/acquire');
(async () => {
  const a = process.argv.slice(2), i = a.indexOf('--ids');
  const r = await run(cfg, { ids: i >= 0 ? a[i + 1].split(',') : null, dryRun: a.includes('--dry-run'), log });
  console.log(JSON.stringify({ attempted: r.attempted, count: r.count }, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
