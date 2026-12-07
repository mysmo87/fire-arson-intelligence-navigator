'use strict';
/* Metadata filters shared by every store. A filter spec (all optional):
     collections: ['01', '08'], domains: [...], technologies: [...], jurisdictions: ['UAE'],
     sourceTypes: ['standard', 'peer-reviewed'], knowledge: ['external', 'navigator', 'illustrative'],
     lang: 'en' | 'ar', excludeSynthetic: true, currentOnly: true
   Documents that are not retrievable (retrieval "none") are never returned. */
function compile(spec = {}) {
  const set = v => (Array.isArray(v) && v.length ? new Set(v) : null);
  const col = set(spec.collections), dom = set(spec.domains), tech = set(spec.technologies), jur = set(spec.jurisdictions),
    st = set(spec.sourceTypes), kn = set(spec.knowledge);
  return (chunk, doc) => {
    if (!doc || doc.retrieval === 'none') return false;
    if (col && !col.has(doc.collection)) return false;
    if (dom && !(doc.domains || []).some(d => dom.has(d))) return false;
    if (tech && !(doc.technologies || []).some(t => tech.has(t))) return false;
    if (jur && !jur.has(doc.jurisdiction)) return false;
    if (st && !st.has(doc.sourceType)) return false;
    if (kn && !kn.has(doc.knowledge)) return false;
    if (spec.lang && chunk.lang && chunk.lang !== spec.lang) return false;
    if (spec.excludeSynthetic && doc.synthetic) return false;
    if (spec.currentOnly && doc.currency === 'superseded') return false;
    return true;
  };
}
module.exports = { compile };
