'use strict';
/* Collection 08: the Navigator's own knowledge. Reads the portal's retrieval-ready corpus from the
   context layer (public/context.js via scripts/export-context.js), so the knowledge base and the
   portal never disagree, and maps each document to the knowledge base model with its relationships
   (links to domains, use cases, technologies, evidence and Pulse items), its knowledge class and
   where it lives in the portal. Synthetic and illustrative content is labelled as such and kept
   apart from authoritative external knowledge. */
const path = require('node:path');
const crypto = require('node:crypto');
const { chunkSections } = require('./chunk');
const Nav = require('../navigate');

const NAVIGATOR = 'Fire & Arson Intelligence Navigator';
const TYPE_LABEL = {
  domain: 'Operational domain', 'use-case': 'Use case and interactive showcase', challenge: 'Operational challenge', 'evidence-source': 'Data and evidence source',
  scenario: 'Decision-support scenario (synthetic)', outcome: 'Potential operational outcome', safeguard: 'Safeguard', practice: 'Current industry practice',
  case: 'Synthetic case', 'lifecycle-stage': 'Investigation lifecycle stage', principle: 'Responsible AI principle', 'source-type': 'Data source type',
  reference: 'Method reference', evidence: 'Verified published source', technology: 'Technology', assessment: 'Technology evidence assessment',
  'pulse-item': 'Industry Pulse item', event: 'Upcoming industry event', 'outlook-theme': 'Industry Outlook theme', 'outlook-application': 'Outlook application assessment',
  maturity: 'Real-world maturity of a use case'
};
const EVIDENCE_TYPE = { policy: 'government', standard: 'standard', research: 'peer-reviewed', report: 'government', news: 'news', guidance: 'government' };

/* The context layer marks everything the Navigator wrote itself as not drawn from a published
   source. For retrieval the line that matters is between invented material (the synthetic cases and
   the scenarios built on them: invented people, places and events) and the Navigator's curated
   descriptions of practice, technology and safeguards. Only the former is "illustrative". */
const ILLUSTRATIVE = new Set(['case', 'scenario']);
function classify(d) {
  if (ILLUSTRATIVE.has(d.type)) return { knowledge: 'illustrative', sourceType: 'synthetic', authority: 'illustrative' };
  if (d.type === 'evidence') return { knowledge: 'verified', sourceType: d.meta && d.meta.impl ? 'implementation' : (EVIDENCE_TYPE[d.meta && d.meta.kind] || 'secondary'), authority: 'verified-published' };
  if (d.type === 'pulse-item' || d.type === 'event') return { knowledge: 'verified', sourceType: 'news', authority: 'verified-published' };
  if (d.type === 'reference') return { knowledge: 'navigator', sourceType: 'standard', authority: 'reference-metadata' };
  return { knowledge: 'navigator', sourceType: 'navigator', authority: 'navigator' };
}

function load(cfg) {
  const repo = path.join(cfg.root, '..');
  const { bundle } = require(path.join(repo, 'scripts', 'export-context.js'));
  const { create } = require(path.join(repo, 'public', 'context.js'));
  const b = bundle(), ctx = create(() => b), docs = ctx.documents();
  const useCaseIndex = {}, caseDomain = {};
  for (const [id, c] of Object.entries(b.content)) { useCaseIndex[id] = Object.fromEntries(c.useCases.map((u, i) => [u.id, i])); if (c.case) caseDomain[c.case] = id; }
  const evidenceUses = Object.fromEntries(((b.evidence || {}).items || []).map(e => [e.id, e.uses || []]));
  /* which domains link to each programme-level document (source types, method references) */
  const linkedFrom = {};
  const link = (l, dom) => { const a = (linkedFrom[l] = linkedFrom[l] || []); if (!a.includes(dom)) a.push(dom); };
  for (const d of docs) if (d.domain) for (const l of d.links || []) if (/^fain:(source|reference)\//.test(l)) link(l, d.domain);
  /* current industry practice cites method references by id (industry.js) */
  for (const [dom, v] of Object.entries((b.industry || {}).domains || {})) for (const it of ((v.practice || {}).items || [])) for (const r of it.refs || []) link(`fain:reference/${r}`, dom);
  const nav = Nav.create({ portalUrl: cfg.portalUrl, useCaseIndex, caseDomain, evidenceUses, linkedFrom });
  return { docs, nav, release: b.experience.meta.release };
}

/* one knowledge base document, with its chunks per language */
function toKb(d, nav, release) {
  const cls = classify(d), links = d.links || [];
  const techs = [...new Set(links.filter(l => l.startsWith('fain:technology/')).map(l => l.split('/')[1]).concat(d.type === 'technology' || d.type === 'assessment' ? [d.id.split('/')[1]] : []))];
  const ucs = [...new Set(links.concat(d.id).filter(l => /^fain:domain\/[^/]+\/use-case\//.test(l)).map(l => { const p = l.split('/'); return p[1] + '/' + p[3]; }))];
  const domains = [...new Set([d.domain, ...links.filter(l => l.startsWith('fain:domain/')).map(l => l.split('/')[1])].filter(Boolean))];
  const meta = d.meta || {};
  const external = d.type === 'evidence' ? meta.url : (d.type === 'reference' ? meta.url : null);
  const text = { en: (d.text && d.text.en) || '', ar: (d.text && d.text.ar) || '' };
  const checksum = crypto.createHash('sha256').update(JSON.stringify([d.title, d.text, links])).digest('hex');
  const doc = {
    id: d.id, collection: '08', type: d.type, typeLabel: TYPE_LABEL[d.type] || d.type,
    title: d.title, lang: text.ar && /[؀-ۿ]/.test(text.ar) ? 'en,ar' : 'en',
    publisher: d.type === 'evidence' ? meta.org || null : NAVIGATOR, authors: [], published: meta.date || null, edition: d.type === 'evidence' ? null : `Navigator ${release}`,
    url: external || null, doi: null, jurisdiction: meta.country || 'International', sourceType: cls.sourceType, authority: cls.authority, knowledge: cls.knowledge,
    licence: d.type === 'evidence' || d.type === 'pulse-item' ? 'Metadata and summary written for the portal; the source is linked' : 'Portal content',
    ingestion: 'permitted', retrieval: 'full-text', currency: 'current', synthetic: ILLUSTRATIVE.has(d.type), showcase: d.type === 'use-case' ? 'synthetic data' : undefined, labels: d.labels || [], status: d.status || null,
    domains, technologies: techs, useCases: ucs, links, navigate: nav.target(d.id), checksum, verified: meta.verified || null,
    meta: { grade: meta.grade || null, impl: meta.impl || null, category: meta.category || null, kind: meta.kind || null }
  };
  const chunks = [];
  for (const lang of ['en', 'ar']) {
    if (!text[lang]) continue;
    const title = (d.title && d.title[lang]) || (d.title && d.title.en) || '';
    for (const c of chunkSections([{ heading: doc.typeLabel, text: text[lang] }], { lang })) chunks.push({ ...c, id: `${d.id}#${lang}-${c.ord}`, title });
  }
  return { doc, chunks };
}
module.exports = { load, toKb, classify, TYPE_LABEL };
