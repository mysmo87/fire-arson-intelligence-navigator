'use strict';
/* BM25 keyword index, in process. Titles and headings are weighted by repeating their tokens.
   The PostgreSQL store does the same job with a tsvector column (store/pgvector.js). */
const { tokens } = require('./text');

class BM25 {
  constructor({ k1 = 1.2, b = 0.75 } = {}) { this.k1 = k1; this.b = b; this.post = new Map(); this.len = []; this.total = 0; this.ids = []; this.alive = []; }
  static fieldTokens({ title = '', heading = '', text = '' }) { return [...tokens(title), ...tokens(title), ...tokens(title), ...tokens(heading), ...tokens(heading), ...tokens(text)]; }
  add(id, fields) {
    const i = this.ids.length, toks = BM25.fieldTokens(fields), tf = new Map();
    for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
    for (const [t, n] of tf) { let p = this.post.get(t); if (!p) this.post.set(t, (p = [])); p.push(i, n); }
    this.ids.push(id); this.len.push(toks.length); this.alive.push(true); this.total += toks.length;
    return i;
  }
  remove(i) { if (this.alive[i]) { this.alive[i] = false; this.total -= this.len[i]; } }
  get size() { return this.alive.filter(Boolean).length; }
  /* weighted query terms: [{ t, w }] (expansion terms carry a lower weight) */
  search(terms, { limit = 50, filter = null } = {}) {
    const N = this.size || 1, avg = this.total / N, score = new Map();
    for (const { t, w } of terms) {
      const p = this.post.get(t); if (!p) continue;
      let df = 0; for (let j = 0; j < p.length; j += 2) if (this.alive[p[j]]) df++;
      if (!df) continue;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      for (let j = 0; j < p.length; j += 2) {
        const i = p[j]; if (!this.alive[i]) continue;
        const tf = p[j + 1], s = idf * (tf * (this.k1 + 1)) / (tf + this.k1 * (1 - this.b + this.b * this.len[i] / avg));
        score.set(i, (score.get(i) || 0) + w * s);
      }
    }
    let out = [...score].map(([i, s]) => ({ i, id: this.ids[i], score: s }));
    if (filter) out = out.filter(x => filter(x.id));
    return out.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
module.exports = { BM25 };
