'use strict';
/* Builds the knowledge base index from every source (src/kb/sources.js). Incremental: when an index
   built with the same embedding model exists, documents whose checksum is unchanged keep their
   vectors, so only new or changed documents are embedded. Duplicate documents (same checksum under
   a second id) are skipped. The new build becomes current only once it is complete. */
const crypto = require('node:crypto');
const { MemoryStore } = require('../store/memory');
const Sources = require('./sources');
const { embedText } = require('../ingest/chunk');

async function build(cfg, { embedder, log = console, sources = null, full = false } = {}) {
  const t0 = Date.now();
  const items = sources || Sources.all(cfg);
  const info = embedder ? embedder.info() : { provider: 'none', model: null, dims: 0 };
  let prev = null;
  if (!full && MemoryStore.exists(cfg.indexDir)) {
    try { prev = await MemoryStore.load(cfg.indexDir); if ((prev.meta.embedding || {}).model !== info.model) prev = null; } catch (e) { log.warn('previous index unreadable; full rebuild', { error: e.message }); prev = null; }
  }
  const store = new MemoryStore(), seenSum = new Map(), counts = { reused: 0, embedded: 0, duplicates: 0, documents: 0, chunks: 0 };
  const pending = [];
  for (const { doc, chunks } of items) {
    const sum = doc.checksum || crypto.createHash('sha256').update(JSON.stringify(chunks.map(c => c.text))).digest('hex');
    if (seenSum.has(sum) && doc.collection !== '08') { counts.duplicates++; log.info('duplicate skipped', { id: doc.id, of: seenSum.get(sum) }); continue; }
    seenSum.set(sum, doc.id);
    const p = prev && prev.docs.get(doc.id);
    if (p && p.checksum === sum) {
      const old = new Map((prev.byDoc.get(doc.id) || []).map(i => [prev.chunks[i].id, prev.vectors[i]]));
      if (chunks.every(c => old.get(c.id) || !embedder)) { await store.upsert({ ...doc, checksum: sum }, chunks, chunks.map(c => old.get(c.id) || null)); store.docs.get(doc.id).version = p.version; counts.reused++; counts.documents++; counts.chunks += chunks.length; continue; }
    }
    pending.push({ doc: { ...doc, checksum: sum }, chunks, prevVersion: p ? p.version : 0, changed: !!p });
  }
  if (pending.length) {
    const texts = pending.flatMap(x => x.chunks.map(c => embedText(c.title || (x.doc.title && x.doc.title.en) || '', c)));
    const t1 = Date.now();
    const vecs = embedder ? await embedder.embedPassages(texts) : [];
    if (embedder) log.info('embedded', { chunks: texts.length, ms: Date.now() - t1 });
    let k = 0;
    for (const x of pending) {
      const v = x.chunks.map(() => vecs[k++] || null);
      await store.upsert(x.doc, x.chunks, v);
      store.docs.get(x.doc.id).version = x.changed ? x.prevVersion + 1 : 1;
      counts.embedded++; counts.documents++; counts.chunks += x.chunks.length;
    }
  }
  const removed = prev ? [...prev.docs.keys()].filter(id => !store.docs.has(id)) : [];
  const dir = await store.save(cfg.indexDir, { embedding: info, counts: { ...counts, removed: removed.length }, ms: Date.now() - t0 });
  store.meta.build = dir.split(/[\\/]/).pop();
  log.info('index built', { ...counts, removed: removed.length, ms: Date.now() - t0 });
  return { store, counts: { ...counts, removed: removed.length }, removed };
}
module.exports = { build };
