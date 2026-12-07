'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: ASK THE KNOWLEDGE BASE (panel)

   A side panel that sends a question to the knowledge base service (rag/) and shows the passages
   it finds, each with its source, publisher, date, pages and links: the Navigator page a passage
   comes from, or the publisher's own page.
   When the service writes answers (POST /v1/ask), the passages arrive first and a short answer
   written from them follows above them, as it is produced, with [S1]-style references that lead to
   the passages. The service holds the model key and the daily limit; this page never sees either.
   When it does not, or after a limit, the panel shows the passages alone (POST /v1/retrieve).
   The service address comes from /api/config (KNOWLEDGE_BASE_URL). Without one the panel and its
   buttons stay hidden, so a copy of the portal without the service looks exactly as before.
   Retrieved text and written answers are untrusted: every value is escaped (never inserted as
   markup), the answer keeps only bold, lists and references to the passages shown, only http and
   https links are offered, and they open in a new tab without a referrer.
   Uses app.js helpers at run time only: esc, ic, tr, I18N, CONFIG, openTarget.
   ===================================================================== */
(function () {
  const _t = s => s;
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const MAX = 800, TIMEOUT = 25000, ANSWER_TIMEOUT = 90000, TOP_K = 8;
  const EXAMPLES = window.FAIN_ASK_EXAMPLES || []; // data/ask-examples.js
  /* the activity audit (activity.js): counts only, never the text of a question */
  const note = (type, fields) => { if (window.FAIN_ACTIVITY) window.FAIN_ACTIVITY.event(type, fields); };
  const viewNow = () => (((document.body || {}).dataset) || {}).view || 'home';
  /* the section labels the service gives Navigator passages and catalogue records (rag/src/ingest/navigator.js) */
  const HEADINGS = [_t('Operational domain'), _t('Use case and interactive showcase'), _t('Operational challenge'), _t('Data and evidence source'),
    _t('Decision-support scenario (synthetic)'), _t('Potential operational outcome'), _t('Safeguard'), _t('Current industry practice'), _t('Synthetic case'),
    _t('Investigation lifecycle stage'), _t('Responsible AI principle'), _t('Data source type'), _t('Method reference'), _t('Verified published source'),
    _t('Technology'), _t('Technology evidence assessment'), _t('Industry Pulse item'), _t('Upcoming industry event'), _t('Industry Outlook theme'),
    _t('Outlook application assessment'), _t('Real-world maturity of a use case'), _t('Catalogue record')];
  const COVERAGE = { good: _t('Strong match'), partial: _t('Partial match'), thin: _t('Few close matches'), none: _t('No close matches') };
  const CURRENCY = { superseded: _t('Superseded'), historical: _t('Historical') };
  /* why no answer was written; the passages are shown in every case */
  const NOTICES = {
    'answer-cap': _t("Today's limit for written answers has been reached. The passages are below."),
    'answer-limit': _t('You have reached your limit of written answers for today. The passages are below.'),
    'answer-declined': _t('A written answer cannot be given for this question. The passages are below.'),
    'answer-unavailable': _t('A written answer is not available right now. The passages are below.')
  };

  const fresh = () => ({ q: '', asked: null, busy: false, result: null, answer: null, error: null, scope: true });
  /* answers: whether the service writes answers (null until known) */
  let S = fresh(), answers = null, ctrl = null, layer = null, box = null, lastFocus = null, seq = 0, frame = 0;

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
    return `<article class="ask-cite" data-n="${Number(c.n)}" tabindex="-1">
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
  /* the written answer: text only, with bold, bullet lists and references to the passages shown */
  function answerBody(text, count) {
    const inline = x => esc(x)
      .replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '')
      .replace(/\[S(\d{1,2})\]/g, (m, k) => { const n = Number(k); return n >= 1 && n <= count ? `<button class="ask-ref ask-refl" data-ask="ref" data-n="${n}" aria-label="${esc(tr('Source {n}', { n }))}">S${n}</button>` : ''; });
    let html = '', para = [], list = [];
    const endPara = () => { if (para.length) html += `<p>${inline(para.join(' '))}</p>`; para = []; };
    const endList = () => { if (list.length) html += `<ul>${list.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`; list = []; };
    /* a reference still being written ("[S", "[S1") waits until it is complete */
    for (const raw of String(text || '').replace(/\r/g, '').replace(/\[(?:S\d{0,2})?$/, '').split('\n')) {
      const line = raw.trim().replace(/^#{1,6}\s+/, ''), item = /^(?:[-*•]|\d{1,2}[.)])\s+(.+)$/.exec(line);
      if (!line) { endPara(); endList(); } else if (item) { endPara(); list.push(item[1]); } else { endList(); para.push(line); }
    }
    endPara(); endList();
    return html;
  }
  function answerHTML(a, count) {
    if (!a) return '';
    if (a.notice) return `<section class="ask-ans is-notice">${ic('info')}<p>${esc(tr(NOTICES[a.notice] || NOTICES['answer-unavailable']))}</p></section>`;
    const writing = !a.done, body = answerBody(a.text, count);
    return `<section class="ask-ans${writing ? ' is-writing' : ''}" aria-busy="${writing}">
      <div class="ask-ans-top"><span class="ask-ans-ic">${ic('spark')}</span><h3>${esc(tr('Answer'))}</h3></div>
      <div class="ask-ans-body" lang="${a.lang === 'ar' ? 'ar' : a.lang === 'en' ? 'en' : I18N.lang}" dir="auto">${body || `<p class="ask-ans-wait">${esc(tr('Writing an answer from the passages…'))}</p>`}</div>
      ${a.done && a.truncated ? `<p class="ask-ans-more">${esc(tr('The answer was cut short. The passages below give the full picture.'))}</p>` : ''}
      <p class="ask-ans-note">${esc(tr('Written by AI from the passages below.'))} <b>${esc(tr('AI informs. People decide.'))}</b></p>
    </section>`;
  }
  const examplesHTML = () => `<section class="ask-ex"><h4>${esc(tr('Try a question'))}</h4><div class="ask-chips">${EXAMPLES.map((x, i) => `<button class="ask-chip" data-ask="example" data-i="${i}" dir="auto">${esc(L(x))}</button>`).join('')}</div></section>`;
  function outHTML() {
    if (S.busy) return `<p class="ask-status">${esc(tr('Searching the knowledge base…'))}</p><div class="ask-skel" aria-hidden="true"><i></i><i></i><i></i></div>`;
    if (S.error) return `<div class="ask-err" role="alert">${ic('alert')}<p>${esc(S.error)}</p><button class="btn btn-ghost btn-sm" data-ask="retry">${esc(tr('Try again'))}</button></div>`;
    const r = S.result;
    if (!r) return examplesHTML();
    const cites = Array.isArray(r.citations) ? r.citations : [];
    if (!cites.length || r.coverage === 'none') return `<p class="ask-status">${esc(tr('No passages match this question closely. Try other words, or one of these questions.'))}</p>${examplesHTML()}`;
    return `${answerHTML(S.answer, cites.length)}<p class="ask-status"><b>${esc(tr('Passages found: {n}', { n: cites.length }))}</b><span class="ask-cov c-${esc(r.coverage)}">${esc(tr(COVERAGE[r.coverage] || COVERAGE.partial))}</span></p>
      <div class="ask-list">${cites.map(citationHTML).join('')}</div>${relatedHTML(r.related)}`;
  }
  function render() {
    if (!box) return;
    const p = page();
    box.innerHTML = `<header class="ask-head">
        <span class="ask-ic">${ic('rag')}</span>
        <div><h2 id="askTitle">${esc(tr('Ask the knowledge base'))}</h2><p class="ask-sub">${esc(subtitle())}</p></div>
        <button class="icon-btn ask-close" data-ask="close" aria-label="${esc(tr('Close'))}">${ic('close')}</button>
      </header>
      <div class="ask-form">
        <div class="ask-lrow"><label class="ask-label" for="askQ">${esc(tr('Your question'))}</label>
        <button class="ask-clear" data-ask="clear" title="${esc(tr('Clear the question and results'))}"${used() ? '' : ' hidden'}>${ic('reset')}<span>${esc(tr('New question'))}</span></button></div>
        <div class="ask-row"><textarea id="askQ" rows="2" maxlength="${MAX}" dir="auto" placeholder="${esc(tr('Ask about methods, standards, technologies or published findings'))}"></textarea>
        <button class="btn btn-primary ask-go" data-ask="go">${ic('search')}<span>${esc(tr('Search'))}</span></button></div>
        ${p ? `<label class="ask-scope"><input type="checkbox" data-ask="scope"${S.scope ? ' checked' : ''}><span>${esc(tr('Prioritise this page'))}: <b dir="auto">${esc(p.label)}</b></span></label>` : ''}
      </div>
      <div class="ask-out" aria-live="polite" aria-busy="${S.busy}">${outHTML()}</div>`;
    box.querySelector('#askQ').value = S.q;
  }
  const subtitle = () => tr(answers ? 'Answers written from the Navigator and published sources, with each passage and its reference.' : 'Passages from the Navigator and from published sources, each with its reference.');
  const writing = () => !!(S.answer && !S.answer.done && !S.answer.notice);
  /* "New question" is offered once there is something to clear */
  const used = () => !!(S.q || S.result || S.error || S.answer || S.busy);
  const syncClear = () => { const b = box && box.querySelector('.ask-clear'); if (b) b.hidden = !used(); };
  function renderOut() {
    const out = box && box.querySelector('.ask-out'); if (!out) return render();
    out.setAttribute('aria-busy', String(S.busy || writing())); out.innerHTML = outHTML(); out.scrollTop = 0;
    syncClear();
  }
  /* while an answer is written, only its section is redrawn, at most once a frame */
  function renderAnswer() {
    if (frame) return;
    frame = (window.requestAnimationFrame || (f => setTimeout(f, 16)))(() => {
      frame = 0;
      const out = box && box.querySelector('.ask-out'), el = out && out.querySelector('.ask-ans');
      if (!el) return renderOut();
      const cites = (S.result && S.result.citations) || [];
      el.outerHTML = answerHTML(S.answer, cites.length);
      out.setAttribute('aria-busy', String(S.busy || writing()));
    });
  }

  /* ---------- the request */
  function message(status, body) {
    if (status === 429 && body && body.error === 'daily-cap') return tr("Today's question limit has been reached. Try again tomorrow.");
    if (status === 429) return tr('Too many questions in a short time. Try again in a minute.');
    if (status === 503) return tr('The knowledge base is starting. Try again in a minute.');
    if (status === 400) return tr('Write a question of at least two characters.');
    return tr('The knowledge base cannot be reached right now. Try again shortly.');
  }
  /* server-sent events: blocks of "event:" and "data:" lines separated by a blank line */
  function parseEvents(chunk) {
    return chunk.split('\n\n').map(b => {
      let event = 'message', data = '';
      for (const line of b.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) data += (data ? '\n' : '') + line.slice(5).trim();
      }
      if (!data) return null;
      try { return { event, data: JSON.parse(data) }; } catch (e) { return null; }
    }).filter(Boolean);
  }
  function onEvent(e) {
    if (e.event === 'passages' && e.data && Array.isArray(e.data.citations)) {
      S.result = e.data; S.busy = false; S.answer = e.data.citations.length && e.data.coverage !== 'none' ? { text: '', done: false } : null; renderOut();
    } else if (e.event === 'delta' && S.answer && !S.answer.done && e.data && typeof e.data.t === 'string') {
      S.answer.text += e.data.t; renderAnswer();
    } else if (e.event === 'done' && e.data && typeof e.data.answer === 'string') {
      S.answer = { text: e.data.answer, done: true, lang: e.data.lang, truncated: !!e.data.truncated }; renderAnswer();
    } else if (e.event === 'notice' && e.data) {
      S.answer = e.data.code === 'no-evidence' ? null : { notice: String(e.data.code), done: true }; renderAnswer();
    }
  }
  async function stream(res, mine, restart) {
    const reader = res.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (mine !== seq) { reader.cancel().catch(() => {}); return; }
      if (done) break;
      buf += dec.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      const end = buf.lastIndexOf('\n\n'); if (end < 0) continue;
      const events = parseEvents(buf.slice(0, end)); buf = buf.slice(end + 2);
      for (const e of events) { if (e.event === 'passages') restart(); onEvent(e); }
    }
    if (buf.trim()) parseEvents(buf).forEach(onEvent);
  }
  async function ask(question, example) {
    question = String(question || '').replace(/\s+/g, ' ').trim().slice(0, MAX);
    S.q = question;
    if (question.length < 2) { S.error = tr('Write a question of at least two characters.'); S.result = null; S.answer = null; renderOut(); return; }
    if (ctrl) ctrl.abort();
    const mine = ++seq, c = new AbortController();
    let timer = setTimeout(() => c.abort(), TIMEOUT);
    const restart = () => { clearTimeout(timer); timer = setTimeout(() => c.abort(), ANSWER_TIMEOUT); };
    ctrl = c; S.busy = true; S.error = null; S.result = null; S.answer = null; S.asked = question; renderOut();
    const p = S.scope ? page() : null;
    let streamed = false;
    note('question_asked', { how: Number.isInteger(example) ? 'example' : 'typed', example, lang: I18N.lang === 'ar' ? 'ar' : 'en', page: viewNow(), scoped: !!p });
    const body = JSON.stringify({ question, lang: I18N.lang === 'ar' ? 'ar' : 'en', topK: TOP_K, ...(p ? { context: p.ctx } : {}) });
    const post = path => fetch(base() + path, {
      method: 'POST', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: c.signal,
      headers: { 'Content-Type': 'application/json' }, body
    });
    try {
      let res = answers === false ? null : await post('/v1/ask');
      if (res && res.status === 503) {
        const b = await res.clone().json().catch(() => null);
        if (b && /not-enabled$/.test(String(b.error || ''))) { answers = false; res = null; const sub = box && box.querySelector('.ask-sub'); if (sub) sub.textContent = subtitle(); }
      }
      if (res && res.ok && /^text\/event-stream/.test(res.headers.get('content-type') || '')) {
        streamed = true;
        await stream(res, mine, restart);
        if (mine !== seq) return;
        if (!S.result) { S.error = message(0); }
        else if (writing()) S.answer = { notice: 'answer-unavailable', done: true };
        return;
      }
      if (!res) res = await post('/v1/retrieve');
      let json = null; try { json = await res.json(); } catch (e) { json = null; }
      if (mine !== seq) return;
      if (!res.ok || !json || !Array.isArray(json.citations)) { S.result = null; S.error = message(res.status, json); }
      else S.result = json;
    } catch (e) {
      if (mine !== seq) return;
      if (S.result) { if (writing()) S.answer = { notice: 'answer-unavailable', done: true }; } // the passages stay
      else { S.result = null; S.error = message(0); }
    } finally {
      clearTimeout(timer);
      /* after a streamed answer only the answer is redrawn, so a reader who scrolled keeps their place */
      if (mine === seq) { S.busy = false; ctrl = null; if (streamed && S.result) renderAnswer(); else renderOut(); note('question_result', outcome()); }
    }
  }
  /* how a question ended, for the activity audit: whether an answer was written, how well the passages matched, and the collection of the best passage */
  function outcome() {
    const r = S.result, cites = (r && r.citations) || [];
    if (!r) return { result: 'error' };
    const base = { coverage: r.coverage, passages: cites.length, topic: cites[0] && cites[0].collection };
    if (!cites.length || r.coverage === 'none') return { ...base, result: 'no-passages' };
    const a = S.answer;
    if (a && a.notice) return { ...base, result: a.notice };
    if (a && a.done && a.text) return { ...base, result: 'answered', refs: (a.text.match(/\[S\d{1,2}\]/g) || []).length };
    return { ...base, result: 'passages' };
  }

  /* whether the service writes answers, asked once when the panel first opens */
  function probe() {
    if (answers !== null || !enabled()) return;
    answers = undefined;
    fetch(base() + '/health', { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' })
      .then(r => r.json()).then(j => {
        if (answers !== undefined) return;
        answers = !!(j && j.answers && j.answers.enabled);
        const sub = box && box.querySelector('.ask-sub'); if (sub) sub.textContent = subtitle();
      }).catch(() => { if (answers === undefined) answers = null; });
  }

  /* ---------- opening, closing and the keyboard */
  function open() {
    if (!enabled() || !layer) return;
    if (!isOpen()) { lastFocus = document.activeElement; layer.classList.add('open'); layer.removeAttribute('hidden'); note('ask_opened', { page: viewNow() }); }
    probe();
    render();
    setTimeout(() => { const q = box.querySelector('#askQ'); if (q) q.focus({ preventScroll: true }); }, 30);
  }
  function close() {
    if (!isOpen()) return;
    layer.classList.remove('open'); layer.setAttribute('hidden', '');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  function reset() { if (ctrl) ctrl.abort(); seq++; ctrl = null; S = fresh(); close(); if (box) box.innerHTML = ''; }
  /* New question: stops any search or answer under way (the service then stops writing), empties the
     question, answer and passages, and keeps the panel open with the example questions */
  function clear() {
    if (ctrl) ctrl.abort();
    seq++; ctrl = null;
    const scope = S.scope; S = fresh(); S.scope = scope;
    if (!box || !isOpen()) return;
    render();
    const q = box.querySelector('#askQ'); if (q) q.focus({ preventScroll: true });
  }
  function focusables() { return [...box.querySelectorAll('button:not([disabled]), a[href], textarea, input')].filter(el => el.offsetParent !== null); }

  function bind() {
    layer = document.getElementById('ask'); box = document.getElementById('askBox');
    if (!layer || !box) return;
    layer.addEventListener('click', e => {
      if (e.target === layer) return close();
      const t = e.target.closest('[data-ask]'); if (!t || t.tagName === 'INPUT') return;
      const a = t.dataset.ask;
      if (a === 'close') close();
      else if (a === 'clear') { note('new_question'); clear(); }
      else if (a === 'go') ask(box.querySelector('#askQ').value);
      else if (a === 'retry') ask(S.asked || box.querySelector('#askQ').value);
      else if (a === 'example') { const x = EXAMPLES[Number(t.dataset.i)]; if (x) { box.querySelector('#askQ').value = L(x); ask(L(x), Number(t.dataset.i)); } }
      else if (a === 'open') { const c = ((S.result || {}).citations || []).find(x => Number(x.n) === Number(t.dataset.n)); if (c && c.navigate) { note('citation_opened', { kind: 'navigator' }); close(); openTarget(c.navigate); } }
      else if (a === 'ref') {
        note('citation_opened', { kind: 'reference' });
        const el = box.querySelector(`.ask-cite[data-n="${Number(t.dataset.n)}"]`);
        if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('is-hit'); el.focus({ preventScroll: true }); setTimeout(() => el.classList.remove('is-hit'), 1600); }
      }
      else if (a === 'rel') { const x = related((S.result || {}).related, t.dataset.k)[Number(t.dataset.i)]; if (x) { note('citation_opened', { kind: 'related' }); close(); openTarget(x.navigate); } }
    });
    /* a publisher's page opens in a new tab: counted, not stopped */
    layer.addEventListener('click', e => { if (e.target.closest('.ask-cite a[href]')) note('citation_opened', { kind: 'publisher' }); });
    layer.addEventListener('change', e => { if (e.target.matches('[data-ask="scope"]')) S.scope = e.target.checked; });
    layer.addEventListener('input', e => { if (e.target.id === 'askQ') { S.q = e.target.value; syncClear(); } });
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

  window.FAIN_ASK = { enabled, open, close, isOpen, reset, clear, refresh, ask, _test: { safeUrl, pagesText, headingText, citationHTML, relatedHTML, answerBody, answerHTML, parseEvents, onEvent, state: () => S } };
})();
