#!/usr/bin/env node
'use strict';
/* npm run report: the acquisition report (knowledge/reports/acquisition-report.md and .json) from the
   registry, the acquisition log and the review queue. Four statuses, as the registry records them:
     acquired and authorised   open licence that allows reuse; full text acquired and indexed
     licence required          copyrighted or licensed (standards, codes, paywalled articles)
     metadata and reference    readable but no reuse grant, or held for review: catalogue record only
     unavailable               withdrawn, dead link or not reachable
   plus coverage by collection, domain, technology and use case, and the gaps. */
const fs = require('node:fs');
const path = require('node:path');
const cfg = require('../src/config').load();
const Registry = require('../src/registry');

const COLLECTIONS = { '01': 'Standards and guidelines', '02': 'Fire science research', '03': 'Firefighting and emergency response', '04': 'Digital forensics',
  '05': 'Arson intelligence and insurance fraud', '06': 'AI and emerging technologies', '07': 'UAE and regional', '08': 'Existing Navigator knowledge' };
const DOMAIN = { 'emergency-response': 'Firefighting and emergency response', 'origin-cause': 'Fire origin and cause investigation', 'arson-intelligence': 'Arson intelligence and serial fire analysis',
  'digital-forensics': 'Digital forensics and evidence management', 'insurance-fraud': 'Insurance fraud detection', 'prevention-risk': 'Fire prevention and risk assessment', 'ai-agentic': 'AI assistants and agentic workflows' };

const reg = Registry.load(cfg);
const acqFile = path.join(cfg.dataDir, 'acquisition.json'), revFile = path.join(cfg.dataDir, 'review.json');
const acq = fs.existsSync(acqFile) ? JSON.parse(fs.readFileSync(acqFile, 'utf8')).results : {};
const review = fs.existsSync(revFile) ? JSON.parse(fs.readFileSync(revFile, 'utf8')) : [];
const processed = new Set(fs.existsSync(path.join(cfg.dataDir, 'processed')) ? fs.readdirSync(path.join(cfg.dataDir, 'processed')).map(f => f.replace(/\.json$/, '')) : []);

/* an authorised document that automated acquisition could not obtain is "unavailable" for that
   route, with the cause; its open licence still lets a person add it (npm run submit) */
function bucket(e) {
  if (e.status === 'unavailable') return 'unavailable';
  if (e.status === 'licence-required') return 'licence-required';
  if (e.status === 'authorised') return processed.has(e.id) ? 'acquired' : review.find(r => r.id === e.id) ? 'metadata-only' : acq[e.id] ? 'unavailable' : 'authorised-pending';
  return 'metadata-only';
}
function cause(a) {
  if (!a) return null;
  const r = a.reason || '';
  if (a.status === 'skipped' || /HTTP 40[13]|HTTP 429|challenge|robots/.test(r)) return 'host refuses automated access';
  if (/sign-in or cookie gate/.test(r)) return 'sign-in or cookie gate';
  if (/^network/.test(r)) return 'host not reachable from the build environment';
  if (/OCR/.test(r)) return 'scanned PDF (needs OCR)';
  if (/landing/.test(r)) return 'landing page, not the document';
  return 'other: ' + r;
}
const rows = reg.entries.map(e => ({ ...e, bucket: bucket(e), acquisition: acq[e.id] || null, held: review.find(r => r.id === e.id) || null }));
for (const r of rows) r.cause = r.bucket === 'unavailable' && r.status === 'authorised' ? cause(r.acquisition) : null;
const count = (xs, k) => xs.reduce((o, x) => ((o[x[k]] = (o[x[k]] || 0) + 1), o), {});
const byCol = Object.fromEntries(Object.keys(COLLECTIONS).filter(c => c !== '08').map(c => [c, count(rows.filter(r => r.collection === c), 'bucket')]));
const cover = (key, vocab) => Object.fromEntries(vocab.map(v => { const xs = rows.filter(r => (r[key] || []).includes(v)); return [v, { registered: xs.length, fullText: xs.filter(r => r.bucket === 'acquired').length }]; }));
const useCases = Object.entries(Registry.VOCAB.useCases).flatMap(([d, us]) => us.map(u => `${d}/${u}`));
const coverage = { domains: cover('domains', Registry.VOCAB.domains), technologies: cover('technologies', Registry.VOCAB.technologies), useCases: cover('use_cases', useCases) };
const gaps = {
  useCasesWithoutFullText: useCases.filter(u => !coverage.useCases[u].fullText),
  useCasesWithoutAnySource: useCases.filter(u => !coverage.useCases[u].registered),
  technologiesWithoutFullText: Registry.VOCAB.technologies.filter(t => !coverage.technologies[t].fullText),
  thinCollections: Object.entries(byCol).filter(([, v]) => (v.acquired || 0) < 5).map(([c]) => c)
};
const summary = { generated: new Date().toISOString(), registered: rows.length, rejectedByValidation: reg.rejected.length, byStatus: count(rows, 'bucket'), byCollection: byCol,
  unavailableByCause: count(rows.filter(r => r.cause), 'cause'),
  acquisition: count(Object.values(acq), 'status'), heldForReview: review.length };

const out = { summary, coverage, gaps, rejected: reg.rejected, documents: rows.map(r => ({ id: r.id, title: r.title, publisher: r.publisher, published: r.published, edition: r.edition, url: r.url, collection: r.collection,
  jurisdiction: r.jurisdiction, licence: r.licence, ingestion: r.ingestion, status: r.bucket, acquisition: r.acquisition && { status: r.acquisition.status, reason: r.acquisition.reason || null, pages: r.acquisition.pages || null, chunks: r.acquisition.chunks || null },
  verification: r.verification, verified: r.verified, currency: r.currency })) };
const dir = path.join(cfg.root, 'knowledge', 'reports'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'acquisition-report.json'), JSON.stringify(out, null, 1));

/* Markdown */
const esc = s => String(s == null ? '' : s).replace(/\|/g, '/').replace(/\n/g, ' ');
const LABEL = { acquired: 'Acquired and authorised', 'licence-required': 'Licence required', 'metadata-only': 'Metadata and reference only', unavailable: 'Unavailable for automated acquisition', 'authorised-pending': 'Authorised, not yet attempted' };
const md = [];
md.push('# Knowledge base acquisition report', '', `Generated ${summary.generated.slice(0, 16).replace('T', ' ')} UTC from the registry (knowledge/registry), the acquisition log and the review queue.`, '');
md.push('## Summary', '', '| Status | Documents |', '|---|---|', ...Object.entries(LABEL).map(([k, l]) => `| ${l} | ${summary.byStatus[k] || 0} |`), `| **Registered in total** | **${rows.length}** |`, '');
if (summary.heldForReview) md.push(`${summary.heldForReview} acquired document(s) are held for review and are not indexed until a person approves them.`, '');
if (reg.rejected.length) md.push(`${reg.rejected.length} registry entr${reg.rejected.length === 1 ? 'y was' : 'ies were'} rejected by validation and excluded (listed at the end).`, '');
if (Object.keys(summary.unavailableByCause).length) md.push('Unavailable documents all have open licences: a person can download each one and add it with `npm run submit` (or `POST /admin/upload/:id`), where it passes the same permission check and screening.', '', '| Cause | Documents |', '|---|---|', ...Object.entries(summary.unavailableByCause).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`), '');
md.push('## By collection', '', '| Collection | Acquired | Licence required | Metadata only | Unavailable | Not yet attempted |', '|---|---|---|---|---|---|',
  ...Object.entries(byCol).map(([c, v]) => `| ${c} ${COLLECTIONS[c]} | ${v.acquired || 0} | ${v['licence-required'] || 0} | ${v['metadata-only'] || 0} | ${v.unavailable || 0} | ${v['authorised-pending'] || 0} |`), '');
md.push('## Coverage by domain', '', '| Domain | Registered | Full text |', '|---|---|---|', ...Object.entries(coverage.domains).map(([d, v]) => `| ${DOMAIN[d]} | ${v.registered} | ${v.fullText} |`), '');
md.push('## Coverage by technology', '', '| Technology | Registered | Full text |', '|---|---|---|', ...Object.entries(coverage.technologies).map(([t, v]) => `| ${t} | ${v.registered} | ${v.fullText} |`), '');
md.push('## Gaps', '', `- Use cases with no full-text external source: ${gaps.useCasesWithoutFullText.length ? gaps.useCasesWithoutFullText.join(', ') : 'none'}`,
  `- Use cases with no registered external source at all: ${gaps.useCasesWithoutAnySource.length ? gaps.useCasesWithoutAnySource.join(', ') : 'none'}`,
  `- Technologies with no full-text external source: ${gaps.technologiesWithoutFullText.length ? gaps.technologiesWithoutFullText.join(', ') : 'none'}`,
  `- Collections with fewer than five acquired documents: ${gaps.thinCollections.length ? gaps.thinCollections.map(c => `${c} ${COLLECTIONS[c]}`).join(', ') : 'none'}`, '');
for (const [k, l] of Object.entries(LABEL)) {
  const xs = rows.filter(r => r.bucket === k).sort((a, b) => a.collection.localeCompare(b.collection) || a.title.localeCompare(b.title));
  if (!xs.length) continue;
  md.push(`## ${l} (${xs.length})`, '', '| Coll. | Title | Publisher | Date / edition | Licence | Note |', '|---|---|---|---|---|---|');
  for (const r of xs) {
    const note = r.held ? `held for review: ${r.held.reasons.join('; ')}` : r.cause ? r.cause : r.acquisition && r.acquisition.status !== 'acquired' && r.acquisition.status !== 'unchanged' ? `${r.acquisition.status}: ${r.acquisition.reason || ''}` : r.acquisition && r.acquisition.pages ? `${r.acquisition.pages} pages, ${r.acquisition.chunks} chunks` : r.acquisition && r.acquisition.chunks ? `${r.acquisition.chunks} chunks` : '';
    md.push(`| ${r.collection} | [${esc(r.title)}](${r.url}) | ${esc(r.publisher)} | ${esc([r.published, r.edition].filter(Boolean).join(', '))} | ${esc(r.licence)} | ${esc(note)} |`);
  }
  md.push('');
}
if (reg.rejected.length) md.push('## Rejected by validation', '', ...reg.rejected.map(r => `- ${r.file} ${r.id}: ${r.errors.join('; ')}`), '');
fs.writeFileSync(path.join(dir, 'acquisition-report.md'), md.join('\n'));
console.log(JSON.stringify(summary, null, 1));
