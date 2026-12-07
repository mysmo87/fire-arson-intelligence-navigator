'use strict';
/* Cross-language query expansion from the bilingual glossary (knowledge/glossary.json): when every
   token of a term in one language appears in the question, the term's other-language forms are
   added to the keyword query at a lower weight. Embeddings carry meaning across languages on their
   own; this keeps keyword search useful for an Arabic question over English documents. */
const fs = require('node:fs');
const path = require('node:path');
const { tokens } = require('./text');

let entries = null;
function load(file = path.join(__dirname, '..', '..', 'knowledge', 'glossary.json')) {
  const g = JSON.parse(fs.readFileSync(file, 'utf8'));
  entries = g.entries.map(e => ({ en: e.en.map(tokens), ar: e.ar.map(tokens) }));
  return entries.length;
}
/* returns [{ t, w }] for the question: its own tokens at weight 1; the other language's forms of a
   matched term at `weight`, and same-language synonyms at a lower weight. A token of a multi-word
   form carries part of the weight, so a phrase such as "fire department" does not promote every
   passage that says "department". */
function expand(question, { weight = 0.5, synonym = 0.3 } = {}) {
  if (!entries) load();
  const own = tokens(question), have = new Set(own), out = new Map(own.map(t => [t, 1]));
  const put = (t, w) => { if ((out.get(t) || 0) < w) out.set(t, w); };
  for (const e of entries) {
    const hit = side => e[side].some(p => p.length && p.every(t => have.has(t)));
    const add = (side, w) => { for (const p of e[side]) for (const t of p) if (!have.has(t)) put(t, +(w / Math.sqrt(p.length)).toFixed(3)); };
    if (hit('en')) { add('ar', weight); add('en', synonym); }
    if (hit('ar')) { add('en', weight); add('ar', synonym); }
  }
  return [...out].map(([t, w]) => ({ t, w }));
}
module.exports = { load, expand };
