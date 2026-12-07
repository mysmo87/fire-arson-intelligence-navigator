'use strict';
/* Text extraction that keeps structure: PDF pages (with page numbers, headings by font size,
   repeated running headers and footers removed, hyphenation joined) and HTML (main content only,
   headings as a path, lists and tables kept). Returns sections:
     [{ heading, path, text, page, pageTo, table }] plus { pages, title } */

/* ---------- PDF */
async function pdf(buf) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p), tc = await page.getTextContent();
    /* group items into lines by baseline */
    const lines = [];
    for (const it of tc.items) {
      if (!it.str) { if (it.hasEOL && lines.length) lines[lines.length - 1].eol = true; continue; }
      const y = Math.round(it.transform[5]), size = Math.round(Math.hypot(it.transform[0], it.transform[1]) * 10) / 10;
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - y) <= 2 && !last.eol) { last.text += (/\s$/.test(last.text) || /^\s/.test(it.str) ? '' : ' ') + it.str; last.size = Math.max(last.size, size); }
      else lines.push({ y, size, text: it.str });
      if (it.hasEOL) lines[lines.length - 1].eol = true;
    }
    pages.push(lines.map(l => ({ ...l, text: l.text.replace(/\s+/g, ' ').trim() })).filter(l => l.text));
    page.cleanup();
  }
  const meta = await doc.getMetadata().catch(() => null);
  await doc.destroy();
  /* running headers and footers: the same line (digits ignored) on more than 40% of pages */
  const key = t => t.toLowerCase().replace(/\d+/g, '#').trim();
  const freq = new Map();
  for (const ls of pages) for (const k of new Set(ls.filter((l, i) => i < 3 || i >= ls.length - 3).map(l => key(l.text)))) freq.set(k, (freq.get(k) || 0) + 1);
  const running = new Set([...freq].filter(([k, n]) => pages.length >= 4 && n / pages.length > 0.4 && k.length < 120).map(([k]) => k));
  const sizes = pages.flat().map(l => l.size).sort((a, b) => a - b), body = sizes[Math.floor(sizes.length / 2)] || 10;
  const sections = [], stack = []; let heading = '', cur = null;
  const flush = () => { if (cur && cur.text.trim()) sections.push(cur); cur = null; };
  pages.forEach((ls, i) => {
    const page = i + 1;
    for (const l of ls) {
      if (running.has(key(l.text)) || /^(page\s*)?\d{1,4}(\s*(of|\/)\s*\d{1,4})?$/i.test(l.text)) continue;
      if (/\.{5,}\s*[\divxlc-]+$/i.test(l.text)) continue;  // table of contents line with dot leaders
      if (/^(\S\s+){4,}\S$/.test(l.text)) continue;          // letter-spaced banner text
      const words = l.text.split(/\s+/).length, letters = (l.text.match(/[A-Za-z؀-ۿ]/g) || []).length;
      const indexLine = /,\s*[\dA-Z]+-\d+/.test(l.text);    // back-of-book index entry
      const numbered = /^((\d+(\.\d+){0,3}\.?)|([A-Z]\.\d+(\.\d+)*)|((Appendix|Annex|Chapter|Section|Part)\s+[A-Z0-9]+[.:]?))\s+([A-Z][a-z]|[؀-ۿ])/.test(l.text) && l.text.length <= 90 && words <= 12;
      const isHeading = ((l.size >= body * 1.18 && l.text.length <= 140) || numbered) && letters >= 3 && !indexLine && !/[.:;,]$/.test(l.text);
      if (isHeading) {
        flush(); heading = l.text.length > 100 ? l.text.slice(0, 100) : l.text;
        /* numbered headings nest by depth (2 > 2.4 > 2.4.1); other headings start a new top level */
        const m = /^(\d+(?:\.\d+)*)\.?\s/.exec(l.text), depth = m ? m[1].split('.').length : 1;
        stack.length = depth - 1; stack[depth - 1] = heading;
        continue;
      }
      if (!cur || cur.page !== page) { flush(); cur = { heading, path: stack.filter(Boolean).join(' > ') || heading, text: '', page, pageTo: page, table: false }; }
      /* join hyphenated words across lines, paragraph breaks on short lines ending a sentence */
      if (cur.text.endsWith('-') && /^[a-z]/.test(l.text)) cur.text = cur.text.slice(0, -1) + l.text;
      else cur.text += (cur.text ? (/[.!?:]$/.test(cur.text) && l.text.length > 0 ? '\n\n' : ' ') : '') + l.text;
    }
  });
  flush();
  return { sections, pages: pages.length, title: (meta && meta.info && meta.info.Title) || null };
}

/* ---------- HTML */
function html(text, { url = null } = {}) {
  const { parse } = require('node-html-parser');
  const root = parse(text, { comment: false, blockTextElements: { script: false, style: false, noscript: false, pre: true } });
  for (const sel of ['script', 'style', 'noscript', 'nav', 'footer', 'aside', 'form', 'svg', 'iframe', 'button', '[role=navigation]', '[role=banner]', '[role=contentinfo]', '.breadcrumb', '.skip-link', '#cookie-banner'])
    for (const n of root.querySelectorAll(sel)) n.remove();
  /* the site header goes; a page header inside the content (title, summary) stays */
  for (const n of root.querySelectorAll('header')) if (!n.closest('main, article, [role=main]') || n.querySelector('nav')) n.remove();
  /* the main content: a landmark with real text, else the smallest ancestor of the page title that
     holds most of the text, else the body */
  const len = n => (n ? n.text.replace(/\s+/g, ' ').length : 0);
  const body = root.querySelector('body') || root;
  let main = ['main', '[role=main]', '#main-content', '#content', '.main-content', '#main'].map(q => root.querySelector(q)).find(n => len(n) > 400);
  if (!main) { let n = root.querySelector('h1'); while (n && n.parentNode && n !== body && len(n) < Math.min(1500, len(body) * 0.5)) n = n.parentNode; main = n && len(n) > 400 ? n : body; }
  const title = ((root.querySelector('h1') || {}).text || (root.querySelector('title') || {}).text || '').replace(/\s+/g, ' ').trim() || null;
  const sections = [], path = []; let cur = null;
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const flush = () => { if (cur && cur.text.trim()) sections.push(cur); cur = null; };
  const ensure = () => { if (!cur) cur = { heading: path[path.length - 1] || '', path: path.filter(Boolean).join(' > '), text: '', page: null, pageTo: null, table: false }; };
  const walk = node => {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { const t = clean(n.text); if (t) { ensure(); cur.text += (cur.text && !cur.text.endsWith('\n') ? ' ' : '') + t; } continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.rawTagName ? n.rawTagName.toLowerCase() : '';
      const h = /^h([1-6])$/.exec(tag);
      if (h) { flush(); const lvl = +h[1]; path.length = lvl - 1; path[lvl - 1] = clean(n.text).slice(0, 120); continue; }
      if (tag === 'table') {
        flush();
        const rows = n.querySelectorAll('tr').map(r => r.querySelectorAll('th,td').map(c => clean(c.text)).join(' | ')).filter(r => r.replace(/[\s|]/g, ''));
        if (rows.length) sections.push({ heading: path[path.length - 1] || '', path: path.filter(Boolean).join(' > '), text: rows.join('\n'), page: null, pageTo: null, table: true });
        continue;
      }
      if (['p', 'li', 'dd', 'dt', 'blockquote', 'pre', 'figcaption'].includes(tag)) { const t = clean(n.text); if (t) { ensure(); cur.text += (cur.text ? '\n\n' : '') + (tag === 'li' ? '• ' : '') + t; } continue; }
      walk(n);
    }
  };
  walk(main); flush();
  return { sections, pages: null, title, url };
}

function plain(text) { return { sections: [{ heading: '', path: '', text: String(text), page: null, pageTo: null, table: false }], pages: null, title: null }; }

module.exports = { pdf, html, plain };
