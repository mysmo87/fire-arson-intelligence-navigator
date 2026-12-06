'use strict';
/* Industry Pulse refresh for the public site (run by the scheduled GitHub Action every 6 hours).
     node scripts/pulse-refresh.js [--out <file>] [--previous <file or URL>]
   Reads every automatic source (server/pulse.js), keeps the last verified items of any source that
   fails, and writes the snapshot the site reads (default public/data/pulse-feed.json). The previous
   snapshot is the deployed site's own copy (PULSE_PREVIOUS_URL) or the file being replaced, so a
   failed refresh never empties Industry Pulse. A failed refresh is reported, not fatal. */
const fs = require('fs');
const path = require('path');
const { refresh, loadPrevious } = require('../server/pulse');

const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const OUT = path.resolve(arg('--out') || path.join(__dirname, '..', 'public', 'data', 'pulse-feed.json'));

(async () => {
  const previous = (await loadPrevious(arg('--previous') || process.env.PULSE_PREVIOUS_URL)) || (await loadPrevious(OUT));
  const snap = await refresh({ previous, log: (msg, d) => process.stdout.write(`${msg} ${JSON.stringify(d)}\n`) });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(snap, null, 1) + '\n');
  const pad = (s, n) => String(s).padEnd(n);
  process.stdout.write(`\nIndustry Pulse: ${snap.status}, ${snap.items.length} items, last successful refresh ${snap.lastSuccessfulRefresh || 'never'}\n`);
  for (const s of snap.sources) process.stdout.write(`  ${pad(s.id, 22)} ${pad(s.status, 8)} kept ${pad(s.kept, 3)} ${s.feed || ''}${s.error ? '  ' + s.error : ''}\n`);
})().catch(err => { process.stderr.write(`pulse refresh failed: ${err && err.message}\n`); process.exitCode = 0; });
