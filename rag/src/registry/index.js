'use strict';
/* The document registry: one verified record per external document (knowledge/registry/*.json),
   whatever its licence. The registry decides what may enter the knowledge base:
     ingestion "permitted"      full text may be acquired and indexed automatically
     ingestion "review"         held for a person to review (non-commercial licences, unclear terms)
     ingestion "metadata-only"  readable but no reuse grant: catalogue record and official link only
     ingestion "not-permitted"  licensed or copyrighted standards and codes, paywalled articles:
                                catalogue record and official link only
   validate() enforces the schema, the vocabulary and the governance rules below; acquisition and
   indexing refuse any entry that does not pass. */
const fs = require('node:fs');
const path = require('node:path');

const VOCAB = {
  collection: ['01', '02', '03', '04', '05', '06', '07'],
  domains: ['emergency-response', 'origin-cause', 'arson-intelligence', 'digital-forensics', 'insurance-fraud', 'prevention-risk', 'ai-agentic'],
  technologies: ['ai-ml', 'genai', 'agentic', 'rag', 'predictive', 'cv', 'twins', 'iot', 'drones', 'geo', 'network', 'forensics'],
  useCases: {
    'emergency-response': ['command', 'resources', 'response', 'monitoring', 'recon'], 'origin-cause': ['documentation', 'correlation', 'hypotheses', 'reconstruction'],
    'arson-intelligence': ['linkage', 'network', 'patterns', 'integration'], 'digital-forensics': ['device', 'cctv', 'lab', 'timeline'],
    'insurance-fraud': ['claims', 'motive', 'indicators', 'entities'], 'prevention-risk': ['predictive', 'profile', 'prioritise', 'history'],
    'ai-agentic': ['assistant', 'review', 'custody', 'knowledge', 'reporting', 'statements']
  },
  source_type: ['standard', 'regulation', 'government', 'peer-reviewed', 'professional', 'secondary', 'news', 'implementation'],
  authority: ['official-standard', 'legislation', 'government', 'intergovernmental', 'peer-reviewed', 'professional-body', 'secondary'],
  access: ['open', 'registration', 'paywalled', 'purchase', 'restricted'],
  ingestion: ['permitted', 'review', 'metadata-only', 'not-permitted'],
  status: ['authorised', 'licence-required', 'metadata-only', 'unavailable'],
  retrieval: ['full-text', 'metadata', 'none'],
  currency: ['current', 'superseded', 'historical']
};
const KEYS = ['id', 'title', 'publisher', 'authors', 'published', 'edition', 'url', 'download_url', 'doi', 'collection', 'domains', 'technologies', 'use_cases',
  'jurisdiction', 'language', 'source_type', 'authority', 'access', 'licence', 'licence_evidence', 'ingestion', 'status', 'retrieval', 'verified', 'verification',
  'currency', 'superseded_by', 'summary'];
const STATUS_OF = { permitted: 'authorised', review: 'metadata-only', 'metadata-only': 'metadata-only', 'not-permitted': 'licence-required' };
/* publishers of licensed standards and codes: never ingested as full text without a written grant */
const LICENSED = /\b(NFPA|National Fire Protection Association|ISO\b|International Organization for Standardization|IEC\b|ASTM|BSI\b|British Standards|CEN\b|Underwriters Laboratories|UL Standards)\b/i;
/* hosts the knowledge base never fetches automatically (they restrict automated access) */
const NO_FETCH = ['fsri.org', 'www.atf.gov', 'atf.gov', 'www.interpol.int', 'interpol.int'];
const host = u => { try { return new URL(u).hostname.toLowerCase(); } catch { return null; } };

function validate(e) {
  const err = [], warn = [];
  for (const k of KEYS) if (!(k in e)) err.push(`missing key ${k}`);
  if (!/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(e.id || '')) err.push('id must be kebab-case');
  for (const k of ['title', 'publisher', 'url', 'licence', 'summary']) if (!e[k] || typeof e[k] !== 'string') err.push(`${k} required`);
  for (const k of ['collection', 'source_type', 'authority', 'access', 'ingestion', 'status', 'retrieval', 'currency']) if (e[k] != null && !VOCAB[k].includes(e[k])) err.push(`${k} "${e[k]}" not in vocabulary`);
  for (const d of e.domains || []) if (!VOCAB.domains.includes(d)) err.push(`unknown domain ${d}`);
  for (const t of e.technologies || []) if (!VOCAB.technologies.includes(t)) err.push(`unknown technology ${t}`);
  for (const u of e.use_cases || []) { const [d, x] = String(u).split('/'); if (!(VOCAB.useCases[d] || []).includes(x)) err.push(`unknown use case ${u}`); }
  for (const k of ['url', 'download_url']) if (e[k] && !/^https?:\/\//.test(e[k])) err.push(`${k} must be an http(s) URL`);
  if (e.url && !/^https:\/\//.test(e.url)) warn.push('url is not https');
  if (e.doi && !/^10\.\d{4,9}\/\S+$/.test(e.doi)) err.push('doi malformed');
  if (e.verified && !/^\d{4}-\d{2}-\d{2}$/.test(e.verified)) err.push('verified must be YYYY-MM-DD');
  if (!e.verification) err.push('verification required (how the document was confirmed)');
  if (e.published && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(String(e.published))) err.push('published must be YYYY, YYYY-MM or YYYY-MM-DD');
  if (!['en', 'ar', 'en,ar', 'fr', 'en,fr'].includes(e.language)) warn.push(`language ${e.language}`);
  /* governance */
  if (e.ingestion && e.status && e.status !== 'unavailable' && STATUS_OF[e.ingestion] !== e.status) err.push(`status ${e.status} does not match ingestion ${e.ingestion}`);
  if (e.retrieval === 'full-text' && e.ingestion !== 'permitted') err.push('full-text retrieval requires ingestion "permitted"');
  if (e.ingestion === 'permitted' && !e.licence_evidence) err.push('permitted ingestion requires licence evidence');
  if (e.ingestion === 'permitted' && LICENSED.test(e.publisher || '')) err.push('licensed standards publisher: full-text ingestion needs a recorded written grant (set ingestion "not-permitted" or "review")');
  if (e.ingestion === 'permitted' && e.access !== 'open') err.push('permitted ingestion requires open access');
  if (e.status === 'unavailable' && e.retrieval !== 'none') warn.push('unavailable documents should have retrieval "none"');
  if (e.currency === 'superseded' && !e.superseded_by) warn.push('superseded without superseded_by');
  if (/\u2014/.test(JSON.stringify(e))) warn.push('contains an em dash');
  const h = host(e.download_url || e.url);
  if (e.ingestion === 'permitted' && h && NO_FETCH.some(x => h === x || h.endsWith('.' + x))) err.push(`host ${h} is not fetched automatically`);
  return { ok: !err.length, errors: err, warnings: warn };
}

function load(cfg, { strict = false } = {}) {
  const dir = path.join(cfg.root, 'knowledge', 'registry');
  const entries = [], rejected = [], seen = new Set();
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const e of Array.isArray(raw) ? raw : raw.entries || []) {
      const v = validate(e);
      if (seen.has(e.id)) v.errors.push('duplicate id'), (v.ok = false);
      if (!v.ok) { rejected.push({ file: f, id: e.id, errors: v.errors }); if (strict) throw new Error(`${f} ${e.id}: ${v.errors.join('; ')}`); continue; }
      seen.add(e.id); entries.push({ ...e, file: f, warnings: v.warnings });
    }
  }
  return { entries, rejected };
}

/* registry authority -> retrieval weight class used by the ranker */
const RANK = { 'official-standard': 'authoritative', legislation: 'authoritative', government: 'authoritative', intergovernmental: 'authoritative',
  'peer-reviewed': 'peer-reviewed', 'professional-body': 'verified-published', secondary: 'secondary' };

/* the knowledge base document for a registry entry (shared by catalogue records and full text) */
function kbDoc(e, cfg, extra = {}) {
  const ucs = e.use_cases || [];
  return {
    id: 'ext:' + e.id, registryId: e.id, collection: e.collection, type: 'external', typeLabel: e.source_type,
    title: { en: e.title }, lang: e.language || 'en', publisher: e.publisher, authors: e.authors || [], published: e.published || null, edition: e.edition || null,
    url: e.url, doi: e.doi || null, jurisdiction: e.jurisdiction || 'International', sourceType: e.source_type, authority: RANK[e.authority] || 'secondary',
    registryAuthority: e.authority, knowledge: 'external', licence: e.licence, ingestion: e.ingestion, retrieval: e.retrieval, currency: e.currency || 'current',
    supersededBy: e.superseded_by || null, synthetic: false, labels: [], status: e.status, domains: e.domains || [], technologies: e.technologies || [], useCases: ucs,
    links: [...(e.domains || []).map(d => `fain:domain/${d}`), ...(e.technologies || []).map(t => `fain:technology/${t}`), ...ucs.map(u => { const [d, x] = u.split('/'); return `fain:domain/${d}/use-case/${x}`; })],
    navigate: { external: true, url: e.url }, verified: e.verified || null, checksum: null, ...extra
  };
}

/* a catalogue record: verified bibliographic details, a summary and the official link, no full text */
function catalogueRecord(e, cfg) {
  const doc = kbDoc(e, cfg, { retrieval: 'metadata', checksum: require('node:crypto').createHash('sha256').update(JSON.stringify(e)).digest('hex') });
  const access = { 'not-permitted': 'Licensed or copyrighted: the full text is not held in the knowledge base; consult the official source.',
    'metadata-only': 'Readable at the official source; the full text is not held in the knowledge base.',
    review: 'Awaiting review before any full-text ingestion; consult the official source.',
    permitted: 'Full text not yet acquired; consult the official source.' }[e.ingestion];
  const text = [`${e.title}.`, `Publisher: ${e.publisher}${e.edition ? `. Edition: ${e.edition}` : ''}${e.published ? `. Published: ${e.published}` : ''}.`,
    `Jurisdiction: ${e.jurisdiction || 'International'}.`, e.summary, access, e.currency === 'superseded' && e.superseded_by ? `Superseded by: ${e.superseded_by}.` : ''].filter(Boolean).join(' ');
  return { doc, chunks: [{ id: `${doc.id}#catalogue`, ord: 0, heading: 'Catalogue record', text, title: e.title, lang: 'en', pageFrom: null, pageTo: null, table: false }] };
}
module.exports = { load, validate, kbDoc, catalogueRecord, VOCAB, KEYS, RANK, NO_FETCH, LICENSED };
