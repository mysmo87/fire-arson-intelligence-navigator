'use strict';
/* Hybrid retrieval: keyword (BM25, with bilingual glossary expansion) and semantic (multilingual
   embeddings) candidates, fused by reciprocal rank, then adjusted for where the person is in the
   portal, for the authority and currency of each source, and for the question's language, and
   capped per document so one long document cannot fill the context.

   search(question, { lang, context, filters, topK }) returns
     { results: [{ chunk, doc, score, why }], related: { useCases, technologies, domains }, signals } */
const glossary = require('./glossary');
const { compile } = require('../store/filters');
const { isArabic } = require('./text');

const RRF_K = 60;
/* authority and source-class weights: authoritative external sources first, the Navigator's own
   curated knowledge next, synthetic and illustrative material last (it stays retrievable, so a
   question about a showcase finds it, but never outranks a published source on a factual point) */
const AUTHORITY = { authoritative: 1.15, 'peer-reviewed': 1.1, 'verified-published': 1.06, 'reference-metadata': 1.0, navigator: 1.0, secondary: 0.95, illustrative: 0.82 };
/* jurisdiction named in the question: sources from that jurisdiction rank higher */
const JURISDICTION = [
  { re: /\b(uae|emirates?|emirati|dubai|abu dhabi|sharjah|ajman|hassantuk)\b|الإمارات|الامارات|دبي|أبوظبي|ابوظبي|الشارقة|حصنتك/i, j: ['UAE', 'GCC'] },
  { re: /\b(gcc|gulf|saudi|ksa|qatar|oman|kuwait|bahrain)\b|الخليج|السعودية|قطر|عمان|الكويت|البحرين/i, j: ['GCC', 'UAE'] },
  { re: /\b(us|usa|united states|american|federal|nfirs|neris|usfa|fema|nij)\b|الولايات المتحدة|الأمريكي/i, j: ['US'] },
  { re: /\b(uk|united kingdom|britain|british|england)\b|المملكة المتحدة|بريطاني/i, j: ['UK'] },
  { re: /\b(eu|europe|european|europol|enfsi)\b|أوروبا|الأوروبي/i, j: ['EU'] }
];
/* a question that leans on the page ("this", "here", "it") or is very short: the page supplies the subject */
const DEICTIC = /\b(this|these|here|it|its|that)\b|هذا|هذه|هنا|ذلك|تلك/i;
const ANCHOR = ctx => !ctx ? null : ctx.useCase && ctx.domain ? `fain:domain/${ctx.domain}/use-case/${ctx.useCase}` : ctx.technology ? `fain:technology/${ctx.technology}`
  : ctx.theme ? `fain:outlook/${ctx.theme}` : ctx.domain ? `fain:domain/${ctx.domain}` : null;
const SYNTHETIC_HINT = /\b(scenario|showcase|demo|demonstration|simulat\w*|synthetic|illustrat\w*|example|try)\b|سيناريو|عرض|محاكاة|توضيحي|افتراضي|تجريبي/i;

function contextSets(ctx = {}, docs) {
  const direct = new Set(), near = new Set();
  if (!ctx) return { direct, near };
  const d = ctx.domain, uc = ctx.useCase, t = ctx.technology, th = ctx.theme;
  for (const doc of docs) {
    let hit = false;
    if (uc && d && (doc.useCases || []).includes(`${d}/${uc}`)) hit = true;
    else if (!uc && d && (doc.domains || []).includes(d)) hit = true;
    if (t && (doc.technologies || []).includes(t)) hit = true;
    if (th && (doc.id === `fain:outlook/${th}` || doc.id.startsWith(`fain:outlook/${th}/`))) hit = true;
    if (ctx.view === 'pulse' && (doc.type === 'pulse-item' || doc.type === 'event')) hit = true;
    if (hit) direct.add(doc.id); else if (uc && d && (doc.domains || []).includes(d)) near.add(doc.id);
  }
  /* one hop along the Navigator's relationships */
  for (const doc of docs) if (direct.has(doc.id)) for (const l of doc.links || []) if (!direct.has(l)) near.add(l);
  return { direct, near };
}

function create({ store, embedder, cfg, log = console }) {
  let ctxCache = { key: null, sets: null };
  async function search(question, opts = {}) {
    const q = String(question || '').trim();
    const lang = opts.lang || (isArabic(q) ? 'ar' : 'en');
    const topK = Math.min(opts.topK || cfg.retrieval.topK, 20), N = cfg.retrieval.candidates;
    const filter = compile(opts.filters || {});
    const terms = glossary.expand(q);
    /* anchor the question to the page it was asked from */
    const anchor = ANCHOR(opts.context) ? await store.getDoc(ANCHOR(opts.context)) : null;
    const leaning = !!anchor && (DEICTIC.test(q) || terms.filter(t => t.w === 1).length <= 3);
    let semanticText = q;
    if (anchor) {
      const at = (anchor.title && (anchor.title[lang] || anchor.title.en)) || '';
      for (const t of glossary.expand(at).filter(x => x.w === 1)) if (!terms.some(y => y.t === t.t)) terms.push({ t: t.t, w: leaning ? 0.6 : 0.25 });
      if (leaning) semanticText = `${at}: ${q}`;
    }
    let qv = null, semantic = true;
    try { qv = embedder ? await embedder.embedQuery(semanticText) : null; } catch (e) { semantic = false; log.warn('query embedding failed; keyword search only', { error: e.message }); }
    if (!qv) semantic = false;
    const spec = opts.filters || {};
    const [lex, vec] = await Promise.all([store.lexical(terms, { limit: N, filter, spec }), store.vector(qv, { limit: N, filter, spec })]);

    /* reciprocal rank fusion */
    const fused = new Map();
    const add = (list, src) => list.forEach((h, r) => {
      const k = h.chunk.id; let f = fused.get(k);
      if (!f) fused.set(k, (f = { chunk: h.chunk, rrf: 0, why: {} }));
      f.rrf += 1 / (RRF_K + r + 1); f.why[src] = { rank: r + 1, score: +h.score.toFixed(4) };
    });
    add(lex, 'keyword'); add(vec, 'semantic');

    const ctxKey = JSON.stringify(opts.context || null) + ':' + (store.meta && store.meta.build);
    if (ctxCache.key !== ctxKey) ctxCache = { key: ctxKey, sets: contextSets(opts.context, await store.listDocs()) };
    const { direct, near } = ctxCache.sets;
    const wantsSynthetic = SYNTHETIC_HINT.test(q);
    const jur = new Set(JURISDICTION.filter(x => x.re.test(q)).flatMap(x => x.j));

    const scored = [];
    for (const f of fused.values()) {
      const doc = await store.getDoc(f.chunk.docId); if (!doc) continue;
      let s = f.rrf;
      const a = AUTHORITY[doc.authority] ?? 1; s *= doc.synthetic && wantsSynthetic ? 1 : a;
      if (doc.currency === 'superseded') s *= 0.6;
      if (doc.retrieval === 'metadata') s *= 0.92; // a catalogue record holds a summary, not the text
      if (jur.size && doc.knowledge === 'external') { if ([...jur].some(j => doc.jurisdiction === j || String(doc.jurisdiction).startsWith(j + ' '))) { s *= 1.2; f.why.jurisdiction = doc.jurisdiction; } else if (doc.jurisdiction !== 'International') s *= 0.92; }
      if (direct.has(doc.id)) { s *= leaning ? 1.6 : 1.25; f.why.context = 'page'; } else if (near.has(doc.id)) { s *= leaning ? 1.25 : 1.1; f.why.context = 'related'; }
      if (f.chunk.lang && f.chunk.lang === lang) s *= 1.12;
      if (f.why.keyword && f.why.semantic) f.why.both = true;
      scored.push({ chunk: f.chunk, doc, score: s, why: f.why });
    }
    scored.sort((x, y) => y.score - x.score);

    /* per-document cap; one chunk per document per language unless it is the only good source */
    const per = new Map(), out = [];
    for (const r of scored) {
      const n = per.get(r.doc.id) || 0; if (n >= cfg.retrieval.maxPerDocument) continue;
      if (n && out.some(o => o.doc.id === r.doc.id && o.chunk.lang !== r.chunk.lang && o.chunk.ord === r.chunk.ord)) continue; // the same passage in the other language
      per.set(r.doc.id, n + 1); out.push(r); if (out.length >= topK) break;
    }

    /* where to go next: the use cases, technologies and domains the evidence points to */
    const tally = key => {
      const m = new Map(); out.forEach((r, i) => (r.doc[key] || []).forEach(v => m.set(v, (m.get(v) || 0) + 1 / (i + 1))));
      return [...m].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => id);
    };
    const top = out[0];
    const signals = {
      lang, semantic, anchored: anchor ? anchor.id : null, jurisdictions: [...jur], candidates: { keyword: lex.length, semantic: vec.length },
      /* weak or narrow evidence: the answer step says so instead of filling gaps */
      coverage: !out.length ? 'none' : (out.filter(r => r.why.both).length >= 2 || (top && top.why.both)) ? 'good' : out.length >= 3 ? 'partial' : 'thin',
      externalSources: out.filter(r => r.doc.knowledge === 'external').length,
      illustrative: out.filter(r => r.doc.synthetic).length
    };
    return { results: out, related: { useCases: tally('useCases'), technologies: tally('technologies'), domains: tally('domains') }, signals };
  }
  return { search };
}
module.exports = { create, contextSets, AUTHORITY };
