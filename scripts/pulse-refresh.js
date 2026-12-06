'use strict';
/* Industry Pulse refresh for the public site (run by the scheduled GitHub Action every 6 hours).
     node scripts/pulse-refresh.js [--out <file>] [--previous <file or URL>] [--verbose] [--only id,id] [--dry-run]
   Reads every automatic source through its adapter (server/pulse.js: feed, crossref, json), keeps the
   last verified items of any source that fails, and writes the snapshot the site reads (default
   public/data/pulse-feed.json). The previous snapshot is the deployed site's own copy
   (PULSE_PREVIOUS_URL) or the file being replaced, so a failed refresh never empties Industry Pulse
   and source health carries over. A failed refresh is reported, not fatal.
     --verbose  prints, for each source, what was read, why items were filtered and up to three kept titles
     --only     refreshes only the named sources (for checking a source; implies --dry-run)
     --dry-run  prints the result without writing the snapshot */
const fs = require('fs');
const path = require('path');
const { refresh, loadPrevious } = require('../server/pulse');
const PULSE = require('../public/data/pulse.js');

const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const flag = name => process.argv.includes(name);
const OUT = path.resolve(arg('--out') || path.join(__dirname, '..', 'public', 'data', 'pulse-feed.json'));
const ONLY = (arg('--only') || '').split(',').map(s => s.trim()).filter(Boolean);
const VERBOSE = flag('--verbose'), DRY = flag('--dry-run') || ONLY.length > 0;

(async () => {
  const previous = (await loadPrevious(arg('--previous') || process.env.PULSE_PREVIOUS_URL)) || (await loadPrevious(OUT));
  const sources = ONLY.length ? PULSE.sources.filter(s => ONLY.includes(s.id)) : undefined;
  const log = (msg, d) => {
    if (!VERBOSE) { process.stdout.write(`${msg} ${JSON.stringify({ id: d.id, adapter: d.adapter, kept: d.kept, error: d.error })}\n`); return; }
    process.stdout.write(`\n${msg === 'source_ok' ? 'OK  ' : 'FAIL'} ${d.id} [${d.adapter}]\n`);
    if (msg === 'source_ok') {
      process.stdout.write(`     endpoint ${d.endpoint}\n     read ${d.entries} entries, ${d.fetched} dated on the publisher's domain, kept ${d.kept}\n`);
      if (d.filtered && Object.keys(d.filtered).length) process.stdout.write(`     filtered ${JSON.stringify(d.filtered)}\n`);
      if (d.warning) process.stdout.write(`     some feeds failed: ${d.warning}\n`);
      for (const t of d.samples || []) process.stdout.write(`       · ${t}\n`);
    } else process.stdout.write(`     health ${d.health} (${d.consecutiveFailures} consecutive), ${d.cached ? 'last verified items kept' : 'nothing cached'}\n     ${d.error}\n`);
  };
  const snap = await refresh({ previous, sources, log });
  if (!DRY) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(snap, null, 1) + '\n'); }
  const pad = (s, n) => String(s).padEnd(n);
  process.stdout.write(`\nIndustry Pulse: ${snap.status}, ${snap.items.length} items, last successful refresh ${snap.lastSuccessfulRefresh || 'never'}${DRY ? ' (dry run, nothing written)' : ''}\n`);
  process.stdout.write(`Health: ${snap.health.healthy} healthy, ${snap.health.degraded} degraded, ${snap.health.down} down, ${snap.health.curated} curated\n`);
  for (const s of snap.sources) process.stdout.write(`  ${pad(s.id, 22)} ${pad(s.adapter, 9)} ${pad(s.status, 8)} ${pad(s.health, 9)} kept ${pad(s.kept, 3)} ${s.endpoint || ''}${s.error ? '  ' + s.error : ''}\n`);
})().catch(err => { process.stderr.write(`pulse refresh failed: ${err && err.message}\n`); process.exitCode = 0; });
