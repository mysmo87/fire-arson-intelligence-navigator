'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INVESTIGATION LIFECYCLE VIEW

   The connected journey across one fire incident, in the agreed seven stages:
     - a track of the seven stages, each closed by a decision gate, with play, pause, previous
       and next (it plays once through and pauses at the end)
     - the selected stage: purpose, what AI and analytics may support, what remains a human
       decision, and the decision gate with the role that holds it
     - "Practised in this stage": the developed use cases mapped to the stage, grouped by domain
       (leading domains first); each card opens its live demonstration on the domain page
     - the domains × stages matrix: a cell selects the stage and highlights that domain's use
       cases; a domain row follows the domain across the stages
   A domain page can open a stage directly (goto), and the view then offers the way back.

   Content: data/lifecycle.js (stages, use case mapping and strings), data/domains.js (domain
   identities), content/<domain>.js (use case summaries and decisions).
   Uses app.js helpers at run time only: esc, ic, I18N, REDUCED, state, navigate.
   ===================================================================== */
(function () {
  const LC = window.FAIN_LIFECYCLE, D = window.FAIN_DOMAINS;
  /* k: selected stage; from: the domain page that opened the view; dom: the domain followed;
     last: the use case or domain last opened from here, brought back into view on return */
  const fresh = () => ({ k: 0, from: null, dom: null, last: null, reveal: false });
  let S = fresh(), bound = null, timer = 0;

  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const U = k => L(LC.ui[k]);
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => (k in p ? p[k] : '{' + k + '}'));
  const icon = (name, cls = '') => window.FAIN_FLOW.icon(name, cls);
  const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
  const rtl = () => document.documentElement.dir === 'rtl';
  const meta = id => D.domains.find(m => m.id === id);
  const CT = id => (window.FAIN_DOMAIN_CONTENT || {})[id] || null;
  const kindTag = k => `<span class="kind k-${k}">${esc(L(D.kinds[k]))}</span>`;
  const accentOf = s => (meta(s.domains.primary[0]) || {}).accent || 'var(--accent)';
  const roleOf = (s, id) => (s.domains.primary.includes(id) ? 'p' : s.domains.supporting.includes(id) ? 's' : 'n');
  const roleName = r => U(r === 'p' ? 'primary' : r === 's' ? 'supporting' : 'none');
  const stageNo = k => fill(U('stage'), { n: k + 1, t: LC.stages.length });
  const n2 = i => String(i + 1).padStart(2, '0');
  const ucCount = n => (n === 1 ? U('ucCountOne') : fill(U('ucCount'), { n }));
  const firstSentence = t => { const m = String(t).match(/^.+?[.!?؟](?=\s|$)/); return m ? m[0] : String(t); };

  /* ------------------------------------------------------------------ the stage's use cases */
  /* resolved against the domain content: domain identity, use case, its index (Use case 01 ...) */
  function practised(s) {
    return (s.useCases || []).map(x => {
      const m = meta(x.domain), c = CT(x.domain), i = c ? c.useCases.findIndex(u => u.id === x.uc) : -1;
      return m && i >= 0 ? { ...x, m, u: c.useCases[i], i } : null;
    }).filter(Boolean);
  }
  /* grouped by domain, leading domains first in the stage's own order; primary use cases first */
  function groups(s) {
    const all = practised(s), order = [...s.domains.primary, ...s.domains.supporting];
    return order.map(id => ({ id, m: meta(id), role: roleOf(s, id),
      items: all.filter(x => x.domain === id).sort((a, b) => (a.role === b.role ? a.i - b.i : a.role === 'primary' ? -1 : 1)) }))
      .filter(g => g.m && g.items.length);
  }
  const countIn = (s, id) => practised(s).filter(x => !id || x.domain === id).length;
  function countLine(s) {
    const all = practised(s), n = all.length, d = new Set(all.map(x => x.domain)).size;
    return n === 1 ? U('countOne') : fill(U(d === 1 ? 'countOneDomain' : 'count'), { n, d });
  }

  /* ------------------------------------------------------------------ markup */
  function html() {
    const from = meta(S.from);
    return `<div class="xp lc">
      <div class="lc-head">
        <header class="xp-head"><p class="xp-kicker">${esc(U('kicker'))}<b aria-hidden="true"></b></p><h2>${esc(U('title'))}</h2><p>${esc(U('text'))}</p></header>
        <div class="lc-head-side">${from ? `<button class="dx-back" data-action="open-domain" data-domain="${from.id}" style="--acc:${from.accent}">${ic('arrow')}<span>${esc(fill(U('backTo'), { d: L(from.title) }))}</span></button>` : ''}${kindTag('draft')}</div>
      </div>
      <section class="lc-journey" aria-label="${esc(U('title'))}">
        <div class="lc-track-scroll"><ol class="lc-track" style="${dacc()}">${LC.stages.map(stepHTML).join('')}</ol></div>
        <div class="lc-ctrl">
          <small class="lc-stepno">${esc(stageNo(S.k))}</small>
          <span class="lc-gate-key"><i aria-hidden="true"></i>${esc(U('gateShort'))}</span>
          <div class="lc-btns">
            <button class="icon-btn" data-lc-go="prev" aria-label="${esc(U('prev'))}" title="${esc(U('prev'))}">${icon('prev')}</button>
            <button class="btn btn-ghost btn-sm lc-play" data-lc-go="play" aria-pressed="${!!timer}">${playLabel()}</button>
            <button class="icon-btn" data-lc-go="next" aria-label="${esc(U('next'))}" title="${esc(U('next'))}">${icon('next')}</button>
          </div>
        </div>
        <p class="sr-only" id="lcLive" aria-live="polite"></p>
      </section>
      <section class="lc-detail" id="lcDetail">${detailHTML()}</section>
      <section class="lc-pr" id="lcPr" aria-labelledby="lcPrTitle">${practisedHTML()}</section>
      <section class="lc-mx" aria-labelledby="lcMxTitle">
        <header class="lc-mx-head"><div><h3 id="lcMxTitle">${icon('grid')} ${esc(U('matrixTitle'))}</h3><p>${esc(U('matrixText'))}</p></div>
          <p class="lc-mx-key"><span><i class="lc-cell c-p"></i>${esc(U('primary'))}</span><span><i class="lc-cell c-s"></i>${esc(U('supporting'))}</span><span><b class="lc-key-n">3</b>${esc(U('keyCount'))}</span></p></header>
        <div class="lc-mx-scroll">${matrixHTML()}</div>
      </section>
      <p class="note">${ic('info')}<span>${esc(U('draftNote'))}</span></p>
    </div>`;
  }
  const playLabel = () => `${icon(timer ? 'pause' : 'play')}<span>${esc(U(timer ? 'pause' : 'play'))}</span>`;
  const dacc = () => { const m = meta(S.dom); return m ? `--dacc:${m.accent}` : ''; };

  /* --- the track: each stage with its use case count, or the followed domain's part in it */
  const stepCls = (s, i) => 'lc-step' + (i === S.k ? ' on' : '') + (i < S.k ? ' done' : '') + (S.dom && roleOf(s, S.dom) === 'n' ? ' out' : '');
  function cntText(s) {
    if (!S.dom) return { cls: '', text: ucCount(countIn(s)) };
    const r = roleOf(s, S.dom);
    return r === 'n' ? { cls: ' f-n', text: '' } : { cls: ' f-' + r, text: ucCount(countIn(s, S.dom)) };
  }
  const nodeLabel = (s, i) => { const c = cntText(s); return `${stageNo(i)}: ${L(s.title)}${c.text ? ', ' + c.text : ''}`; };
  const cntHTML = s => { const c = cntText(s); return `<span class="lc-cnt${c.cls}" aria-hidden="true"><i></i><span>${esc(c.text)}</span></span>`; };
  function stepHTML(s, i) {
    return `<li class="${stepCls(s, i)}" style="--acc:${accentOf(s)};--i:${i}">
      <button class="lc-node" data-lc-stage="${i}" aria-current="${i === S.k ? 'step' : 'false'}" aria-label="${esc(nodeLabel(s, i))}">
        <span class="lc-num">${s.num}</span><span class="lc-ic">${icon(s.icon)}</span><span class="lc-name">${esc(L(s.title))}</span>${cntHTML(s)}
      </button>
      <span class="lc-gate" title="${esc(U('gateShort'))}" aria-hidden="true"><i></i></span>
    </li>`;
  }

  /* --- the selected stage: purpose, AI support, the human decision and the gate */
  function detailHTML() {
    const s = LC.stages[S.k];
    return `<article class="lc-d" style="--acc:${accentOf(s)}">
      <div class="lc-d-lead">
        <header class="lc-d-head"><span class="lc-d-ic">${icon(s.icon)}</span><div><small>${esc(stageNo(S.k))}</small><h3>${esc(L(s.title))}</h3></div></header>
        <p class="lc-d-purpose"><b>${esc(U('purpose'))}</b>${esc(L(s.purpose))}</p>
      </div>
      <div class="lc-d-cols">
        <div class="lc-col c-ai"><h4>${icon('aispark')}${esc(U('ai'))}</h4><p>${esc(L(s.ai))}</p></div>
        <div class="lc-col c-human"><h4>${icon('badge')}${esc(U('human'))}</h4><p>${esc(L(s.human))}</p></div>
        <div class="lc-col c-gate"><h4><i class="lc-diamond" aria-hidden="true"></i>${esc(U('gate'))}</h4><p>${esc(L(s.gate))}</p>
          ${s.decider ? `<p class="lc-decider"><small>${esc(U('decidedBy'))}</small><b>${esc(L(s.decider))}</b></p>` : ''}</div>
      </div>
    </article>`;
  }

  /* --- practised in this stage: one band per domain, one card per use case */
  function practisedHTML() {
    const s = LC.stages[S.k], dm = meta(S.dom);
    return `<header class="lc-pr-head">
        <div><h3 id="lcPrTitle" tabindex="-1">${icon('layers')}${esc(U('practised'))}</h3><p class="lc-pr-count">${esc(countLine(s))}</p></div>
        ${dm ? `<p class="lc-follow" style="--acc:${dm.accent}"><span><b>${dm.num}</b>${esc(fill(U('following'), { d: L(dm.title) }))}</span><button class="lc-follow-x" data-lc-clear>${ic('close')}<span>${esc(U('stopFollow'))}</span></button></p>` : ''}
      </header>
      ${dm && roleOf(s, dm.id) === 'n' ? `<p class="lc-pr-none" style="--acc:${dm.accent}">${ic('info')}<span>${esc(fill(U('notHere'), { d: L(dm.title) }))}</span></p>` : ''}
      <div class="lc-bands">${groups(s).map(bandHTML).join('')}</div>`;
  }
  function bandHTML(g) {
    const n = g.items.length, role = roleName(g.role);
    return `<section class="lc-band n${Math.min(n, 4)}${g.id === S.dom ? ' hl' : ''}" id="lcb-${g.id}" tabindex="-1" style="--acc:${g.m.accent}" aria-label="${esc(`${L(g.m.title)}: ${role}, ${ucCount(n)}`)}">
      <header class="lc-band-head"><span class="lc-role r-${g.role}"><i aria-hidden="true"></i>${esc(role)}</span><small>${esc(ucCount(n))}</small></header>
      <ul class="lc-ucs">${g.items.map(x => `<li>${cardHTML(x)}</li>`).join('')}</ul>
    </section>`;
  }
  function cardHTML(x) {
    const m = x.m, title = L(m.focus[x.i]), key = `${m.id}:${x.uc}`, hid = `lcuc-${m.id}-${x.uc}`;
    const last = S.last && S.last.domain === m.id && S.last.uc === x.uc;
    return `<article class="lc-uc r-${x.role}${last ? ' last' : ''}" data-lc-card="${key}" aria-labelledby="${hid}">
      <p class="lc-uc-dom"><span class="lc-uc-dic">${icon(m.icon)}</span><b>${m.num}</b><span>${esc(L(m.title))}</span></p>
      <p class="lc-uc-top"><span class="lc-uc-n">${esc(fill(U('useCase'), { n: n2(x.i) }))}</span><span class="lc-uc-role">${esc(U(x.role === 'primary' ? 'ucPrimary' : 'ucSupporting'))}</span></p>
      <h4 id="${hid}">${esc(title)}</h4>
      <p class="lc-uc-sum">${esc(L(x.u.summary))}</p>
      <p class="lc-uc-dec"><small><i aria-hidden="true"></i>${esc(U('decides'))}</small><span>${esc(firstSentence(L(x.u.parts.decision)))}</span></p>
      ${kindTag('simulation')}
      <div class="lc-uc-act">
        <button class="lc-uc-go" data-lc-demo="${key}" aria-label="${esc(U('openDemo') + ': ' + title)}"><span>${esc(U('openDemo'))}</span>${ic('arrow')}</button>
        <button class="lc-uc-link" data-lc-domain="${m.id}" aria-label="${esc(U('openDomain') + ': ' + L(m.title))}">${esc(U('openDomain'))}</button>
      </div>
    </article>`;
  }

  /* --- domains × stages: lead or support and the number of use cases in each cell */
  function matrixHTML() {
    return `<table class="lc-table">
      <caption class="sr-only">${esc(U('matrixTitle'))}</caption>
      <thead><tr><th scope="col"><span class="sr-only">${esc(U('domain'))}</span></th>${LC.stages.map((s, i) => `<th scope="col" class="${i === S.k ? 'on' : ''}" data-col="${i}"><button data-lc-stage="${i}" aria-pressed="${i === S.k}"><b>${s.num}</b><span>${esc(L(s.title))}</span></button></th>`).join('')}</tr></thead>
      <tbody>${D.domains.map(m => `<tr class="${m.id === S.dom ? 'hl' : ''}" style="--acc:${m.accent}">
        <th scope="row"><button data-lc-follow="${m.id}" aria-pressed="${m.id === S.dom}" title="${esc(fill(U('follow'), { d: L(m.title) }))}"><b>${m.num}</b><span>${esc(L(m.title))}</span></button></th>
        ${LC.stages.map((s, i) => cellHTML(s, i, m)).join('')}
      </tr>`).join('')}</tbody>
    </table>`;
  }
  function cellHTML(s, i, m) {
    const r = roleOf(s, m.id), n = countIn(s, m.id), on = i === S.k ? 'on' : '';
    if (r === 'n' || !n) return `<td class="${on}" data-col="${i}"><span class="sr-only">${esc(U('none'))}</span></td>`;
    const label = fill(U('cellLabel'), { d: L(m.title), s: L(s.title), r: roleName(r), c: ucCount(n) });
    return `<td class="${on}" data-col="${i}"><button class="lc-cb" data-lc-cell="${i}:${m.id}" aria-pressed="${i === S.k && m.id === S.dom}" aria-label="${esc(label)}"><i class="lc-cell c-${r}" aria-hidden="true"></i><span aria-hidden="true">${n}</span></button></td>`;
  }

  /* ------------------------------------------------------------------ painting (in place, so focus and scroll stay) */
  function paintTrack() {
    const tr = bound && bound.querySelector('.lc-track'); if (!tr) return;
    tr.setAttribute('style', dacc());
    tr.querySelectorAll('.lc-step').forEach((li, j) => {
      const s = LC.stages[j], b = li.querySelector('.lc-node');
      li.className = stepCls(s, j);
      b.setAttribute('aria-current', j === S.k ? 'step' : 'false'); b.setAttribute('aria-label', nodeLabel(s, j));
      li.querySelector('.lc-cnt').outerHTML = cntHTML(s);
    });
    const no = bound.querySelector('.lc-stepno'); if (no) no.textContent = stageNo(S.k);
  }
  function paintDetail() { const d = bound && bound.querySelector('#lcDetail'); if (d) d.innerHTML = detailHTML(); }
  function paintPractised() { const p = bound && bound.querySelector('#lcPr'); if (p) p.innerHTML = practisedHTML(); }
  function paintMatrix() {
    const sc = bound && bound.querySelector('.lc-mx-scroll'); if (!sc) return;
    const x = sc.scrollLeft; sc.innerHTML = matrixHTML(); sc.scrollLeft = x;
  }
  function announce() {
    const s = LC.stages[S.k], el = bound && bound.querySelector('#lcLive');
    if (el) el.textContent = `${stageNo(S.k)}: ${L(s.title)}. ${countLine(s)}.`;
  }
  /* on narrow screens the track scrolls sideways inside its frame: keep the selected stage in view */
  function revealNode() {
    const sc = bound && bound.querySelector('.lc-track-scroll'), on = sc && sc.querySelectorAll('.lc-node')[S.k];
    if (!on || sc.scrollWidth <= sc.clientWidth + 1) return;
    const r = on.getBoundingClientRect(), v = sc.getBoundingClientRect();
    if (r.left < v.left || r.right > v.right) sc.scrollBy({ left: (r.left + r.width / 2) - (v.left + v.width / 2), behavior: reduced() ? 'auto' : 'smooth' });
  }
  /* bring an element into the view's scroll area: only if it is not already visible, or centred */
  function bring(el, center) {
    const sc = el && el.closest('.view-scroll'); if (!sc) return;
    const r = el.getBoundingClientRect(), v = sc.getBoundingClientRect();
    if (!center && r.top >= v.top && r.bottom <= v.bottom) return;
    const off = center && r.height < v.height ? (v.height - r.height) / 2 : 16;
    sc.scrollTo({ top: sc.scrollTop + r.top - v.top - off, behavior: reduced() || center ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------ behaviour */
  const publish = () => { if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish(); }; // context layer (context.js)
  function setStage(i) {
    const k = Math.max(0, Math.min(LC.stages.length - 1, i)), moved = k !== S.k;
    S.k = k; publish();
    if (!bound) return;
    paintTrack(); if (moved) paintDetail(); paintPractised(); paintMatrix();
    if (moved) announce();
    revealNode();
  }
  function setDom(id) {
    S.dom = meta(id) ? id : null; publish();
    if (!bound) return;
    paintTrack(); paintPractised(); paintMatrix();
  }
  const active = () => bound && bound.isConnected && !document.hidden && (typeof state === 'undefined' || state.view === 'lifecycle');
  function setPlaying(on) {
    clearInterval(timer); timer = 0;
    if (on) timer = setInterval(() => {
      if (!active()) return setPlaying(false);
      setStage(S.k + 1);
      if (S.k >= LC.stages.length - 1) setPlaying(false); // plays once through, then pauses at the end
    }, reduced() ? 7000 : 5200);
    const b = bound && bound.querySelector('.lc-play');
    if (b) { b.setAttribute('aria-pressed', !!timer); b.innerHTML = playLabel(); }
  }
  /* open a use case's demonstration, or the domain page, with the way back to this stage */
  function openDomain(domain, ucId) {
    const s = LC.stages[S.k], DOM = window.FAIN_DOMAIN;
    S.last = { domain, uc: ucId || null, stage: s.id };
    if (DOM && DOM.goto({ id: domain, focus: ucId || null, from: { view: 'lifecycle', stage: s.id } })) navigate('domains');
  }
  /* a selector for a control that is repainted, so focus can be put back on its successor */
  function selectorOf(t) {
    const a = [...t.attributes].find(x => x.name.startsWith('data-lc-')); if (!a) return null;
    const scope = t.closest('.lc-table') ? '.lc-table ' : t.closest('#lcPr') ? '#lcPr ' : '.lc-journey ';
    return `${scope}[${a.name}="${a.value}"]`;
  }
  function onClick(e) {
    const t = e.target.closest('[data-lc-stage],[data-lc-go],[data-lc-cell],[data-lc-follow],[data-lc-clear],[data-lc-demo],[data-lc-domain]');
    if (!t || !bound.contains(t)) return;
    const d = t.dataset, sel = selectorOf(t);
    const refocus = s => { const a = document.activeElement; if (!a || a === document.body || !bound.contains(a)) { const el = s && bound.querySelector(s); if (el) el.focus({ preventScroll: true }); } };
    if ('lcGo' in d) {
      if (d.lcGo === 'play') { if (!timer && S.k >= LC.stages.length - 1) setStage(0); return setPlaying(!timer); }
      setPlaying(false); return setStage(S.k + (d.lcGo === 'next' ? 1 : -1));
    }
    setPlaying(false);
    if ('lcStage' in d) { setStage(+d.lcStage); return refocus(sel); }
    if ('lcCell' in d) {
      const [i, id] = d.lcCell.split(':');
      S.dom = meta(id) ? id : null; setStage(+i); // repaints the track, the use cases and the matrix
      const band = bound.querySelector('#lcb-' + id); if (band) { bring(band); band.focus({ preventScroll: true }); }
      return;
    }
    if ('lcFollow' in d) {
      const id = d.lcFollow, on = S.dom !== id;
      setDom(on ? id : null);
      const s = LC.stages[S.k];
      if (on && roleOf(s, id) === 'n') setStage(LC.stages.findIndex(x => roleOf(x, id) !== 'n')); // start where the domain first takes part
      return refocus(sel);
    }
    if ('lcClear' in d) { const id = S.dom; setDom(null); return refocus(t.closest('#lcPr') ? '#lcPrTitle' : `.lc-table [data-lc-follow="${id}"]`); }
    if ('lcDemo' in d) { const [id, uc] = d.lcDemo.split(':'); return openDomain(id, uc); }
    if ('lcDomain' in d) openDomain(d.lcDomain);
  }
  /* arrow keys move along the track (mirrored in Arabic) */
  function onKey(e) {
    if (!e.target.closest('.lc-track') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); setPlaying(false);
    const fwd = (e.key === 'ArrowRight') !== rtl();
    setStage(e.key === 'Home' ? 0 : e.key === 'End' ? LC.stages.length - 1 : S.k + (fwd ? 1 : -1));
    const b = bound.querySelectorAll('.lc-node')[S.k]; if (b) b.focus();
  }
  function render(root) {
    if (bound !== root) { root.addEventListener('click', onClick); root.addEventListener('keydown', onKey); bound = root; }
    setPlaying(false);
    root.innerHTML = html();
    requestAnimationFrame(() => {
      const tr0 = root.querySelector('.lc-track'); if (tr0) tr0.classList.add('in');
      revealNode();
      if (!S.reveal || !S.last) return;
      S.reveal = false; // back from the domain page: the card (or band) it was opened from
      const el = root.querySelector(S.last.uc ? `[data-lc-card="${S.last.domain}:${S.last.uc}"]` : '#lcb-' + S.last.domain);
      if (el) { bring(el, true); const b = el.querySelector('.lc-uc-go') || el; b.focus({ preventScroll: true }); }
    });
  }

  window.FAIN_LIFE = {
    render,
    /* open a stage directly; from a domain page, remember it, follow it and offer the way back */
    goto(stageId, fromDomain) {
      const i = LC.stages.findIndex(s => s.id === stageId); if (i < 0) return false;
      setPlaying(false);
      const from = meta(fromDomain) ? fromDomain : null, back = !!(from && S.last && S.last.domain === from && S.last.stage === stageId);
      S = { ...S, k: i, from, dom: from, last: from ? S.last : null, reveal: back };
      return true;
    },
    reset() { setPlaying(false); S = fresh(); },
    current: () => ({ stage: LC.stages[S.k].id, from: S.from, domain: S.dom })
  };
})();
