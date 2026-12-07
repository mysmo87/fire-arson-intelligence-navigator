'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: ASK THE KNOWLEDGE BASE (panel)

   A side panel that sends a question to the knowledge base service (rag/, POST /v1/retrieve) and
   shows the passages it finds, each with its source, publisher, date, pages and links: the
   Navigator page a passage comes from, or the publisher's own page. Nothing is generated here:
   every passage is quoted from its source, so the panel needs no AI provider and has no running
   cost beyond the search service.
   The service address comes from /api/config (KNOWLEDGE_BASE_URL). Without one the panel and its
   buttons stay hidden, so a copy of the portal without the service looks exactly as before.
   Retrieved text is untrusted: every value is escaped (never inserted as markup), only http and
   https links are offered, and they open in a new tab without a referrer.
   Uses app.js helpers at run time only: esc, ic, tr, I18N, CONFIG, openTarget.
   ===================================================================== */
(function () {
  const _t = s => s;
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const MAX = 800, TIMEOUT = 25000, TOP_K = 8;
  const EXAMPLES = [
    { en: 'How do investigators determine the area of origin of a fire?', ar: 'كيف يحدّد المحققون منطقة منشأ الحريق؟' },
    { en: 'What did the Grenfell Tower Inquiry find about the fire service response?', ar: 'ما الذي توصّل إليه تحقيق برج غرينفل بشأن استجابة خدمة الإطفاء؟' },
    { en: 'How are drones used at fire scenes?', ar: 'كيف تُستخدم الطائرات المسيّرة في مسارح الحرائق؟' },
    { en: 'What fire risks do lithium-ion batteries pose?', ar: 'ما مخاطر الحريق التي تشكّلها بطاريات الليثيوم أيون؟' }
  ];
  /* the section labels the service gives Navigator passages and catalogue records (rag/src/ingest/navigator.js) */
  const HEADINGS = [_t('Operational domain'), _t('Use case and interactive showcase'), _t('Operational challenge'), _t('Data and evidence source'),
    _t('Decision-support scenario (synthetic)'), _t('Potential operational outcome'), _t('Safeguard'), _t('Current industry practice'), _t('Synthetic case'),
    _t('Investigation lifecycle stage'), _t('Responsible AI principle'), _t('Data source type'), _t('Method reference'), _t('Verified published source'),
    _t('Technology'), _t('Technology evidence assessment'), _t('Industry Pulse item'), _t('Upcoming industry event'), _t('Industry Outlook theme'),
    _t('Outlook application assessment'), _t('Real-world maturity of a use case'), _t('Catalogue record')];
  const COVERAGE = { good: _t('Strong match'), partial: _t('Partial match'), thin: _t('Few close matches'), none: _t('No close matches') };
  const CURRENCY = { superseded: _t('Superseded'), historical: _t('Historical') };

  const fresh = () => ({ q: '', asked: null, busy: false, result: null, error: null, scope: true });
  let S = fresh(), ctrl = null, layer = null, box = null, lastFocus = null, seq = 0;

  const base = () => { const u = (typeof CONFIG === 'object' && CONFIG.knowledgeBaseUrl) || ''; return /^https?:\/\/[^\s]+$/.test(u) ? u.replace(/\/+$/, '') : ''; };
  const enabled = () => !!base();
  const isOpen = () => !!(layer && layer.classList.contains('open'));
  const safeUrl = u => { try { const x = new URL(String(u)); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : null; } catch (e) { return null; } };
  const headingText = h => (h && HEADINGS.includes(h) ? tr(h) : h || '');

  /* what is on screen, as the service's context (it favours passages about this page) and as a label */
  function page() {
    const c = window.FAIN_CONTEXT ? window.FAIN_CONTEXT.current() : null;
    if (!c || c.view === 'home') return null;
    const ctx = { view: c.view };
    let label = '';
    if (c.view === 'domains' && c.domain) {
      const m = (window.FAIN_DOMAINS.domains || []).find(d => d.id === c.domain);
      ctx.domain = c.domain; label = m ? L(m.title) : '';
      if (c.useCase && m) {
        const content = (window.FAIN_DOMAIN_CONTENT || {})[c.domain], i = content ? content.useCases.findIndex(u => u.id === c.useCase) : -1;
        ctx.useCase = c.useCase; if (i >= 0 && m.focus[i]) label += ' · ' + L(m.focus[i]);
      }
    } else if (c.view === 'technologies' && c.technology) {
      const t = ((window.FAIN_TECH || {}).items || []).find(x => x.id === c.technology);
      ctx.technology = c.technology; label = t ? L(t.title) : '';
    }
    if (!label) label = tr({ domains: 'Explore Use Cases', technologies: 'Discover Technologies', pulse: 'Industry Pulse', outlook: 'Industry Outlook', lifecycle: 'Investigation Lifecycle', oversight: 'Responsible AI' }[c.view] || '');
    return label ? { ctx, label } : null;
  }

  /* ---------- rendering (every value from the service goes through esc) */
  const pagesText = p => { const m = /^(pp?)\.\s*(.+)$/.exec(p || ''); return m ? tr(m[1] === 'pp' ? 'Pages {p}' : 'Page {p}', { p: m[2] }) : p || ''; };
  const dateText = d => {
    if (!d) return '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return String(d).slice(0, 10);
    const x = new Date(d + 'T00:00:00Z');
    return isNaN(x) ? d : x.toLocaleDateString(I18N.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  };
  const titleOf = t => { const ar = I18N.lang === 'ar' && t && t.ar; return { text: ar ? t.ar : (t && t.en) || '', lang: ar ? 'ar' : 'en' }; };

  function citationHTML(c) {
    const t = titleOf(c.title), link = safeUrl(c.url || (c.navigate && c.navigate.external && c.navigate.url));
    const inApp = c.navigate && !c.navigate.external && c.navigate.view;
    const meta = [c.publisher, dateText(c.published), c.edition, c.jurisdiction ? tr(c.jurisdiction) : '', pagesText(c.pages)].filter(Boolean);
    const kind = ['external', 'verified', 'navigator', 'illustrative'].includes(c.knowledge) ? c.knowledge : 'external';
    return `<article class="ask-cite">
      <div class="ask-cite-top"><span class="ask-ref">${esc(c.ref)}</span><span class="ask-kind k-${kind}">${esc(L(c.label))}</span>${c.synthetic ? `<span class="ask-flag">${esc(tr('Synthetic example'))}</span>` : ''}${CURRENCY[c.currency] ? `<span class="ask-flag">${esc(tr(CURRENCY[c.currency]))}</span>` : ''}</div>
      <h3 lang="${t.lang}" dir="auto">${esc(t.text)}</h3>
      ${meta.length ? `<p class="ask-meta">${meta.map(x => `<bdi>${esc(x)}</bdi>`).join('<i aria-hidden="true">·</i>')}</p>` : ''}
      ${c.heading ? `<p class="ask-sec" dir="auto">${esc(headingText(c.heading))}</p>` : ''}
      <blockquote lang="${c.lang === 'ar' ? 'ar' : 'en'}" dir="auto">${esc(c.excerpt)}</blockquote>
      ${inApp || link ? `<div class="ask-acts">${inApp ? `<button class="btn btn-ghost btn-sm" data-ask="open" data-n="${Number(c.n)}">${ic('arrow')}<span>${esc(tr('Open in the Navigator'))}</span></button>` : ''}${link ? `<a class="btn btn-ghost btn-sm" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${ic('ext')}<span>${esc(tr("Publisher's page"))}</span></a>` : ''}</div>` : ''}
    </article>`;
  }
  /* related use cases or technologies that open inside the portal (at most six of each) */
  const related = (r, k) => ((r && r[k]) || []).filter(x => x && x.title && x.navigate && !x.navigate.external && x.navigate.view).slice(0, 6);
  function relatedHTML(r) {
    const groups = [['useCases', _t('Related use cases')], ['technologies', _t('Related technologies')]]
      .map(([k, label]) => ({ k, label, xs: related(r, k) })).filter(g => g.xs.length);
    if (!groups.length) return '';
    return `<section class="ask-rel">${groups.map(g => `<h4>${esc(tr(g.label))}</h4><div class="ask-chips">${g.xs.map((x, i) => `<button class="ask-chip" data-ask="rel" data-k="${g.k}" data-i="${i}" dir="auto">${esc(L(x.title))}</button>`).join('')}</div>`).join('')}</section>`;
  }
  const examplesHTML = () => `<section class="ask-ex"><h4>${esc(tr('Try a question'))}</h4><div class="ask-chips">${EXAMPLES.map((x, i) => `<button class="ask-chip" data-ask="example" data-i="${i}" dir="auto">${esc(L(x))}</button>`).join('')}</div></section>`;
  function outHTML() {
    if (S.busy) return `<p class="ask-status">${esc(tr('Searching the knowledge base…'))}</p><div class="ask-skel" aria-hidden="true"><i></i><i></i><i></i></div>`;
    if (S.error) return `<div class="ask-err" role="alert">${ic('alert')}<p>${esc(S.error)}</p><button class="btn btn-ghost btn-sm" data-ask="retry">${esc(tr('Try again'))}</button></div>`;
    const r = S.result;
    if (!r) return examplesHTML();
    const cites = Array.isArray(r.citations) ? r.citations : [];
    if (!cites.length || r.coverage === 'none') return `<p class="ask-status">${esc(tr('No passages match this question closely. Try other words, or one of these questions.'))}</p>${examplesHTML()}`;
    return `<p class="ask-status"><b>${esc(tr('Passages found: {n}', { n: cites.length }))}</b><span class="ask-cov c-${esc(r.coverage)}">${esc(tr(COVERAGE[r.coverage] || COVERAGE.partial))}</span></p>
      <div class="ask-list">${cites.map(citationHTML).join('')}</div>${relatedHTML(r.related)}`;
  }
  function render() {
    if (!box) return;
    const p = page();
    box.innerHTML = `<header class="ask-head">
        <span class="ask-ic">${ic('rag')}</span>
        <div><h2 id="askTitle">${esc(tr('Ask the knowledge base'))}</h2><p>${esc(tr('Passages from the Navigator and from published sources, each with its reference.'))}</p></div>
        <button class="icon-btn ask-close" data-ask="close" aria-label="${esc(tr('Close'))}">${ic('close')}</button>
      </header>
      <div class="ask-form">
        <label class="ask-label" for="askQ">${esc(tr('Your question'))}</label>
        <div class="ask-row"><textarea id="askQ" rows="2" maxlength="${MAX}" dir="auto" placeholder="${esc(tr('Ask about methods, standards, technologies or published findings'))}"></textarea>
        <button class="btn btn-primary ask-go" data-ask="go">${ic('search')}<span>${esc(tr('Search'))}</span></button></div>
        ${p ? `<label class="ask-scope"><input type="checkbox" data-ask="scope"${S.scope ? ' checked' : ''}><span>${esc(tr('Prioritise this page'))}: <b dir="auto">${esc(p.label)}</b></span></label>` : ''}
      </div>
      <div class="ask-out" aria-live="polite" aria-busy="${S.busy}">${outHTML()}</div>`;
    box.querySelector('#askQ').value = S.q;
  }
  function renderOut() {
    const out = box && box.querySelector('.ask-out'); if (!out) return render();
    out.setAttribute('aria-busy', String(S.busy)); out.innerHTML = outHTML(); out.scrollTop = 0;
  }

  /* ---------- the request */
  function message(status, body) {
    if (status === 429 && body && body.error === 'daily-cap') return tr("Today's question limit has been reached. Try again tomorrow.");
    if (status === 429) return tr('Too many questions in a short time. Try again in a minute.');
    if (status === 503) return tr('The knowledge base is starting. Try again in a minute.');
    if (status === 400) return tr('Write a question of at least two characters.');
    return tr('The knowledge base cannot be reached right now. Try again shortly.');
  }
  async function ask(question) {
    question = String(question || '').replace(/\s+/g, ' ').trim().slice(0, MAX);
    S.q = question;
    if (question.length < 2) { S.error = tr('Write a question of at least two characters.'); S.result = null; renderOut(); return; }
    if (ctrl) ctrl.abort();
    const mine = ++seq, c = new AbortController(), timer = setTimeout(() => c.abort(), TIMEOUT);
    ctrl = c; S.busy = true; S.error = null; S.asked = question; renderOut();
    const p = S.scope ? page() : null;
    try {
      const res = await fetch(base() + '/v1/retrieve', {
        method: 'POST', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: c.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, lang: I18N.lang === 'ar' ? 'ar' : 'en', topK: TOP_K, ...(p ? { context: p.ctx } : {}) })
      });
      let body = null; try { body = await res.json(); } catch (e) { body = null; }
      if (mine !== seq) return;
      if (!res.ok || !body || !Array.isArray(body.citations)) { S.result = null; S.error = message(res.status, body); }
      else S.result = body;
    } catch (e) {
      if (mine !== seq) return;
      S.result = null; S.error = message(0);
    } finally {
      clearTimeout(timer);
      if (mine === seq) { S.busy = false; ctrl = null; renderOut(); }
    }
  }

  /* ---------- opening, closing and the keyboard */
  function open() {
    if (!enabled() || !layer) return;
    if (!isOpen()) { lastFocus = document.activeElement; layer.classList.add('open'); layer.removeAttribute('hidden'); }
    render();
    setTimeout(() => { const q = box.querySelector('#askQ'); if (q) q.focus({ preventScroll: true }); }, 30);
  }
  function close() {
    if (!isOpen()) return;
    layer.classList.remove('open'); layer.setAttribute('hidden', '');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  function reset() { if (ctrl) ctrl.abort(); seq++; ctrl = null; S = fresh(); close(); if (box) box.innerHTML = ''; }
  function focusables() { return [...box.querySelectorAll('button:not([disabled]), a[href], textarea, input')].filter(el => el.offsetParent !== null); }

  function bind() {
    layer = document.getElementById('ask'); box = document.getElementById('askBox');
    if (!layer || !box) return;
    layer.addEventListener('click', e => {
      if (e.target === layer) return close();
      const t = e.target.closest('[data-ask]'); if (!t || t.tagName === 'INPUT') return;
      const a = t.dataset.ask;
      if (a === 'close') close();
      else if (a === 'go') ask(box.querySelector('#askQ').value);
      else if (a === 'retry') ask(S.asked || box.querySelector('#askQ').value);
      else if (a === 'example') { const x = EXAMPLES[Number(t.dataset.i)]; if (x) { box.querySelector('#askQ').value = L(x); ask(L(x)); } }
      else if (a === 'open') { const c = ((S.result || {}).citations || []).find(x => Number(x.n) === Number(t.dataset.n)); if (c && c.navigate) { close(); openTarget(c.navigate); } }
      else if (a === 'rel') { const x = related((S.result || {}).related, t.dataset.k)[Number(t.dataset.i)]; if (x) { close(); openTarget(x.navigate); } }
    });
    layer.addEventListener('change', e => { if (e.target.matches('[data-ask="scope"]')) S.scope = e.target.checked; });
    layer.addEventListener('input', e => { if (e.target.id === 'askQ') S.q = e.target.value; });
    layer.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key === 'Enter' && e.target.id === 'askQ' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(e.target.value); return; }
      if (e.key === 'Tab') { // keep the keyboard inside the panel while it is open
        const f = focusables(); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  /* the header and home buttons appear only when a knowledge base is configured */
  function refresh() {
    document.body.classList.toggle('kb-on', enabled());
    if (isOpen()) render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();

  window.FAIN_ASK = { enabled, open, close, isOpen, reset, refresh, ask, _test: { safeUrl, pagesText, headingText, citationHTML, relatedHTML } };
})();
