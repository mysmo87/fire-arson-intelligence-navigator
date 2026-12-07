'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INDUSTRY OUTLOOK (view)

   Where the industry is heading, assessed application by application (data/outlook.js). Each theme
   holds two to five applications, each graded on its own evidence: established (now), emerging
   (next), experimental (beyond) or insufficient evidence. A theme therefore appears in every column
   where it has an application, so established capabilities and experimental applications of the
   same technology are never merged into one grade. Each theme states what the cited sources show,
   what they do not yet show, the opportunities and challenges, and what would change the
   assessment; every source is in the evidence register (data/evidence.js). No adoption statistics,
   maturity scores or market projections. Uses app.js helpers at run time only: esc, ic, tr, I18N,
   openModal.
   ===================================================================== */
(function () {
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const O = () => window.FAIN_OUTLOOK || { themes: [], lenses: [], grades: {} };
  const E = id => (window.FAIN_EVIDENCE ? window.FAIN_EVIDENCE.byId(id) : null);
  const TECH = () => (window.FAIN_TECH || { items: [] }).items;
  const icon = (name, cls = '') => window.FAIN_FLOW.icon(name, cls);
  const COLS = [['established', 'Now'], ['emerging', 'Next'], ['experimental', 'Beyond']];
  const ORDER = ['established', 'emerging', 'experimental', 'insufficient'];
  let S = { lens: 'all' }, bound = null;

  const gradeTitle = g => L(((O().grades || {})[g] || {}).title) || g;
  const horizon = (g, h) => L(((O().grades || {})[g] || {}).horizon) || tr(h);
  const gradeTag = g => `<span class="gr g-${g}">${esc(gradeTitle(g))}</span>`;
  const techTitle = id => L((TECH().find(t => t.id === id) || {}).title) || id;
  const dl = d => (window.FAIN_PULSEVIEW ? window.FAIN_PULSEVIEW.dateLabel(d) : d);
  const apps = t => t.applications || [];
  const at = (t, g) => apps(t).filter(a => a.grade === g);
  const visible = () => O().themes.filter(t => S.lens === 'all' || (t.lenses || []).includes(S.lens));
  /* the home page's Outlook pointer: an emerging application, generative AI first */
  const featured = () => { const th = O().themes; return th.find(t => at(t, 'emerging').length && (t.technologies || []).includes('genai')) || th.find(t => at(t, 'emerging').length) || th[0] || null; };
  const featuredApp = t => (t ? at(t, 'emerging')[0] || apps(t)[0] || null : null);
  const srcLinks = ids => ids.map(E).filter(Boolean).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}"><span>${esc(s.org)}</span><small>${esc(dl(s.date))}</small>${ic('ext')}</a>`).join('');

  function cardHTML(t, g) {
    return `<article class="ol-card g-${g}">
      <h3>${esc(L(t.title))}</h3>
      <ul class="ol-apps">${at(t, g).map(a => `<li><b>${esc(L(a.title))}</b><span>${esc(L(a.note))}</span></li>`).join('')}</ul>
      <button class="ol-more" data-ol-theme="${t.id}">${esc(tr('Evidence, limits and outlook'))}${ic('arrow')}</button>
    </article>`;
  }
  function detailHTML(t) {
    const list = xs => `<ul>${xs.map(x => `<li>${ic('check')}<span>${esc(L(x))}</span></li>`).join('')}</ul>`;
    const sorted = apps(t).slice().sort((a, b) => ORDER.indexOf(a.grade) - ORDER.indexOf(b.grade));
    return `<div class="ol-detail">
      <p class="ol-d-st">${esc(L(t.statement))}</p>
      <h4>${esc(tr('Applications and where their evidence stands'))}</h4>
      <ul class="ol-d-apps">${sorted.map(a => `<li class="g-${a.grade}"><div class="ol-d-app-h">${gradeTag(a.grade)}<b>${esc(L(a.title))}</b></div><p>${esc(L(a.note))}</p>${a.sources.length ? `<p class="ol-d-app-src">${srcLinks(a.sources)}</p>` : `<p class="ol-d-app-src"><small>${esc(tr('No published evidence verified yet'))}</small></p>`}</li>`).join('')}</ul>
      <div class="ol-d-lim"><h4>${ic('alert')} ${esc(tr('What the evidence does not yet show'))}</h4><p>${esc(L(t.limits))}</p></div>
      <div class="ol-d-two"><div><h4>${esc(tr('Opportunities'))}</h4>${list(t.opportunities)}</div><div><h4>${esc(tr('Challenges'))}</h4>${list(t.challenges)}</div></div>
      <div class="ol-d-watch"><h4>${ic('horizon')} ${esc(tr('What would change this assessment'))}</h4><p>${esc(L(t.watch))}</p></div>
      ${(t.technologies || []).length ? `<div class="ol-techs">${t.technologies.map(id => `<button class="cx-tech" data-action="open-tech" data-tech="${id}"><span>${esc(techTitle(id))}</span></button>`).join('')}</div>` : ''}
      <h4>${esc(tr('Sources'))}</h4><ul class="ol-d-src">${t.sources.map(E).filter(Boolean).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><span lang="en" dir="ltr">${esc(s.title)}</span>${ic('ext')}</a><small>${esc(s.org)} · ${esc(dl(s.date))}${s.via ? ' · ' + esc(tr('Reported by {via}', { via: s.via })) : ''} · ${esc(tr('Verified {date}', { date: dl(s.verified) }))}</small></li>`).join('')}</ul>
    </div>`;
  }
  function crossHTML() {
    const rows = TECH().map(tc => ({ tc, cells: COLS.map(([g]) => O().themes.filter(t => at(t, g).length && (t.technologies || []).includes(tc.id))) })).filter(r => r.cells.some(c => c.length));
    return `<section class="ol-x"><h3>${esc(tr('Where the evidence stands, by technology'))}</h3><p class="tv-note">${ic('info')}<span>${esc(tr('Each cell names the Outlook themes with an application involving the technology at that horizon. Themes, not counts: the portal publishes no adoption statistics or maturity scores.'))}</span></p>
      <div class="ol-x-scroll"><table class="ol-x-t"><thead><tr><th scope="col">${esc(tr('Technology'))}</th>${COLS.map(([g, h]) => `<th scope="col">${gradeTag(g)}<small>${esc(horizon(g, h))}</small></th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr><th scope="row"><button class="ol-x-tech" data-action="open-tech" data-tech="${r.tc.id}">${icon(r.tc.icon)}<span>${esc(L(r.tc.title))}</span></button></th>${r.cells.map(c => `<td>${c.map(t => `<button class="ol-x-th" data-ol-theme="${t.id}">${esc(L(t.title))}</button>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function insufficientHTML(th) {
    const rows = th.flatMap(t => at(t, 'insufficient').map(a => ({ t, a })));
    if (!rows.length) return '';
    return `<section class="ol-ins"><h3>${gradeTag('insufficient')}<span>${esc(tr('Where the evidence is still insufficient'))}</span></h3><p>${esc(L((O().grades.insufficient || {}).text))}</p>
      <div class="ol-ins-l">${rows.map(({ t, a }) => `<button class="ol-ins-i" data-ol-theme="${t.id}" title="${esc(L(a.note))}"><b>${esc(L(a.title))}</b><small>${esc(L(t.title))}</small></button>`).join('')}</div></section>`;
  }
  function html() {
    const o = O();
    if (!o.themes.length) return `<div class="xp"><p class="note">${ic('info')}<span>${esc(tr('The Outlook is being prepared.'))}</span></p></div>`;
    const th = visible();
    return `<div class="xp ol">
      <header class="ol-head"><div class="xp-head"><p class="xp-kicker">${esc(tr('Envision the future'))}<b aria-hidden="true"></b></p><h2>${esc(tr('Industry Outlook'))}</h2>
        <p>${esc(tr('Where fire investigation, firefighting, forensic science and emergency response are heading, assessed application by application: what is established now, what is emerging next and what is still experimental.'))}</p></div>
        <p class="ol-rev">${ic('clock')}<span>${esc(tr('Reviewed {date}', { date: dl(o.reviewed) }))}</span></p></header>
      <div class="ol-legend">${COLS.map(([g, h]) => `<div class="ol-lg g-${g}">${gradeTag(g)}<b>${esc(horizon(g, h))}</b><span>${esc(L((o.grades[g] || {}).text))}</span></div>`).join('')}</div>
      <div class="ol-lenses" role="group" aria-label="${esc(tr('Themes'))}"><button class="ol-ln${S.lens === 'all' ? ' on' : ''}" data-ol-lens="all" aria-pressed="${S.lens === 'all'}">${esc(tr('All themes'))}</button>${o.lenses.map(l => `<button class="ol-ln${S.lens === l.id ? ' on' : ''}" data-ol-lens="${l.id}" aria-pressed="${S.lens === l.id}">${esc(L(l.title))}</button>`).join('')}</div>
      <div class="ol-cols">${COLS.map(([g, h]) => `<section class="ol-col g-${g}"><h3><span>${esc(horizon(g, h))}</span>${gradeTag(g)}</h3>${th.filter(t => at(t, g).length).map(t => cardHTML(t, g)).join('') || `<p class="ol-empty">${esc(tr('No application at this horizon for this lens.'))}</p>`}</section>`).join('')}</div>
      ${insufficientHTML(th)}
      ${crossHTML()}
      <p class="note">${ic('info')}<span>${esc(tr('Assessments are revised as new evidence is verified.'))}</span></p>
    </div>`;
  }
  function openTheme(id) {
    const t = O().themes.find(x => x.id === id); if (!t || typeof openModal !== 'function') return;
    openModal({ icon: 'horizon', title: L(t.title), tag: '', body: detailHTML(t) });
  }
  function render(root) {
    if (bound !== root) {
      root.addEventListener('click', e => {
        const t = e.target.closest('[data-ol-lens],[data-ol-theme]'); if (!t) return;
        if (t.dataset.olLens) { S.lens = t.dataset.olLens; root.innerHTML = html(); return; }
        openTheme(t.dataset.olTheme);
      });
      bound = root;
    }
    root.innerHTML = html();
    if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish();
  }
  window.FAIN_OUTLOOKVIEW = { render, featured, featuredApp, gradeTitle, openTheme, reset: () => { S = { lens: 'all' }; }, current: () => ({ ...S }) };
})();
