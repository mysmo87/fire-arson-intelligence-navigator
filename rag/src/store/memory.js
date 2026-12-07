'use strict';
/* The in-process store: documents, chunks, a BM25 index and unit vectors, searched in memory and
   saved to disk. Adequate for tens of thousands of chunks (a brute-force cosine pass over 20,000
   384-dimension vectors takes a few milliseconds). Saves go to a new build folder and the CURRENT
   pointer moves only after the build is complete, so a failed update leaves the last good index.
   Same interface as store/pgvector.js. */
const fs = require('node:fs');
const path = require('node:path');
const { BM25 } = require('../search/bm25');

class MemoryStore {
  constructor() { this.docs = new Map(); this.chunks = []; this.vectors = []; this.byDoc = new Map(); this.bm25 = new BM25(); this.dims = 0; this.meta = {}; }
  get kind() { return 'memory'; }
  async init() { return this; }
  async upsert(doc, chunks, vectors = []) {
    const prev = this.docs.get(doc.id);
    if (prev) await this.remove(doc.id);
    this.docs.set(doc.id, { ...doc, version: prev ? (prev.checksum === doc.checksum ? prev.version : prev.version + 1) : 1 });
    const idx = [];
    chunks.forEach((c, k) => {
      const i = this.bm25.add(c.id, { title: c.title || '', heading: c.heading || '', text: c.text });
      this.chunks[i] = { ...c, docId: doc.id };
      const v = vectors[k] || null;
      if (v) this.dims = v.length;
      this.vectors[i] = v;
      idx.push(i);
    });
    this.byDoc.set(doc.id, idx);
  }
  async remove(docId) {
    for (const i of this.byDoc.get(docId) || []) { this.bm25.remove(i); this.chunks[i] = null; this.vectors[i] = null; }
    this.byDoc.delete(docId); this.docs.delete(docId);
  }
  async getDoc(id) { return this.docs.get(id) || null; }
  async listDocs() { return [...this.docs.values()]; }
  async stats() {
    const live = this.chunks.filter(Boolean), docs = [...this.docs.values()];
    const by = k => docs.reduce((o, d) => ((o[d[k]] = (o[d[k]] || 0) + 1), o), {});
    return { store: 'memory', documents: docs.length, chunks: live.length, vectors: this.vectors.filter(Boolean).length, dims: this.dims,
      byCollection: by('collection'), byKnowledge: by('knowledge'), meta: this.meta };
  }
  async lexical(terms, { limit = 50, filter = null } = {}) {
    const hits = this.bm25.search(terms, { limit: filter ? limit * 4 : limit });
    const out = [];
    for (const h of hits) {
      const c = this.chunks[h.i]; if (!c) continue;
      if (filter && !filter(c, this.docs.get(c.docId))) continue;
      out.push({ chunk: c, score: h.score }); if (out.length >= limit) break;
    }
    return out;
  }
  async vector(q, { limit = 50, filter = null } = {}) {
    if (!q) return [];
    const top = [];
    for (let i = 0; i < this.vectors.length; i++) {
      const v = this.vectors[i], c = this.chunks[i]; if (!v || !c) continue;
      if (filter && !filter(c, this.docs.get(c.docId))) continue;
      let s = 0; for (let j = 0; j < v.length; j++) s += v[j] * q[j];
      if (top.length < limit) { top.push({ chunk: c, score: s }); if (top.length === limit) top.sort((a, b) => b.score - a.score); }
      else if (s > top[limit - 1].score) { top[limit - 1] = { chunk: c, score: s }; top.sort((a, b) => b.score - a.score); }
    }
    return top.sort((a, b) => b.score - a.score);
  }
  /* --- persistence */
  async save(indexDir, meta = {}) {
    /* a new folder for every build, in time order, never reusing an existing name */
    fs.mkdirSync(indexDir, { recursive: true });
    const stamp = 'build-' + new Date().toISOString().replace(/[:.]/g, '-');
    let n = 0, name = `${stamp}-00`;
    while (fs.existsSync(path.join(indexDir, name))) name = `${stamp}-${String(++n).padStart(2, '0')}`;
    const dir = path.join(indexDir, name);
    fs.mkdirSync(dir);
    const live = this.chunks.map((c, i) => (c ? i : -1)).filter(i => i >= 0);
    const dims = this.dims;
    fs.writeFileSync(path.join(dir, 'docs.json'), JSON.stringify([...this.docs.values()]));
    fs.writeFileSync(path.join(dir, 'chunks.jsonl'), live.map(i => JSON.stringify({ ...this.chunks[i], v: this.vectors[i] ? 1 : 0 })).join('\n') + '\n');
    const buf = Buffer.alloc(live.filter(i => this.vectors[i]).length * dims * 4);
    let o = 0; for (const i of live) { const v = this.vectors[i]; if (!v) continue; Buffer.from(v.buffer, v.byteOffset, v.byteLength).copy(buf, o); o += dims * 4; }
    fs.writeFileSync(path.join(dir, 'vectors.f32'), buf);
    this.meta = { ...meta, dims, documents: this.docs.size, chunks: live.length, built: new Date().toISOString() };
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(this.meta, null, 1));
    fs.writeFileSync(path.join(indexDir, 'CURRENT.tmp'), name); fs.renameSync(path.join(indexDir, 'CURRENT.tmp'), path.join(indexDir, 'CURRENT'));
    /* keep the last three builds */
    const builds = fs.readdirSync(indexDir).filter(f => f.startsWith('build-')).sort();
    for (const old of builds.slice(0, -3)) fs.rmSync(path.join(indexDir, old), { recursive: true, force: true });
    return dir;
  }
  static exists(indexDir) { return fs.existsSync(path.join(indexDir, 'CURRENT')); }
  static async load(indexDir) {
    const name = fs.readFileSync(path.join(indexDir, 'CURRENT'), 'utf8').trim(), dir = path.join(indexDir, name);
    const s = new MemoryStore(), meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
    const docs = JSON.parse(fs.readFileSync(path.join(dir, 'docs.json'), 'utf8'));
    const lines = fs.readFileSync(path.join(dir, 'chunks.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
    const buf = fs.readFileSync(path.join(dir, 'vectors.f32')), dims = meta.dims || 0;
    /* vectors are stored in chunk order: assign them before grouping chunks by document */
    let o = 0;
    const vec = lines.map(c => { if (!c.v) return null; const v = new Float32Array(buf.buffer.slice(buf.byteOffset + o, buf.byteOffset + o + dims * 4)); o += dims * 4; return v; });
    const byDoc = new Map();
    lines.forEach((c, k) => { if (!byDoc.has(c.docId)) byDoc.set(c.docId, []); byDoc.get(c.docId).push([c, vec[k]]); });
    for (const d of docs) {
      const cs = byDoc.get(d.id) || [];
      await s.upsert(d, cs.map(([{ v, ...c }]) => c), cs.map(([, v]) => v));
      s.docs.get(d.id).version = d.version;
    }
    s.meta = { ...meta, build: name };
    return s;
  }
}
module.exports = { MemoryStore };
