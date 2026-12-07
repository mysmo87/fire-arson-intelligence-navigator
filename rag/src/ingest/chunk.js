'use strict';
/* Structure-aware chunking. Input: a document's sections [{ heading, path, text, page, pageTo, table }]
   in reading order. Output: chunks that never cross a section boundary, split at paragraphs and
   then sentences, about 250 to 450 tokens each, with one sentence of overlap, the heading path and
   the page range kept. Tables stay whole unless very large (then split by rows, header repeated). */
const MAX = 1700, MIN = 500, HARD = 2600; // characters (about 4 characters per token in English)

const sentences = p => p.match(/[^.!?؟\n]+(?:[.!?؟]+|\n|$)\s*/gu) || [p];
function packParagraphs(paras) {
  const out = []; let cur = [];
  const len = a => a.reduce((n, x) => n + x.length + 1, 0);
  const flush = () => { if (cur.length) out.push(cur.join('\n')); cur = []; };
  for (let p of paras) {
    if (p.length > MAX) { // a long paragraph: split at sentences
      flush();
      let buf = '';
      for (const s of sentences(p)) { if (buf && buf.length + s.length > MAX) { out.push(buf.trim()); buf = lastSentence(buf); } buf += s; }
      if (buf.trim()) cur = [buf.trim()];
      continue;
    }
    if (cur.length && len(cur) + p.length > MAX) { const tail = lastSentence(cur[cur.length - 1]); flush(); if (tail && tail.length < 300) cur.push(tail); }
    cur.push(p);
  }
  flush();
  /* merge a short last piece into the previous one when the result stays under the hard limit */
  if (out.length > 1 && out[out.length - 1].length < MIN && out[out.length - 2].length + out[out.length - 1].length < HARD) out.splice(-2, 2, out[out.length - 2] + '\n' + out[out.length - 1]);
  return out;
}
function lastSentence(t) { const s = sentences(t.trim()); const last = (s[s.length - 1] || '').trim(); return last.length > 20 ? last + ' ' : ''; }
function splitTable(text) {
  const rows = text.split('\n'), head = rows[0], out = []; let cur = [head];
  for (const r of rows.slice(1)) { if (cur.join('\n').length + r.length > MAX) { out.push(cur.join('\n')); cur = [head]; } cur.push(r); }
  if (cur.length > 1) out.push(cur.join('\n'));
  return out;
}
/* sections -> chunks: [{ ord, heading, text, pageFrom, pageTo, table }] */
function chunkSections(sections, { lang = 'en' } = {}) {
  const chunks = [];
  for (const s of sections) {
    const text = String(s.text || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) continue;
    const heading = s.path || s.heading || '';
    const pieces = s.table ? (text.length > HARD ? splitTable(text) : [text]) : packParagraphs(text.split(/\n\s*\n|\n(?=[•\-–]\s)/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean));
    for (const p of pieces) chunks.push({ ord: chunks.length, heading, text: p, pageFrom: s.page ?? null, pageTo: s.pageTo ?? s.page ?? null, table: !!s.table, lang });
  }
  /* merge consecutive tiny chunks of the same heading */
  const merged = [];
  for (const c of chunks) {
    const prev = merged[merged.length - 1];
    if (prev && !c.table && !prev.table && prev.heading === c.heading && prev.text.length + c.text.length < MIN) { prev.text += '\n' + c.text; prev.pageTo = c.pageTo ?? prev.pageTo; continue; }
    merged.push({ ...c, ord: merged.length });
  }
  return merged;
}
/* the text embedded for a chunk carries its document title and heading (contextual chunking) */
const embedText = (title, c) => [title, c.heading, c.text].filter(Boolean).join('\n');
module.exports = { chunkSections, embedText, MAX };
