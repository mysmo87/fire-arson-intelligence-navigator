'use strict';
/* The "Ask the knowledge base" panel (public/ask-view.js): passages from the knowledge base are
   untrusted text, so they are escaped and only http(s) links are offered; labels exist in both
   languages; and the panel stays hidden when no knowledge base is configured. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = fs.readFileSync(path.join(__dirname, '..', 'public', 'ask-view.js'), 'utf8');

function load(config = { knowledgeBaseUrl: 'https://kb.example.org' }) {
  const I18N = require('../public/i18n.js');
  I18N.setLang('en');
  const classes = new Set();
  const ctx = {
    window: { FAIN_ASK_EXAMPLES: require('../public/data/ask-examples.js') }, URL, console, setTimeout, clearTimeout, AbortController,
    document: { readyState: 'complete', getElementById: () => null, body: { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } } },
    I18N, tr: I18N.tr, CONFIG: config,
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    ic: name => `<svg data-ic="${name}"></svg>`
  };
  vm.runInNewContext(SRC, ctx);
  return { ASK: ctx.window.FAIN_ASK, I18N, classes };
}
const citation = extra => ({
  n: 1, ref: 'S1', id: 'ext:x', title: { en: 'A published guide' }, publisher: 'A publisher', published: '2024-07-10', edition: null,
  jurisdiction: 'International', knowledge: 'external', label: { en: 'Published source', ar: 'مصدر منشور' }, synthetic: false, currency: 'current',
  url: 'https://publisher.example.org/guide.pdf', pages: 'pp. 1-2', heading: 'Catalogue record', lang: 'en', excerpt: 'Plain text.', navigate: { external: true, url: 'https://publisher.example.org/guide.pdf' },
  ...extra
});

test('only http and https links are offered', () => {
  const { ASK } = load();
  const { safeUrl } = ASK._test;
  assert.equal(safeUrl('https://publisher.example.org/a?b=1'), 'https://publisher.example.org/a?b=1');
  for (const bad of ['javascript:alert(1)', 'data:text/html,<b>x</b>', 'vbscript:x', '//evil.example', 'not a url', null]) assert.equal(safeUrl(bad), null, String(bad));
  const html = ASK._test.citationHTML(citation({ url: 'javascript:alert(1)', navigate: { external: true, url: 'javascript:alert(1)' } }));
  assert.doesNotMatch(html, /href=/, 'no link for a script address');
});

test('retrieved text is shown as text, never as markup', () => {
  const { ASK } = load();
  const evil = '<img src=x onerror=alert(1)><script>alert(2)</script>';
  const html = ASK._test.citationHTML(citation({ title: { en: evil }, publisher: evil, excerpt: evil, heading: evil, ref: '<b>S1</b>', edition: '"><svg onload=alert(3)>' }));
  assert.doesNotMatch(html, /<img|<script|<svg onload|<b>S1/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  const rel = ASK._test.relatedHTML({ useCases: [{ id: 'a/b', title: { en: evil }, navigate: { view: 'domains', domain: 'a' } }], technologies: [{ id: 't', title: { en: 'Drones' }, navigate: { external: true, url: 'https://x.org' } }] });
  assert.doesNotMatch(rel, /<img|<script/);
  assert.doesNotMatch(rel, /Related technologies/, 'a related item outside the portal is not offered as an in-app link');
});

test('a passage shows its source, date, pages and links', () => {
  const { ASK } = load();
  const html = ASK._test.citationHTML(citation({}));
  assert.match(html, /S1/);
  assert.match(html, /Published source/);
  assert.match(html, /A publisher/);
  assert.match(html, /10 July 2024/);
  assert.match(html, /Pages 1-2/);
  assert.match(html, /href="https:\/\/publisher\.example\.org\/guide\.pdf" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /Open in the Navigator/, 'an external passage has no in-app link');
  const nav = ASK._test.citationHTML(citation({ knowledge: 'navigator', url: null, navigate: { view: 'domains', domain: 'origin-cause', tab: 'overview' }, pages: null }));
  assert.match(nav, /Open in the Navigator/);
  assert.doesNotMatch(nav, /href=/);
});

test('labels follow the language', () => {
  const { ASK, I18N } = load();
  I18N.setLang('ar');
  try {
    assert.equal(ASK._test.pagesText('p. 38'), 'الصفحة 38');
    assert.equal(ASK._test.pagesText('pp. 1-2'), 'الصفحات 1-2');
    assert.equal(ASK._test.headingText('Catalogue record'), 'سجل فهرسي');
    assert.equal(ASK._test.headingText('4.2 Scene examination'), '4.2 Scene examination', 'a document heading is shown as published');
    const html = ASK._test.citationHTML(citation({ title: { en: 'Guide', ar: 'دليل' } }));
    assert.match(html, /<h3 lang="ar" dir="auto">دليل<\/h3>/);
    assert.match(html, /مصدر منشور/);
  } finally { I18N.setLang('en'); }
});

test('the panel is offered only when a knowledge base is configured', () => {
  const on = load();
  assert.equal(on.ASK.enabled(), true);
  on.ASK.refresh();
  assert.ok(on.classes.has('kb-on'));
  for (const config of [{ knowledgeBaseUrl: '' }, { knowledgeBaseUrl: 'javascript:alert(1)' }, {}]) {
    const off = load(config);
    assert.equal(off.ASK.enabled(), false, JSON.stringify(config));
    off.ASK.refresh();
    assert.ok(!off.classes.has('kb-on'));
  }
});

test('the written answer is text with references only to the passages shown', () => {
  const { ASK } = load();
  const { answerBody, answerHTML } = ASK._test;
  const html = answerBody('Investigators examine **fire patterns** [S1][S3].\n\n- Arc mapping [S2]\n- Witness accounts [S9]\n<img src=x onerror=alert(1)> **<script>x</script>**', 3);
  assert.match(html, /<p>Investigators examine <b>fire patterns<\/b> <button class="ask-ref ask-refl" data-ask="ref" data-n="1"/);
  assert.match(html, /<ul><li>Arc mapping <button[^>]+data-n="2"/);
  assert.doesNotMatch(html, /S9|<img|<script/, 'unknown references and markup are not passed through');
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(answerHTML({ text: '', done: false }, 3), /Writing an answer from the passages/);
  assert.equal(answerBody('Patterns **matter [S', 3), '<p>Patterns matter</p>', 'half-written bold and references are not shown raw');
  const done = answerHTML({ text: 'Text [S1].', done: true, lang: 'en', truncated: true }, 1);
  assert.match(done, /Written by AI from the passages below\./);
  assert.match(done, /AI informs\. People decide\./);
  assert.match(done, /cut short/);
  assert.match(answerHTML({ notice: 'answer-cap', done: true }, 3), /limit for written answers/);
  assert.match(answerHTML({ notice: 'something-new', done: true }, 3), /not available right now/);
});

test('answer events: passages first, then the answer as it is written', () => {
  const { ASK } = load();
  const { parseEvents, onEvent, state } = ASK._test;
  const events = parseEvents('event: passages\ndata: {"lang":"en","coverage":"good","citations":[{"n":1}]}\n\n: ping\n\nevent: delta\ndata: {"t":"Fire "}\n\nevent: delta\ndata: {"t":"patterns [S1]."}\n\nevent: bad\ndata: not json');
  assert.deepEqual([...events].map(e => e.event), ['passages', 'delta', 'delta']);
  events.forEach(onEvent);
  assert.equal(state().answer.text, 'Fire patterns [S1].');
  assert.equal(state().answer.done, false);
  onEvent({ event: 'done', data: { answer: 'Fire patterns [S1].', refs: [1], lang: 'en' } });
  assert.equal(state().answer.done, true);
  onEvent({ event: 'notice', data: { code: 'answer-cap' } });
  assert.equal(state().answer.notice, 'answer-cap');
  onEvent({ event: 'passages', data: { coverage: 'none', citations: [] } });
  assert.equal(state().answer, null, 'no answer box when nothing matched');
});

test('New question clears the question, answer and passages but keeps the page preference', () => {
  const { ASK } = load();
  const { onEvent, state } = ASK._test;
  onEvent({ event: 'passages', data: { coverage: 'good', citations: [{ n: 1 }] } });
  onEvent({ event: 'delta', data: { t: 'Partly written' } });
  state().q = 'A question'; state().scope = false;
  ASK.clear();
  const s = state();
  assert.equal(s.q, ''); assert.equal(s.result, null); assert.equal(s.answer, null); assert.equal(s.error, null); assert.equal(s.busy, false);
  assert.equal(s.scope, false, 'the "Prioritise this page" choice is kept');
  assert.match(SRC, /data-ask="clear"/);
});

test('the panel holds no model details: the service writes answers and keeps the key', () => {
  assert.match(SRC, /\/v1\/ask/);
  assert.match(SRC, /\/v1\/retrieve/, 'passages alone when the service does not write answers');
  assert.doesNotMatch(SRC, /anthropic|claude|api[_-]?key|x-api-key|copilot/i);
});
