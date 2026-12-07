'use strict';
/* PostgreSQL with pgvector: the persistent, shareable store for production scale. Same interface as
   store/memory.js. Keyword search uses a tsvector built from the service's own tokeniser (so Arabic
   normalisation and stemming match the in-process index exactly) and ts_rank_cd; semantic search
   uses an HNSW cosine index. Filters are applied in SQL. Requires pgvector 0.5 or later (HNSW). */
const { tokens } = require('../search/text');

const SCHEMA = dims => `
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS kb_documents (
  id text PRIMARY KEY, collection text NOT NULL, knowledge text NOT NULL, jurisdiction text, source_type text,
  retrieval text NOT NULL DEFAULT 'full-text', currency text NOT NULL DEFAULT 'current', synthetic boolean NOT NULL DEFAULT false,
  domains text[] NOT NULL DEFAULT '{}', technologies text[] NOT NULL DEFAULT '{}', use_cases text[] NOT NULL DEFAULT '{}',
  checksum text, version int NOT NULL DEFAULT 1, doc jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS kb_chunks (
  id text PRIMARY KEY, doc_id text NOT NULL REFERENCES kb_documents(id) ON DELETE CASCADE, ord int NOT NULL, lang text,
  heading text, title text, body text NOT NULL, page_from int, page_to int, is_table boolean NOT NULL DEFAULT false,
  tsv tsvector, embedding vector(${dims}));
CREATE INDEX IF NOT EXISTS kb_chunks_tsv ON kb_chunks USING gin (tsv);
CREATE INDEX IF NOT EXISTS kb_chunks_doc ON kb_chunks (doc_id);
CREATE INDEX IF NOT EXISTS kb_chunks_embedding ON kb_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS kb_documents_collection ON kb_documents (collection);
CREATE INDEX IF NOT EXISTS kb_documents_domains ON kb_documents USING gin (domains);
CREATE INDEX IF NOT EXISTS kb_documents_technologies ON kb_documents USING gin (technologies);
CREATE TABLE IF NOT EXISTS kb_meta (key text PRIMARY KEY, value jsonb NOT NULL);`;

const q = t => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
/* a tsvector literal with positions and weights: title A, heading B, text D (positions cap at 16383) */
function tsv({ title = '', heading = '', text = '' }) {
  const pos = new Map(); let n = 0;
  const add = (toks, w) => { for (const t of toks) { if (++n > 16383) return; let p = pos.get(t); if (!p) pos.set(t, (p = [])); if (p.length < 256) p.push(n + w); } };
  add(tokens(title), 'A'); add(tokens(heading), 'B'); add(tokens(text), '');
  return [...pos].map(([t, p]) => `${q(t)}:${p.join(',')}`).join(' ');
}
const vec = v => (v ? `[${Array.from(v, x => +x.toFixed(6)).join(',')}]` : null);

function where(spec = {}, args, alias = 'd') {
  const w = [`${alias}.retrieval <> 'none'`], p = v => { args.push(v); return `$${args.length}`; };
  const arr = k => Array.isArray(spec[k]) && spec[k].length ? spec[k] : null;
  if (arr('collections')) w.push(`${alias}.collection = ANY(${p(spec.collections)})`);
  if (arr('domains')) w.push(`${alias}.domains && ${p(spec.domains)}::text[]`);
  if (arr('technologies')) w.push(`${alias}.technologies && ${p(spec.technologies)}::text[]`);
  if (arr('jurisdictions')) w.push(`${alias}.jurisdiction = ANY(${p(spec.jurisdictions)})`);
  if (arr('sourceTypes')) w.push(`${alias}.source_type = ANY(${p(spec.sourceTypes)})`);
  if (arr('knowledge')) w.push(`${alias}.knowledge = ANY(${p(spec.knowledge)})`);
  if (spec.lang) w.push(`(c.lang IS NULL OR c.lang = ${p(spec.lang)})`);
  if (spec.excludeSynthetic) w.push(`NOT ${alias}.synthetic`);
  if (spec.currentOnly) w.push(`${alias}.currency <> 'superseded'`);
  return w.join(' AND ');
}
const rowChunk = r => ({ id: r.id, docId: r.doc_id, ord: r.ord, lang: r.lang, heading: r.heading, title: r.title, text: r.body, pageFrom: r.page_from, pageTo: r.page_to, table: r.is_table });

class PgStore {
  constructor(cfg, { dims = 384 } = {}) { this.cfg = cfg; this.dims = dims; this.pool = null; this.meta = {}; this.cache = new Map(); }
  get kind() { return 'pgvector'; }
  async init() {
    const { Pool } = require('pg');
    if (!this.cfg.databaseUrl) throw new Error('DATABASE_URL is required for RAG_STORE=pgvector');
    this.pool = new Pool({ connectionString: this.cfg.databaseUrl, max: 5, ssl: /sslmode=require/.test(this.cfg.databaseUrl) ? { rejectUnauthorized: false } : undefined });
    await this.pool.query(SCHEMA(this.dims));
    const m = await this.pool.query(`SELECT value FROM kb_meta WHERE key = 'index'`);
    this.meta = m.rows[0] ? m.rows[0].value : {};
    return this;
  }
  async close() { if (this.pool) await this.pool.end(); }
  async upsert(doc, chunks, vectors = [], client = null) {
    const db = client || await this.pool.connect();
    try {
      if (!client) await db.query('BEGIN');
      const prev = await db.query('SELECT checksum, version FROM kb_documents WHERE id = $1', [doc.id]);
      const version = prev.rows[0] ? (prev.rows[0].checksum === doc.checksum ? prev.rows[0].version : prev.rows[0].version + 1) : 1;
      await db.query(`INSERT INTO kb_documents (id, collection, knowledge, jurisdiction, source_type, retrieval, currency, synthetic, domains, technologies, use_cases, checksum, version, doc, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14, now())
        ON CONFLICT (id) DO UPDATE SET collection=$2, knowledge=$3, jurisdiction=$4, source_type=$5, retrieval=$6, currency=$7, synthetic=$8, domains=$9, technologies=$10, use_cases=$11, checksum=$12, version=$13, doc=$14, updated_at=now()`,
        [doc.id, doc.collection, doc.knowledge, doc.jurisdiction || null, doc.sourceType || null, doc.retrieval || 'full-text', doc.currency || 'current', !!doc.synthetic,
          doc.domains || [], doc.technologies || [], doc.useCases || [], doc.checksum || null, version, JSON.stringify({ ...doc, version })]);
      await db.query('DELETE FROM kb_chunks WHERE doc_id = $1', [doc.id]);
      for (let k = 0; k < chunks.length; k++) {
        const c = chunks[k];
        await db.query(`INSERT INTO kb_chunks (id, doc_id, ord, lang, heading, title, body, page_from, page_to, is_table, tsv, embedding) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::tsvector,$12::vector)`,
          [c.id, doc.id, c.ord, c.lang || null, c.heading || null, c.title || null, c.text, c.pageFrom ?? null, c.pageTo ?? null, !!c.table, tsv({ title: c.title, heading: c.heading, text: c.text }), vec(vectors[k])]);
      }
      if (!client) await db.query('COMMIT');
    } catch (e) { if (!client) await db.query('ROLLBACK'); throw e; } finally { if (!client) db.release(); }
    this.cache.delete(doc.id);
  }
  async remove(id) { await this.pool.query('DELETE FROM kb_documents WHERE id = $1', [id]); this.cache.delete(id); }
  async getDoc(id) {
    if (this.cache.has(id)) return this.cache.get(id);
    const r = await this.pool.query('SELECT doc FROM kb_documents WHERE id = $1', [id]);
    const d = r.rows[0] ? r.rows[0].doc : null; this.cache.set(id, d); return d;
  }
  async listDocs() { return (await this.pool.query('SELECT doc FROM kb_documents')).rows.map(r => r.doc); }
  get docs() { return { size: this.meta.documents || 0, get: id => this.cache.get(id) || null }; }
  async stats() {
    const r = await this.pool.query(`SELECT (SELECT count(*) FROM kb_documents)::int AS documents, (SELECT count(*) FROM kb_chunks)::int AS chunks, (SELECT count(*) FROM kb_chunks WHERE embedding IS NOT NULL)::int AS vectors`);
    const by = async k => Object.fromEntries((await this.pool.query(`SELECT ${k} AS k, count(*)::int AS n FROM kb_documents GROUP BY 1`)).rows.map(x => [x.k, x.n]));
    return { store: 'pgvector', ...r.rows[0], dims: this.dims, byCollection: await by('collection'), byKnowledge: await by('knowledge'), meta: this.meta };
  }
  async lexical(terms, { limit = 50, spec = {} } = {}) {
    if (!terms.length) return [];
    const args = [terms.map(x => q(x.t)).join(' | ')];
    const sql = `SELECT c.*, ts_rank_cd(c.tsv, $1::tsquery, 1) AS score FROM kb_chunks c JOIN kb_documents d ON d.id = c.doc_id
      WHERE c.tsv @@ $1::tsquery AND ${where(spec, args)} ORDER BY score DESC LIMIT ${Math.min(+limit || 50, 200)}`;
    return (await this.pool.query(sql, args)).rows.map(r => ({ chunk: rowChunk(r), score: +r.score }));
  }
  async vector(v, { limit = 50, spec = {} } = {}) {
    if (!v) return [];
    const args = [vec(v)];
    const sql = `SELECT c.*, 1 - (c.embedding <=> $1::vector) AS score FROM kb_chunks c JOIN kb_documents d ON d.id = c.doc_id
      WHERE c.embedding IS NOT NULL AND ${where(spec, args)} ORDER BY c.embedding <=> $1::vector LIMIT ${Math.min(+limit || 50, 200)}`;
    return (await this.pool.query(sql, args)).rows.map(r => ({ chunk: rowChunk(r), score: +r.score }));
  }
  /* bring the database in line with a freshly built in-process index: changed and new documents are
     written, removed ones deleted, unchanged ones left alone */
  async syncFrom(mem) {
    const have = new Map((await this.pool.query('SELECT id, checksum FROM kb_documents')).rows.map(r => [r.id, r.checksum]));
    let written = 0, removed = 0;
    for (const d of mem.docs.values()) {
      if (have.get(d.id) === d.checksum) continue;
      const idx = mem.byDoc.get(d.id) || [];
      await this.upsert(d, idx.map(i => mem.chunks[i]), idx.map(i => mem.vectors[i])); written++;
    }
    for (const id of have.keys()) if (!mem.docs.has(id)) { await this.remove(id); removed++; }
    this.meta = { ...mem.meta, documents: mem.docs.size };
    await this.pool.query(`INSERT INTO kb_meta (key, value) VALUES ('index', $1) ON CONFLICT (key) DO UPDATE SET value = $1`, [JSON.stringify(this.meta)]);
    this.cache.clear();
    return { written, removed };
  }
}
module.exports = { PgStore, SCHEMA, tsv };
