'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DISCOVER TECHNOLOGIES (view)

   Twelve technologies (data/technologies.js). Each page: what it is, how it works (a flow that
   ends with a person deciding), why it matters, where the evidence stands (one qualitative
   assessment per specific application, graded established, emerging or experimental only where a
   verified source in data/evidence.js supports it, otherwise "insufficient evidence"), practical applications,
   implementation considerations, the showcases that demonstrate it, and the related Industry Pulse
   items and Outlook themes. No adoption statistics, maturity scores or market projections.
   Uses app.js helpers at run time only: esc, ic, tr, I18N, navigate.
   ===================================================================== */
(function () {
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const T = () => (window.FAIN_TECH || { items: [], grades: {} });
  const E = id => (window.FAIN_EVIDENCE ? window.FAIN_EVIDENCE.byId(id) : null);
  const D = () => window.FAIN_DOMAINS, CT = id => (window.FAIN_DOMAIN_CONTENT || {})[id] || null;
  const icon = (name, cls = '') => window.FAIN_FLOW.icon(name, cls);
  const AREAS = () => (window.FAIN_INDUSTRY || {}).areas || {};
  let S = { id: null }, bound = null;

  const ucRef = x => { const m = D().domains.find(d => d.id === x.domain), c = CT(x.domain), i = c ? c.useCases.findIndex(u => u.id === x.uc) : -1; return m && i >= 0 ? { m, i, title: L(m.focus[i]) } : null; };
  const gradeTag = g => `<span class="gr g-${g}">${esc(L((T().grades || {})[g]) || g)}</span>`;
  const pv = () => window.FAIN_PULSEVIEW;
  /* the portal use cases an assessed application corresponds to */
  const ucLinks = list => { const rs = (list || []).map(x => ({ x, r: ucRef(x) })).filter(y => y.r); return rs.length ? `<span class="tv-ev-ucs">${rs.map(({ x, r }) => `<button class="cx-chip" data-action="open-usecase" data-domain="${x.domain}" data-uc="${x.uc}" style="--acc:${r.m.accent}" title="${esc(r.title)}">${r.m.num}·${String(r.i + 1).padStart(2, '0')}</button>`).join('')}</span>` : ''; };

  function indexHTML(cur) {
    return `<nav class="tv-index" aria-label="${esc(tr('Technologies'))}"><h3>${esc(tr('Twelve technologies'))}</h3><ol>${T().items.map((t, k) => {
      const n = (t.useCases || []).filter(ucRef).length;
      return `<li><button class="tv-i${t.id === cur.id ? ' on' : ''}" data-tv="${t.id}"${t.id === cur.id ? ' aria-current="page"' : ''}><span class="tv-i-n">${String(k + 1).padStart(2, '0')}</span>${icon(t.icon)}<span class="tv-i-t">${esc(L(t.title))}</span><small>${n ? esc(tr(n === 1 ? '1 showcase' : '{n} showcases', { n })) : esc(tr('No showcase yet'))}</small></button></li>`; }).join('')}</ol></nav>`;
  }
  function pageHTML(t) {
    const ucs = (t.useCases || []).map(x => ({ x, r: ucRef(x) })).filter(y => y.r);
    const pulse = pv() ? pv().all().filter(x => ((x.tags || {}).technologies || []).includes(t.id)).slice(0, 4) : [];
    const themes = ((window.FAIN_OUTLOOK || {}).themes || []).filter(th => (th.technologies || []).includes(t.id));
    return `<article class="tv-page">
      <header class="tv-hero"><span class="tv-hero-ic">${icon(t.icon)}</span><div><p class="xp-kicker">${esc(tr('Discover Technologies'))}<b aria-hidden="true"></b></p><h2>${esc(L(t.title))}</h2><p class="tv-short">${esc(L(t.short))}</p></div></header>
      <section class="tv-sec tv-what"><h3>${esc(tr('What it is'))}</h3><p>${esc(L(t.what))}</p></section>
      <section class="tv-sec"><h3>${esc(tr('How it works'))}</h3><ol class="tv-how">${t.how.map((h, i) => `<li class="${i === t.how.length - 1 ? 'person' : ''}"><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(L(h))}</span></li>`).join('')}</ol></section>
      <section class="tv-sec"><h3>${esc(tr('Why it matters'))}</h3><p>${esc(L(t.relevance))}</p></section>
      <section class="tv-sec"><h3>${esc(tr('Where the evidence stands'))}</h3><p class="tv-note">${ic('info')}<span>${esc(tr('Qualitative assessments from verified, published sources. No adoption statistics, scores or projections.'))}</span></p>
        <div class="cx-legend tv-legend">${['established', 'emerging', 'experimental', 'insufficient'].map(g => `<span>${gradeTag(g)}<small>${esc(L((T().gradeNotes || {})[g]))}</small></span>`).join('')}</div>
        <div class="tv-ev">${t.evidence.map(e => `<div class="tv-ev-row"><div class="tv-ev-app"><b>${esc(L(e.application))}</b>${gradeTag(e.grade)}${ucLinks(e.useCases)}</div><p>${esc(L(e.assessment))}</p>
          <div class="tv-ev-src">${e.sources.length ? e.sources.map(E).filter(Boolean).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(s.org)}</span><small>${esc(pv() ? pv().dateLabel(s.date) : s.date)}${s.via ? ' · ' + esc(tr('Reported by {via}', { via: s.via })) : ''}</small>${ic('ext')}</a>`).join('') : `<small>${esc(tr('No published evidence verified yet'))}</small>`}</div></div>`).join('')}</div></section>
      <div class="tv-two">
        <section class="tv-sec"><h3>${esc(tr('Practical applications'))}</h3><ul class="tv-list">${t.applications.map(a => `<li>${ic('check')}<span>${esc(L(a))}</span></li>`).join('')}</ul></section>
        <section class="tv-sec"><h3>${esc(tr('Implementation considerations'))}</h3><ul class="tv-cons">${t.considerations.map(c => `<li><small>${esc(L(AREAS()[c.area]) || c.area)}</small><span>${esc(L(c.text))}</span></li>`).join('')}</ul></section>
      </div>
      <section class="tv-sec"><h3>${esc(tr('Showcases that demonstrate it'))}</h3>${ucs.length ? `<div class="tv-ucs">${ucs.map(({ x, r }) => `<button class="tv-uc" data-action="open-usecase" data-domain="${x.domain}" data-uc="${x.uc}" style="--acc:${r.m.accent}"><b>${r.m.num} · ${String(r.i + 1).padStart(2, '0')}</b><span>${esc(r.title)}</span><small>${esc(L(r.m.title))}</small>${ic('arrow')}</button>`).join('')}</div>` : `<p class="tv-note">${ic('info')}<span>${esc(tr('No showcase demonstrates this technology yet.'))}</span></p>`}</section>
      <div class="tv-two">
        <section class="tv-sec"><h3>${esc(tr('In Industry Pulse'))}</h3>${pulse.length ? `<ul class="tv-pulse">${pulse.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" lang="en" dir="auto">${esc(x.title)}</a><small>${esc(x.publisher)} · ${esc(pv().dateLabel(x.date))}</small></li>`).join('')}</ul>` : `<p class="tv-note">${ic('info')}<span>${esc(tr('No Pulse items yet.'))}</span></p>`}
          <button class="btn btn-ghost btn-sm" data-action="nav" data-view="pulse">${ic('news')} ${esc(tr('Industry Pulse'))}</button></section>
        <section class="tv-sec"><h3>${esc(tr('In Industry Outlook'))}</h3>${themes.length ? `<ul class="tv-themes">${themes.map(th => `<li><span>${esc(L(th.title))}</span><span class="tv-th-apps">${(th.applications || []).map(a => `<small title="${esc(L(a.note))}">${gradeTag(a.grade)}${esc(L(a.title))}</small>`).join('')}</span></li>`).join('')}</ul>` : `<p class="tv-note">${ic('info')}<span>${esc(tr('No Outlook theme yet.'))}</span></p>`}
          <button class="btn btn-ghost btn-sm" data-action="nav" data-view="outlook">${ic('horizon')} ${esc(tr('Industry Outlook'))}</button></section>
      </div>
    </article>`;
  }
  function html() {
    const items = T().items; if (!items.length) return `<div class="xp"><p class="note">${ic('info')}<span>${esc(tr('Technology pages are being prepared.'))}</span></p></div>`;
    const cur = items.find(t => t.id === S.id) || items[0];
    return `<div class="xp tv">${indexHTML(cur)}${pageHTML(cur)}</div>`;
  }
  function render(root) {
    if (bound !== root) {
      root.addEventListener('click', e => { const t = e.target.closest('[data-tv]'); if (!t) return; S.id = t.dataset.tv; root.innerHTML = html(); const sc = root.closest('.view-scroll') || root; sc.scrollTop = 0; if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish(); });
      bound = root;
    }
    root.innerHTML = html();
    if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish();
  }
  window.FAIN_TECHVIEW = { render, goto: id => { if (T().items.some(t => t.id === id)) S.id = id; }, reset: () => { S = { id: null }; }, current: () => ({ id: S.id || (T().items[0] || {}).id || null, picked: !!S.id }) }; // picked: chosen or linked to, not the first shown by default
})();
