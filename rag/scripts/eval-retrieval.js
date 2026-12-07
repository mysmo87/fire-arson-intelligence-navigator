#!/usr/bin/env node
'use strict';
/* npm run eval [-- --k 5] [-- --keyword-only] [-- --json out.json] [-- --set file.json] [-- --collections 08]
   Retrieval quality on eval/retrieval-set.json: hit rate at k (recall@k: at least one expected
   document in the top k), MRR (mean reciprocal rank of the first relevant result) and nDCG@k,
   overall and by language and domain. Document level: several chunks of one document count once. */
const fs = require('node:fs');
const path = require('node:path');
const cfg = require('../src/config').load();
const { MemoryStore } = require('../src/store/memory');
const Embed = require('../src/embed');
const Hybrid = require('../src/search/hybrid');

(async () => {
  const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const K = Number(arg('--k', 5)), collections = arg('--collections') ? arg('--collections').split(',') : null;
  const set = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'eval', arg('--set', 'retrieval-set.json')), 'utf8'));
  const store = await MemoryStore.load(cfg.indexDir);
  const embedder = args.includes('--keyword-only') ? null : Embed.create(cfg, { info() {}, warn() {} });
  const search = Hybrid.create({ store, embedder, cfg: { ...cfg, retrieval: { ...cfg.retrieval, topK: 10 } }, log: { warn() {} } });
  /* the real-world maturity record of an expected use case is also relevant (same use case, its applications) */
  const widen = exp => exp.flatMap(e => { const m = /^fain:domain\/([^/]+)\/use-case\/([^/]+)$/.exec(e); return m ? [e, `fain:domain/${m[1]}/maturity/${m[2]}`] : [e]; });
  const rel = (id, exp) => widen(exp).some(e => id === e || id.startsWith(e.endsWith('/') ? e : e + '/') || id.startsWith(e + '#'));
  const rows = [];
  for (const it of set.items) {
    const t0 = Date.now();
    const r = await search.search(it.q, { context: it.context, topK: 10, filters: collections ? { collections } : undefined });
    const ids = [...new Set(r.results.map(x => x.doc.id))];
    const first = ids.findIndex(id => rel(id, it.expect));
    const gains = ids.slice(0, K).map(id => (rel(id, it.expect) ? 1 : 0));
    const dcg = gains.reduce((s, g, i) => s + g / Math.log2(i + 2), 0);
    const ideal = Array.from({ length: Math.min(K, it.expect.length) }, (_, i) => 1 / Math.log2(i + 2)).reduce((a, b) => a + b, 0);
    rows.push({ id: it.id, lang: it.lang, domain: it.id.split('-')[0], hit: first >= 0 && first < K, rr: first >= 0 ? 1 / (first + 1) : 0, ndcg: ideal ? dcg / ideal : 0, first: first + 1, ms: Date.now() - t0, top: ids.slice(0, 3) });
  }
  const agg = xs => ({ n: xs.length, recall: +(xs.filter(x => x.hit).length / xs.length).toFixed(3), mrr: +(xs.reduce((s, x) => s + x.rr, 0) / xs.length).toFixed(3), ndcg: +(xs.reduce((s, x) => s + x.ndcg, 0) / xs.length).toFixed(3) });
  const group = k => Object.fromEntries([...new Set(rows.map(r => r[k]))].map(v => [v, agg(rows.filter(r => r[k] === v))]));
  const out = { k: K, mode: embedder ? 'hybrid' : 'keyword-only', collections, overall: agg(rows), byLang: group('lang'), byArea: group('domain'), misses: rows.filter(r => !r.hit).map(r => ({ id: r.id, firstRelevant: r.first || null, top: r.top })),
    medianMs: rows.map(r => r.ms).sort((a, b) => a - b)[Math.floor(rows.length / 2)] };
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
