'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN TEMPLATE (selection page + domain pages)

   One data-driven template for all seven domains, adapted from the shared navigator framework's
   industry template: the selection grid, a hero, horizontal domain navigation, tabs, expandable
   cards that open across their row, and the step-by-step workflow engine (flow.js).

   Explore Use Cases: the hub browses the use cases by domain, by investigation stage (lifecycle.js)
   or by technology (data/technologies.js). Each domain page follows eight sections: operational
   challenges, current industry practice (data/industry.js), how AI and technology can help,
   data and evidence sources, interactive technology showcases (the live demonstrations in
   demos/<id>.js and the decision-support scenario), real-world applications (verified, published
   items only, from the evidence register via data/pulse.js), potential operational outcomes and
   implementation considerations (data/industry.js plus the domain's safeguards).
   A section without content shows a blueprint of what it will hold.

   Content: data/domains.js (catalogue and strings), data/lifecycle.js (stage mapping),
   data/oversight.js (principles and the decision-gate workflow), content/<id>.js.
   Uses app.js helpers at run time only: esc, ic, I18N, REDUCED, state, navigate, toast.
   ===================================================================== */
(function () {
  const D = window.FAIN_DOMAINS, LC = window.FAIN_LIFECYCLE, OV = window.FAIN_OVERSIGHT;
  const TAB_IDS = D.tabs.map(t => t.id);
  const fresh = () => ({ id: null, tab: 'challenges', open: null, sub: 'showcases', browse: 'domain', real: null });
  let S = fresh(), bound = null, flow = null, demo = null;
  let reveal = false; // a use case opened by deep link (goto with focus) is brought into view once shown
  const CT = id => (window.FAIN_DOMAIN_CONTENT || {})[id] || null;

  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const U = k => L(D.ui[k]);
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => (k in p ? p[k] : '{' + k + '}'));
  const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
  const icon = (name, cls = '') => window.FAIN_FLOW.icon(name, cls);
  const motif = name => window.FAIN_MOTIFS.draw(name);
  const meta = id => D.domains.find(m => m.id === id);
  const n2 = i => String(i + 1).padStart(2, '0');
  /* a domain may name its own decision-maker on a label (ui.kindDecision, ui.kindIndication) */
  const kindLabel = (k, id) => { const c = id && CT(id), o = c && c.ui && c.ui['kind' + k[0].toUpperCase() + k.slice(1)]; return o || D.kinds[k]; };
  const kindTag = (k, cls = '') => `<span class="kind k-${k} ${cls}">${esc(L(kindLabel(k, S.id)))}</span>`;
  /* the lifecycle stages this domain leads or supports */
  /* industry intelligence: practice and considerations, technologies, verified applications */
  const IND = id => ((window.FAIN_INDUSTRY || {}).domains || {})[id] || null;
  const TECHS = () => (window.FAIN_TECH || { items: [] }).items;
  const techOf = (dom, uc) => TECHS().filter(t => (t.useCases || []).some(x => x.domain === dom && x.uc === uc));
  const EVI = id => (window.FAIN_EVIDENCE ? window.FAIN_EVIDENCE.byId(id) : null);
  /* verified real-world applications of a domain or a use case: implementation evidence that names the
     use cases it illustrates (data/evidence.js `uses`), plus curated Pulse items linked to use cases.
     Each is an operational deployment, a pilot project or a research application (`impl`). */
  const IMPL = ['operational', 'pilot', 'research'];
  const appsOf = (dom, uc) => {
    const hit = list => (list || []).some(u => (uc ? u === dom + '/' + uc : u.split('/')[0] === dom));
    const implOf = ev => (uc && ev.implFor && ev.implFor[dom + '/' + uc]) || ev.impl || null; // a source can show a different kind for one use case
    const out = new Map();
    for (const ev of ((window.FAIN_EVIDENCE || {}).items || [])) if (ev.impl && hit(ev.uses)) out.set(ev.id, { ev, impl: implOf(ev), summary: ev.summary, uses: ev.uses });
    for (const c of ((window.FAIN_PULSE || {}).curated || [])) {
      const ev = EVI(c.evidence); if (!ev || !hit(c.uses)) continue;
      const x = out.get(ev.id);
      if (x) x.uses = [...new Set([...(x.uses || []), ...c.uses])];
      else out.set(ev.id, { ev, impl: implOf(ev), summary: ev.summary || c.summary, uses: c.uses });
    }
    return [...out.values()].sort((a, b) => (IMPL.indexOf(a.impl) + 9) % 9 - (IMPL.indexOf(b.impl) + 9) % 9 || String(b.ev.date).localeCompare(String(a.ev.date)));
  };
  /* the maturity of a use case's real-world application (data/maturity.js), assessed on its own evidence */
  const MAT = () => window.FAIN_MATURITY || { levels: {}, items: [] };
  const maturityOf = (dom, uc) => MAT().items.find(x => x.uc === dom + '/' + uc) || null;
  const levelTag = lv => `<span class="gr g-${lv}">${esc(L((MAT().levels[lv] || {}).title) || lv)}</span>`;
  const implTag = im => (im && D.impl && D.impl[im] ? `<span class="im im-${im}">${esc(L(D.impl[im].title))}</span>` : '');
  const srcList = ids => (ids || []).map(EVI).filter(Boolean).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}"><span>${esc(s.org)}</span><small>${esc(fmtDate(s.date))}</small>${ic('ext')}</a>`).join('');
  const fmtDate = d => { const [y, mo, da] = String(d).split('-'); if (!mo) return y; const dt = new Date(Date.UTC(+y, +mo - 1, +(da || 1))); return dt.toLocaleDateString(I18N.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', { ...(da ? { day: 'numeric' } : {}), month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  const techChip = t => `<button class="cx-tech" data-dx-tech="${t.id}">${icon(t.icon)}<span>${esc(L(t.title))}</span></button>`;
  const stagesOf = id => ({ primary: LC.stages.filter(s => s.domains.primary.includes(id)), supporting: LC.stages.filter(s => s.domains.supporting.includes(id)) });

  /* ------------------------------------------------------------------ selection page: seven domains and the lifecycle */
  function hubHTML() {
    return `<div class="xp dx-hub">
      <div class="dx-hub-head">
        <header class="xp-head"><p class="xp-kicker">${esc(U('kicker'))}<b aria-hidden="true"></b></p><h2>${esc(U('hubTitle'))}</h2><p>${esc(U('hubText'))}</p></header>
      </div>
      <div class="dx-browse" role="group" aria-label="${esc(U('browseBy'))}"><small>${esc(U('browseBy'))}</small>${[['domain', 'grid', 'byDomain'], ['stage', 'route', 'byStage'], ['tech', 'cpu', 'byTech']].map(([k, ico, lbl]) => `<button class="dx-br${S.browse === k ? ' on' : ''}" data-dx-browse="${k}" aria-pressed="${S.browse === k}">${icon(ico)}<span>${esc(U(lbl))}</span></button>`).join('')}</div>
      ${S.browse === 'tech' ? techBrowseHTML() : `<div class="dx-grid">${D.domains.map((m, i) => `
        <button class="dx-card" data-dx-open="${m.id}" style="--acc:${m.accent};--i:${i}">
          <span class="dx-card-art" aria-hidden="true">${motif(m.motif)}</span>
          <span class="dx-card-num" aria-hidden="true">${m.num}</span>
          <span class="dx-card-ic">${icon(m.icon)}</span>
          <span class="dx-card-body">
            <span class="dx-card-title">${esc(L(m.title))}</span>
            <span class="dx-card-text">${esc(L(m.tagline))}</span>
            <span class="dx-card-foot"><span>${esc(fill(U('focusN'), { n: m.focus.length }))}</span><span class="dx-card-go">${esc(U('explore'))} ${ic('arrow')}</span></span>
          </span>
        </button>`).join('')}
        <button class="dx-card dx-card-life" data-action="nav" data-view="lifecycle" style="--i:7">
          <span class="dx-life-track" aria-hidden="true">${LC.stages.map((s, k) => `<i style="--acc:${(D.domains.find(m => s.domains.primary.includes(m.id)) || {}).accent || 'var(--accent)'};--k:${k}"></i>`).join('')}</span>
          <span class="dx-card-ic">${icon('route')}</span>
          <span class="dx-card-body">
            <span class="dx-card-title">${esc(U('lifecycleCard'))}</span>
            <span class="dx-card-text">${esc(U('lifecycleCardText'))}</span>
            <span class="dx-card-foot"><span>${esc(fill(U('stagesN'), { n: LC.stages.length }))}</span><span class="dx-card-go">${esc(L(LC.ui.title))} ${ic('arrow')}</span></span>
          </span>
        </button>
      </div>`}
    </div>`;
  }
  /* browse by technology: the use cases whose showcase demonstrates each technology */
  function techBrowseHTML() {
    const ucLabel = (dom, uc) => { const m = meta(dom), c = CT(dom), i = c ? c.useCases.findIndex(u => u.id === uc) : -1; return m && i >= 0 ? { m, i, title: L(m.focus[i]) } : null; };
    return `<p class="dx-lead dx-tb-lead">${esc(U('byTechText'))}</p><div class="dx-tb">${TECHS().map((t, k) => {
      const ucs = (t.useCases || []).map(x => ({ x, l: ucLabel(x.domain, x.uc) })).filter(y => y.l);
      return `<article class="dx-tb-card" style="--i:${k}">
        <header><span class="dx-tb-ic">${icon(t.icon)}</span><div><h3>${esc(L(t.title))}</h3><p>${esc(L(t.short))}</p></div></header>
        <div class="dx-tb-ucs">${ucs.length ? ucs.map(({ x, l }) => `<button class="dx-tb-uc" data-dx-goto="${x.domain}|${x.uc}" style="--acc:${l.m.accent}"><b>${l.m.num}·${n2(l.i)}</b><span>${esc(l.title)}</span></button>`).join('') : `<span class="dx-tb-none">${esc(U('noShowcase'))}</span>`}</div>
        <button class="dx-tb-go" data-dx-tech="${t.id}">${esc(U('openTechPage'))}${ic('arrow')}</button>
      </article>`; }).join('')}</div>`;
  }

  /* ------------------------------------------------------------------ domain page */
  function pageHTML(m) {
    const st = stagesOf(m.id);
    const stageChip = s => `<button class="dx-stage" data-dx-stage="${s.id}"><b>${s.num}</b>${esc(L(s.title))}</button>`;
    return `<div class="xp dx-page" style="--acc:${m.accent}">
      <nav class="dx-top" aria-label="${esc(U('domains'))}">
        <button class="dx-back" data-dx-hub>${ic('arrow')}<span>${esc(U('allDomains'))}</span></button>
        ${S.from ? `<button class="dx-back lc-back" data-dx-stage="${S.from.stage}" title="${esc(L(LC.stages.find(s => s.id === S.from.stage).title))}">${ic('arrow')}<span>${esc(fill(L(LC.ui.backToStage), { n: LC.stages.find(s => s.id === S.from.stage).num }))}</span></button>` : ''}
        <div class="dx-switch">${D.domains.map(o => `<button class="dx-sw${o.id === m.id ? ' on' : ''}" data-dx-open="${o.id}" style="--acc:${o.accent}"${o.id === m.id ? ' aria-current="page"' : ''}><b>${o.num}</b><span>${esc(L(o.title))}</span></button>`).join('')}</div>
      </nav>
      <header class="dx-hero">
        <span class="dx-hero-art" aria-hidden="true">${motif(m.motif)}</span>
        <div class="dx-hero-copy">
          <p class="dx-hero-kicker"><b>${m.num}</b>${esc(U('hubTitle'))}</p>
          <h2>${esc(L(m.title))}</h2>
          <p class="dx-tagline">${esc(L(m.tagline))}</p>
          <p class="dx-intro">${esc(L(m.intro))}</p>
          <div class="dx-hero-meta">${caseChip(m)}</div>
        </div>
        <aside class="dx-focus">
          <h3>${icon(m.icon)}${esc(U('focusAreas'))}<small>${m.focus.length}</small></h3>
          <ol>${m.focus.map((f, i) => `<li style="--i:${i}"><button data-dx-focus="${i}"><span class="dx-focus-n">${n2(i)}</span><span>${esc(L(f))}</span>${ic('arrow', 'dx-focus-go')}</button></li>`).join('')}</ol>
          <div class="dx-lc">
            ${st.primary.length ? `<p><small>${esc(U('primaryIn'))}</small>${st.primary.map(stageChip).join('')}</p>` : ''}
            ${st.supporting.length ? `<p><small>${esc(U('supportsIn'))}</small>${st.supporting.map(stageChip).join('')}</p>` : ''}
          </div>
        </aside>
      </header>
      <div class="dx-tabs" role="tablist" aria-label="${esc(U('sections'))}">${D.tabs.map(t => `<button class="dx-tab${S.tab === t.id ? ' on' : ''}" role="tab" id="dxt-${t.id}" aria-controls="dxPanel" aria-selected="${S.tab === t.id}" data-dx-tab="${t.id}">${icon(t.icon)}<span>${esc(L(t.title))}</span></button>`).join('')}</div>
      <section class="dx-panel" id="dxPanel" role="tabpanel" aria-labelledby="dxt-${S.tab}">${panelHTML(m)}</section>
      <footer class="dx-foot">
        <span class="dx-foot-nav">${navBtn(m, -1)}${navBtn(m, 1)}</span>
      </footer>
    </div>`;
  }
  function navBtn(m, dir) {
    const list = D.domains, n = list.length, o = list[(list.indexOf(m) + dir + n) % n];
    return `<button class="dx-nav ${dir < 0 ? 'prev' : 'next'}" data-dx-open="${o.id}">${dir < 0 ? icon('prev') : ''}<span><small>${esc(U(dir < 0 ? 'prevDomain' : 'nextDomain'))}</small>${esc(L(o.title))}</span>${dir > 0 ? icon('next') : ''}</button>`;
  }
  const tabTitle = id => L(D.tabs.find(t => t.id === id).title);
  function panelHTML(m) {
    const c = CT(m.id);
    if (S.tab === 'capabilities') return showcasesHTML(m);
    if (S.tab === 'practice') return IND(m.id) ? practiceHTML(m) : blueprintHTML('practice');
    if (S.tab === 'help') return c ? helpHTML(m, c) : blueprintHTML('help');
    if (S.tab === 'applications') return applicationsHTML(m);
    if (c) return { challenges: challengesHTML, evidence: evidenceHTML, outcomes: outcomesHTML, oversight: oversightHTML }[S.tab](c, m);
    return blueprintHTML(S.tab) + (S.tab === 'oversight' ? principlesHTML() : '');
  }

  /* ------------------------------------------------------------------ developed content (Phase 2) */
  /* a lead line, with a content label only where the visitor needs one (synthetic, illustrative) */
  const leadRow = (lead, k) => `<div class="dx-lead-row"><p class="dx-lead">${esc(L(lead))}</p>${k ? kindTag(k) : ''}</div>`;
  const ucIndex = (m, id) => CT(m.id).useCases.findIndex(u => u.id === id);
  const ucChips = (m, uses) => uses.map(id => ucIndex(m, id)).map(i => `<button class="cx-chip" data-dx-focus="${i}" title="${esc(L(m.focus[i]))}" aria-label="${esc(fill(U('openUseCase'), { n: n2(i) }) + ': ' + L(m.focus[i]))}">${n2(i)}</button>`).join('');
  function caseChip(m, tag = true) {
    const c = CT(m.id), k = c && (window.FAIN_CASES || {})[c.case]; if (!k) return '';
    return `<span class="dx-case">${icon('folder')}<span>${esc(L(c.ui.caseLabel))}</span><b>${esc(k.ref)}</b><span>${esc(L(k.title))}</span></span>${tag ? kindTag('synthetic') : ''}`;
  }
  function challengesHTML(c) {
    return leadRow(c.challenges.lead) + `<div class="cx-ch">${c.challenges.items.map((x, i) => `
      <article class="cx-card" style="--i:${i}">
        <div class="cx-top"><span class="cx-ic">${icon(x.icon)}</span><span class="cx-n">${n2(i)}</span></div>
        <h3>${esc(L(x.title))}</h3><p>${esc(L(x.text))}</p>
        <p class="cx-stake"><small>${esc(U('atStake'))}</small>${esc(L(x.stake))}</p>
      </article>`).join('')}</div>`;
  }
  /* the source catalogue's metadata, shown with each row: personal data and evidential status */
  function srcFlags(r) {
    const s = ((window.FAIN_SOURCES || {}).items || []).find(x => x.id === r.source); if (!s) return '';
    return `<span class="cx-flags">${s.personal ? `<span class="cx-flag f-personal">${esc(U('personalData'))}</span>` : ''}${s.evidential ? `<span class="cx-flag f-evidential">${esc(U('evidential'))}</span>` : ''}</span>`;
  }
  function evidenceHTML(c, m) {
    return leadRow(c.evidence.lead, 'synthetic') + `<div class="cx-scroll"><table class="cx-ev">
      <thead><tr><th scope="col">${esc(U('colSource'))}</th><th scope="col">${esc(U('colGives'))}</th><th scope="col">${esc(U('colHandling'))}</th><th scope="col">${esc(U('colUses'))}</th></tr></thead>
      <tbody>${c.evidence.rows.map((r, i) => `<tr style="--i:${i}"><th scope="row"><span class="cx-src"><span class="cx-ic sm">${icon(r.icon)}</span><b>${esc(L(r.name))}</b></span></th><td>${esc(L(r.gives))}</td><td>${esc(L(r.handling))}${srcFlags(r)}</td><td class="cx-uses">${ucChips(m, r.uses)}</td></tr>`).join('')}</tbody>
    </table></div>`;
  }
  function outcomesHTML(c) {
    const o = c.outcomes;
    return leadRow(o.lead, 'illustrative') + `<div class="cx-out">${o.items.map((x, i) => `
      <article class="cx-card cx-out-card" style="--i:${i}">
        <span class="cx-ic">${icon(x.icon)}</span>
        <div class="cx-shift">
          <div class="cx-from"><small>${esc(U('today'))}</small><p>${esc(L(x.from))}</p></div>
          <span class="cx-arrow" aria-hidden="true">${ic('arrow')}</span>
          <div class="cx-to"><small>${esc(U('target'))}</small><p>${esc(L(x.to))}</p></div>
        </div>
        <p class="cx-measure"><small>${esc(U('measure'))}</small>${esc(L(x.measure))}</p>
      </article>`).join('')}</div>
      <div class="cx-pre"><h4>${esc(U('preconditions'))}</h4><ul>${o.preconditions.map(x => `<li>${ic('check')}<span>${esc(L(x))}</span></li>`).join('')}</ul></div>
      <p class="note">${ic('info')}<span>${esc(L(o.note))}</span></p>`;
  }
  /* --- current industry practice (data/industry.js) */
  const ucChipsKnown = (m, uses) => ucChips(m, (uses || []).filter(id => ucIndex(m, id) >= 0));
  function practiceHTML(m) {
    const P = IND(m.id).practice, R = (window.FAIN_REFERENCES || {}).items || [];
    return leadRow(P.lead) + `<div class="cx-ch cx-pr">${P.items.map((x, i) => `
      <article class="cx-card" style="--i:${i}">
        <div class="cx-top"><span class="cx-ic">${icon(x.icon)}</span><span class="cx-n">${n2(i)}</span></div>
        <h3>${esc(L(x.title))}</h3><p>${esc(L(x.text))}</p>
        ${(x.refs || []).length ? `<p class="cx-refs"><small>${esc(U('practiceRefs'))}</small>${x.refs.map(id => R.find(r => r.id === id)).filter(Boolean).map(r => `<span class="cx-ref" lang="en" dir="ltr" title="${esc(L(r.title))}">${esc(r.code)}</span>`).join('')}</p>` : ''}
        <p class="cx-uses-row"><small>${esc(U('colUses'))}</small><span>${ucChipsKnown(m, x.uses)}</span></p>
      </article>`).join('')}</div>`;
  }
  /* --- how AI and technology can help: each use case's capability, its technologies and who decides */
  function helpHTML(m, c) {
    return `<div class="dx-lead-row"><p class="dx-lead">${esc(U('helpLead'))}</p>${kindTag('illustrative')}</div><div class="cx-help">${c.useCases.map((uc, i) => `
      <article class="cx-help-row" style="--i:${i}">
        <div class="cx-help-id"><span class="cx-ic">${icon(uc.icon)}</span><span class="cx-n">${esc(U('useCase'))} ${n2(i)}</span><h3>${esc(L(m.focus[i]))}</h3></div>
        <div class="cx-help-cap"><small>${esc(U('helpCapability'))}</small><p>${esc(L(uc.parts.capability))}</p><p class="cx-help-lim">${ic('alert')}<span>${esc(L(uc.limits))}</span></p></div>
        <div class="cx-help-side"><small>${esc(U('helpDecision'))}</small><p>${esc(L(uc.parts.decision))}</p>
          ${techOf(m.id, uc.id).length ? `<small>${esc(U('technologies'))}</small><div class="cx-techs">${techOf(m.id, uc.id).map(techChip).join('')}</div>` : ''}
          <button class="btn btn-ghost btn-sm" data-dx-focus="${i}">${icon('play')} ${esc(U('tryShowcase'))}</button></div>
      </article>`).join('')}</div>`;
  }
  /* --- real-world applications: verified, published items only; otherwise said plainly */
  function appRow(x, m, withUses = true) {
    const ev = x.ev, uses = (x.uses || []).filter(u => u.split('/')[0] === m.id).map(u => u.split('/')[1]);
    return `<article class="cx-app${x.impl ? ' im-' + x.impl : ''}">
      <div class="cx-app-meta">${implTag(x.impl)}<b>${esc(ev.org)}</b>${ev.country ? `<span>${esc(I18N.tr(ev.country))}</span>` : ''}<span>${esc(fmtDate(ev.date))}</span>${ev.via ? `<span class="cx-app-via">${esc(fill(U('appsReported'), { via: ev.via }))}</span>` : ''}</div>
      <p class="cx-app-sum">${esc(L(x.summary))}</p>
      <p class="cx-app-src"><a href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer"><span lang="en" dir="ltr">${esc(ev.title)}</span>${ic('ext')}</a><small>${esc(fill(U('appsVerified'), { date: fmtDate(ev.verified) }))}</small></p>
      ${withUses && uses.length ? `<p class="cx-uses-row"><small>${esc(U('colUses'))}</small><span>${ucChipsKnown(m, uses)}</span></p>` : ''}
    </article>`;
  }
  /* the four kinds of example, never mixed up: three kinds of verified implementation, and the portal's own showcase */
  const implLegend = () => `<div class="cx-im-legend">${[...IMPL, 'showcase'].map(k => `<p>${implTag(k)}<span>${esc(L(D.impl[k].text))}</span></p>`).join('')}</div>`;
  /* maturity by use case: one assessment per use case, on the evidence for that application only */
  function maturityHTML(m) {
    const c = CT(m.id); if (!c || !MAT().items.length) return '';
    return `<h3 class="cx-sub">${esc(U('maturityTitle'))}</h3><p class="cx-sub-lead">${esc(U('maturityLead'))}</p>
      <div class="cx-mat">${c.useCases.map((uc, i) => { const x = maturityOf(m.id, uc.id); if (!x) return ''; return `<article class="cx-mat-row g-${x.level}">
        <button class="cx-chip" data-dx-focus="${i}" title="${esc(L(m.focus[i]))}">${n2(i)}</button>
        <div class="cx-mat-uc"><b>${esc(L(m.focus[i]))}</b>${levelTag(x.level)}</div>
        <div class="cx-mat-a"><p class="cx-mat-app">${esc(L(x.application))}</p><p>${esc(L(x.assessment))}</p>${x.sources.length ? `<p class="cx-mat-src">${srcList(x.sources)}</p>` : ''}</div>
      </article>`; }).join('')}</div>`;
  }
  function applicationsHTML(m) {
    if (S.real != null && CT(m.id) && CT(m.id).useCases[S.real]) return `<div class="dx-lead-row"><p class="dx-lead">${esc(U('appsLead'))}</p></div>${implLegend()}${realFocusHTML(m, S.real)}`;
    const c = CT(m.id), all = appsOf(m.id), none = c ? c.useCases.map((u, i) => i).filter(i => !appsOf(m.id, c.useCases[i].id).length) : [];
    const groups = [...IMPL, null].map(k => ({ k, xs: all.filter(x => x.impl === k) })).filter(g => g.xs.length);
    return `<div class="dx-lead-row"><p class="dx-lead">${esc(U('appsLead'))}</p></div>
      ${implLegend()}
      ${groups.map(g => `${g.k ? `<h3 class="cx-sub cx-im-h">${implTag(g.k)}<small>${esc(fill(U(g.xs.length === 1 ? 'appsOne' : 'appsN'), { n: g.xs.length }))}</small></h3>` : ''}<div class="cx-apps">${g.xs.map(x => appRow(x, m)).join('')}</div>`).join('')}
      ${none.length ? `<div class="cx-none">${ic('info')}<div><p>${esc(U('appsNoneList'))}</p><span>${none.map(i => `<button class="cx-chip" data-dx-focus="${i}" title="${esc(L(m.focus[i]))}">${n2(i)}</button>`).join('')}</span></div></div>` : ''}
      ${maturityHTML(m)}`;
  }
  /* the end of a live showcase: real-world evidence is never shown inside the showcase. A slim pointer
     says what there is and opens it in Real-world applications, where every verified example lives */
  function realLink(m, i, uc) {
    const n = appsOf(m.id, uc.id).length, mt = maturityOf(m.id, uc.id);
    const count = n ? (n === 1 ? U('realOne') : fill(U('realN'), { n })) : U('realNone');
    return `<footer class="dx-uc-real">
      <span class="dx-uc-real-ic">${icon('globe')}</span>
      <div class="dx-uc-real-t"><b>${esc(U('realTitle'))}</b><span>${esc(U('realApart'))}</span></div>
      <div class="dx-uc-real-s">${mt ? levelTag(mt.level) : ''}<span>${esc(count)}</span></div>
      <button class="btn btn-ghost btn-sm" data-dx-real="${i}">${esc(U('realSee'))}${icon('next')}</button>
    </footer>`;
  }
  /* Real-world applications opened from a showcase: that use case's maturity and verified examples first */
  function realFocusHTML(m, i) {
    const uc = CT(m.id).useCases[i], apps = appsOf(m.id, uc.id), mt = maturityOf(m.id, uc.id), techs = techOf(m.id, uc.id);
    return `<section class="cx-focus" aria-label="${esc(fill(U('realFor'), { n: n2(i) }))}">
      <header class="cx-focus-h"><div><small>${esc(fill(U('realFor'), { n: n2(i) }))}</small><h3>${esc(L(m.focus[i]))}</h3></div>
        <div class="cx-focus-act"><button class="btn btn-ghost btn-sm" data-dx-focus="${i}">${icon('prev')}${esc(U('realBack'))}</button><button class="btn btn-ghost btn-sm" data-dx-real-all>${esc(U('realAll'))}</button></div></header>
      ${techs.length ? `<div class="cx-techs">${techs.map(techChip).join('')}</div>` : ''}
      ${mt ? `<div class="dx-mat g-${mt.level}"><small>${esc(U('maturityShort'))}</small>${levelTag(mt.level)}<p><b>${esc(L(mt.application))}.</b> ${esc(L(mt.assessment))}</p></div>` : ''}
      ${apps.length ? `<div class="cx-apps">${apps.map(x => appRow(x, m, false)).join('')}</div>` : `<p class="cx-none-line">${ic('info')}<span>${esc(U('appsNone'))}</span></p>`}
    </section>`;
  }
  /* --- implementation considerations: data, skills, governance, legal and integration, then each risk's safeguard */
  function considerationsHTML(m) {
    const P = IND(m.id), A = (window.FAIN_INDUSTRY || {}).areas || {}; if (!P) return '';
    return `<div class="cx-cons">${P.considerations.items.map((x, i) => `
      <article class="cx-con" style="--i:${i}"><small>${esc(L(A[x.area]) || x.area)}</small><h3>${esc(L(x.title))}</h3><p>${esc(L(x.text))}</p>
        <p class="cx-uses-row"><span>${ucChipsKnown(m, x.uses)}</span></p></article>`).join('')}</div>
      <h3 class="cx-sub">${esc(U('safeguardsTitle'))}</h3>`;
  }
  function oversightHTML(c, m) {
    const P = IND(m.id);
    return leadRow(P ? P.considerations.lead : c.oversight.lead) + considerationsHTML(m) + `<div class="cx-ov">${c.oversight.items.map((x, i) => `
      <article class="cx-ov-row" style="--i:${i}">
        <span class="cx-ic">${icon(x.icon)}</span>
        <div class="cx-ov-risk"><small>${esc(U('risk'))}</small><b>${esc(L(x.risk))}</b></div>
        <div class="cx-ov-safe"><small>${esc(U('safeguard'))}</small><p>${esc(L(x.safeguard))}</p></div>
        <div class="cx-ov-uses"><small>${esc(U('appliesTo'))}</small><span>${ucChips(m, x.uses)}</span></div>
      </article>`).join('')}</div>` + principlesHTML();
  }

  /* --- sections still to be developed: a blueprint of what they will hold */
  const SKELETON = {
    challenges: () => `<div class="sk sk-tiles">${'<i><b></b><s></s><s></s></i>'.repeat(4)}</div>`,
    evidence: () => `<div class="sk sk-table">${'<i><b></b><s></s><u></u><u></u></i>'.repeat(5)}</div>`,
    outcomes: () => `<div class="sk sk-kpi">${'<i><b></b><s></s><em></em></i>'.repeat(3)}</div>`,
    oversight: () => `<div class="sk sk-check">${'<i><b></b><s></s></i>'.repeat(4)}</div>`
  };
  function blueprintHTML(tab) {
    const B = D.blueprints[tab];
    return `<div class="dx-bp">
      <div class="dx-bp-copy">
        <div class="dx-bp-head"><h3>${esc(U('blueprintTitle'))}</h3>${kindTag('template')}</div>
        <p class="dx-bp-lead">${esc(L(B.lead))}</p>
        <ul>${B.items.map(x => `<li>${ic('check')}<span>${esc(L(x))}</span></li>`).join('')}</ul>
        <p class="dx-bp-phase">${icon('route')}<span>${esc(U('blueprintPhase'))}</span></p>
      </div>
      <div class="dx-bp-sketch" aria-hidden="true"><small>${esc(tabTitle(tab))}</small>${(SKELETON[tab] || SKELETON.challenges)()}</div>
    </div>`;
  }
  /* --- the six principles that apply in every domain, linking to the full page */
  function principlesHTML() {
    return `<section class="dx-pr"><h3>${esc(U('principlesApply'))}</h3>
      <div class="dx-pr-grid">${OV.principles.map((p, i) => `<div class="dx-pr-item" style="--i:${i}"><span class="dx-pr-ic">${icon(p.icon)}</span><b>${esc(L(p.title))}</b></div>`).join('')}</div>
      <button class="btn btn-ghost btn-sm" data-dx-oversight>${icon('badge')} ${esc(U('openOversight'))}</button></section>`;
  }

  /* --- interactive technology showcases: the use case showcases, and the decision-support scenario */
  function showcasesHTML(m) {
    return `<div class="dx-sub" role="group">${[['showcases', 'play', 'showcasesSub'], ['scenario', 'hub', 'scenarioSub']].map(([k, ico, lbl]) => `<button class="dx-sb${S.sub === k ? ' on' : ''}" data-dx-sub="${k}" aria-pressed="${S.sub === k}">${icon(ico)}<span>${esc(U(lbl))}</span></button>`).join('')}</div>`
      + (S.sub === 'scenario' ? scenarioHTML(m) : capabilitiesHTML(m));
  }
  /* --- capabilities: each focus area is a use case card; the open card spans its row */
  const ucCols = () => (window.matchMedia('(max-width:760px)').matches ? 1 : window.matchMedia('(max-width:1200px)').matches ? 2 : 4);
  function capabilitiesHTML(m) {
    const cols = ucCols(), all = m.focus, openIx = S.open == null ? -1 : S.open, c = CT(m.id);
    const uc = i => (c ? c.useCases[i] : null);
    return `<div class="dx-lead-row"><p class="dx-lead">${esc(c ? U('capLeadLive') : L(D.blueprints.capabilities.lead))}</p>${kindTag('illustrative')}</div>
      <div class="dx-uc-grid">${all.map((f, i) => {
        const on = openIx === i, rowEnd = (i + 1) % cols === 0 || i === all.length - 1;
        const detail = rowEnd && openIx >= 0 && Math.floor(openIx / cols) === Math.floor(i / cols) ? ucOpenHTML(m, openIx) : '';
        return `<button class="dx-uc${on ? ' on' : ''}" data-dx-uc="${i}" aria-expanded="${on}"${on ? ` aria-controls="dxuc-${i}"` : ''} style="--i:${i}">
          <span class="dx-uc-top"><span class="dx-uc-ic">${icon(uc(i) ? uc(i).icon : 'aispark')}</span><span class="dx-uc-n">${esc(U('useCase'))} ${n2(i)}</span></span>
          <span class="dx-uc-title">${esc(L(f))}</span>
          ${uc(i) ? `<span class="dx-uc-sum">${esc(L(uc(i).summary))}</span><span class="dx-uc-st live">${esc(U('ucLive'))}</span>` : `<span class="dx-uc-st">${esc(U('useCaseStatus'))}</span>`}
          <span class="dx-uc-more">${ic(on ? 'close' : 'expand')}</span>
        </button>${detail}`; }).join('')}</div>`;
  }
  function ucOpenHTML(m, i) {
    const c = CT(m.id);
    if (c) return ucLiveHTML(m, i, c.useCases[i]);
    return `<article class="dx-uc open" id="dxuc-${i}" role="region" aria-label="${esc(L(m.focus[i]))}" style="--i:0">
      <header class="dx-uc-head">
        <span class="dx-uc-ic">${icon('aispark')}</span>
        <div><span class="dx-uc-n">${esc(U('useCase'))} ${n2(i)}</span>${kindTag('template')}<h3>${esc(L(m.focus[i]))}</h3><p>${esc(L(m.title))}</p></div>
        <button class="icon-btn" data-dx-uc="${i}" aria-expanded="true" aria-label="${esc(tr('Close'))}">${ic('close')}</button>
      </header>
      <h4 class="dx-uc-sub">${esc(U('ucStructure'))}</h4>
      <ol class="dx-uc-parts">${D.useCaseParts.map((p, k) => `<li class="p-${p.id}" style="--i:${k}"><span class="dx-uc-pic">${icon(p.icon)}</span><b>${esc(L(p.title))}</b><small>${esc(U('ucPart'))}</small></li>`).join('')}</ol>
      <div class="dx-uc-demo"><span class="dx-uc-demo-art" aria-hidden="true">${motif(m.motif)}</span><div><h4>${icon('thermal')}${esc(U('ucDemo'))}</h4><p>${esc(U('ucDemoText'))}</p>${kindTag('synthetic')}</div></div>
    </article>`;
  }

  /* a developed use case: its five parts, the live demonstration and its limits */
  function ucLiveHTML(m, i, uc) {
    return `<article class="dx-uc open live" id="dxuc-${i}" role="region" aria-label="${esc(L(m.focus[i]))}" style="--i:0">
      <header class="dx-uc-head">
        <span class="dx-uc-ic">${icon(uc.icon)}</span>
        <div><span class="dx-uc-n">${esc(U('useCase'))} ${n2(i)}</span><h3>${esc(L(m.focus[i]))}</h3><p>${esc(L(uc.summary))}</p></div>
        <button class="icon-btn" data-dx-uc="${i}" aria-expanded="true" aria-label="${esc(tr('Close'))}">${ic('close')}</button>
      </header>
      <ol class="dx-uc-parts filled">${D.useCaseParts.map((p, k) => `<li class="p-${p.id}" style="--i:${k}"><span class="dx-uc-pic">${icon(p.icon)}</span><b>${esc(L(p.title))}</b><p>${esc(L(uc.parts[p.id]))}</p></li>`).join('')}</ol>
      <p class="dx-sim">${kindTag('simulation')}<span>${esc(U('simText'))}</span></p>
      <div class="dx-uc-live" id="dxDemo" data-domain="${m.id}" data-demo="${uc.demo}"></div>
      <div class="fl-limits"><h4>${ic('alert')} ${esc(U('limits'))}</h4><p>${esc(L(uc.limits))}</p></div>
      ${realLink(m, i, uc)}
    </article>`;
  }
  function mountDemo() {
    if (demo) { demo.destroy(); demo = null; }
    const el = bound && bound.querySelector('#dxDemo'), D2 = window.FAIN_DEMOS && window.FAIN_DEMOS[S.id];
    if (el && D2 && D2[el.dataset.demo]) demo = D2[el.dataset.demo].mount(el);
  }

  /* --- scenario: the domain's own scenario once developed, otherwise the decision-gate template */
  const flowFor = m => { const c = m && CT(m.id); return c && c.scenario ? c.scenario : OV.flow; };
  const flowText = () => ({ step: U('step'), play: U('play'), pause: U('pause'), prev: U('prev'), next: U('next'), restart: U('restart'), noFlow: U('noFlow') });
  const flowOpts = A => ({ L, t: flowText(), detailHTML: id => nodeDetailHTML(A, id), isActive: () => typeof state !== 'undefined' && state.view === 'domains' && S.tab === 'capabilities' && S.sub === 'scenario' });
  function scenarioHTML(m) {
    const A = flowFor(m), own = A !== OV.flow;
    return `<div class="dx-lead-row"><p class="dx-lead">${esc(own ? U('scenarioLeadLive') : L(D.blueprints.scenario.lead))}</p>${kindTag(own ? 'synthetic' : 'template')}</div>
      <div class="fl-head"><div><h3>${icon('hub')} ${esc(L(A.title))}</h3><p><b>${esc(L(OV.ui.scenario))}:</b> ${esc(L(A.scenario))}</p></div>${own ? `<div class="fl-case">${caseChip(m, false)}</div>` : ''}</div>
      ${window.FAIN_FLOW.html(A, { ...flowOpts(A), step: 0 })}
      <div class="fl-limits"><h4>${ic('alert')} ${esc(L(OV.ui.limitations))}</h4><p>${esc(L(A.limitations))}</p></div>
      ${own ? '' : `<p class="note">${ic('info')}<span>${esc(U('templateNote'))}</span></p>`}`;
  }
  function legendHTML() {
    return `<div class="fl-legend"><small>${esc(L(OV.ui.flowLegend))}</small>${Object.keys(OV.layers).map(k => `<span class="lg k-${k}"><i></i>${esc(L(OV.layers[k]))}</span>`).join('')}</div>`;
  }
  function nodeDetailHTML(A, id) {
    const n = A.nodes.find(x => x.id === id);
    if (!n) return `<p class="fl-pick">${esc(L(OV.ui.selectNode))}</p>${legendHTML()}`;
    return `<div class="fl-ncard k-${n.kind}"><span class="fl-ncard-ic">${icon(n.icon)}</span><small>${esc(L(OV.layers[n.kind]))}</small><h4>${esc(L(n.name))}</h4>
      <h5>${esc(L(OV.ui.role))}</h5><p>${esc(L(n.role))}</p>${n.kind === 'ai' ? kindTag('indication') : n.kind === 'human' ? kindTag('decision') : ''}</div>`;
  }
  function mountFlow() {
    if (flow) { flow.destroy(); flow = null; }
    const p = bound && bound.querySelector('#dxPanel');
    if (p && S.id && S.tab === 'capabilities' && S.sub === 'scenario') { const A = flowFor(meta(S.id)); flow = window.FAIN_FLOW.mount(p, A, { ...flowOpts(A), autoplay: true }); }
  }

  /* ------------------------------------------------------------------ behaviour */
  function bind(root) { if (bound !== root) { root.addEventListener('click', onClick); bound = root; } }
  function render(root) {
    bind(root);
    const m = meta(S.id);
    if (demo) { demo.destroy(); demo = null; }
    root.innerHTML = m ? pageHTML(m) : hubHTML();
    requestAnimationFrame(() => root.querySelectorAll('.dx-hero, .dx-grid').forEach(n => n.classList.add('in')));
    revealTab(); mountFlow(); mountDemo(); publish();
    if (reveal) { reveal = false; requestAnimationFrame(showOpen); }
  }
  /* the deep-linked use case: its header below the sticky tabs, or its live demonstration if that would be out of sight */
  function showOpen() {
    const el = bound && S.open != null && bound.querySelector('#dxuc-' + S.open), sc = el && bound.closest('.view-scroll'); if (!sc) return;
    const tabs = bound.querySelector('.dx-tabs'), gap = (tabs ? tabs.offsetHeight : 0) + 16, live = el.querySelector('.dx-sim') || el;
    const at = n => n.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - gap;
    sc.scrollTop = at(live) - at(el) > sc.clientHeight - gap - 160 ? at(live) : at(el);
    const b = el.querySelector('.icon-btn'); if (b) b.focus({ preventScroll: true });
  }
  function rerenderPanel() {
    const m = meta(S.id), p = bound && bound.querySelector('#dxPanel'); if (!m || !p) return bound && render(bound);
    if (demo) { demo.destroy(); demo = null; }
    p.innerHTML = panelHTML(m); p.setAttribute('aria-labelledby', 'dxt-' + S.tab);
    bound.querySelectorAll('.dx-tab').forEach(b => { const on = b.dataset.dxTab === S.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    revealTab(); mountFlow(); mountDemo(); publish();
  }
  /* on narrow screens the section tabs scroll sideways: keep the current one in view (either direction) */
  function revealTab() {
    const tabs = bound && bound.querySelector('.dx-tabs'), on = tabs && tabs.querySelector('.dx-tab.on');
    if (!on || tabs.scrollWidth <= tabs.clientWidth + 1) return;
    const r = on.getBoundingClientRect(), t = tabs.getBoundingClientRect();
    if (r.left < t.left || r.right > t.right) tabs.scrollLeft += (r.left + r.width / 2) - (t.left + t.width / 2);
  }
  /* tell the context layer what is on screen (context.js); it has no visible effect */
  const publish = () => { if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish(); };
  function showPanel() {
    const tabs = bound && bound.querySelector('.dx-tabs'); if (!tabs) return;
    if (tabs.getBoundingClientRect().top > window.innerHeight * .35) tabs.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
  }
  function showPanelTop() {
    const sc = bound && bound.closest('.view-scroll'), p = bound && bound.querySelector('#dxPanel'), tabs = bound && bound.querySelector('.dx-tabs'); if (!sc || !p) return;
    sc.scrollTop += p.getBoundingClientRect().top - sc.getBoundingClientRect().top - (tabs ? tabs.offsetHeight : 0) - 16;
  }
  function scrollTop() { const sc = bound && bound.closest('.view-scroll'); if (sc) sc.scrollTop = 0; }
  function openUseCase(i) {
    S.open = S.open === i ? null : i; rerenderPanel();
    if (S.open != null) { const el = bound.querySelector('#dxuc-' + S.open); if (el) { el.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); el.querySelector('.icon-btn').focus({ preventScroll: true }); } }
  }

  function onClick(e) {
    const t = e.target.closest('[data-dx-open],[data-dx-hub],[data-dx-tab],[data-dx-uc],[data-dx-focus],[data-dx-real],[data-dx-real-all],[data-dx-stage],[data-dx-oversight],[data-dx-sub],[data-dx-browse],[data-dx-tech],[data-dx-goto]');
    if (!t || !bound.contains(t)) return;
    const d = t.dataset;
    if ('dxOpen' in d) { if (d.dxOpen !== S.id) S = { ...fresh(), id: d.dxOpen, tab: S.id ? S.tab : 'challenges' }; render(bound); scrollTop(); return; }
    if ('dxHub' in d) { const b = S.browse; S = { ...fresh(), browse: b }; render(bound); scrollTop(); return; }
    if ('dxTab' in d) { S.tab = d.dxTab; S.open = null; S.real = null; rerenderPanel(); showPanel(); return; }
    if ('dxReal' in d) { S.tab = 'applications'; S.open = null; S.real = +d.dxReal; rerenderPanel(); showPanelTop(); return; }
    if ('dxRealAll' in d) { S.real = null; rerenderPanel(); showPanelTop(); return; }
    if ('dxUc' in d) { openUseCase(+d.dxUc); return; }
    if ('dxFocus' in d) { S.tab = 'capabilities'; S.sub = 'showcases'; S.open = null; S.real = null; rerenderPanel(); openUseCase(+d.dxFocus); return; }
    if ('dxSub' in d) { S.sub = d.dxSub; S.open = null; rerenderPanel(); return; }
    if ('dxBrowse' in d) { if (d.dxBrowse === 'stage') { window.FAIN_LIFE.goto(window.FAIN_LIFE.current().stage); navigate('lifecycle'); return; } S.browse = d.dxBrowse; render(bound); return; }
    if ('dxTech' in d) { window.FAIN_TECHVIEW.goto(d.dxTech); navigate('technologies'); return; }
    if ('dxGoto' in d) { const [dom, uc] = d.dxGoto.split('|'); window.FAIN_DOMAIN.goto({ id: dom, focus: uc }); render(bound); scrollTop(); return; }
    if ('dxStage' in d) { window.FAIN_LIFE.goto(d.dxStage, S.id); navigate('lifecycle'); return; }
    if ('dxOversight' in d) navigate('oversight');
  }

  window.FAIN_DOMAIN = {
    render,
    /* a deep link (from the lifecycle or the hero): domain and section, checked against the catalogue.
       focus (a use case id or index) opens that use case in the capabilities tab with its live
       demonstration; from: { view: 'lifecycle', stage } offers the way back to that stage. */
    goto: ({ id, tab = 'challenges', focus = null, from = null }) => {
      if (!meta(id)) return false;
      const c = CT(id), i = Number.isInteger(focus) ? focus : focus != null && c ? c.useCases.findIndex(u => u.id === focus) : -1;
      const open = i >= 0 && i < meta(id).focus.length ? i : null;
      const back = from && from.view === 'lifecycle' && LC.stages.some(s => s.id === from.stage) ? { view: 'lifecycle', stage: from.stage } : null;
      const sub = tab === 'scenario' && open == null ? 'scenario' : 'showcases'; // the scenario now sits inside the showcases section
      if (tab === 'scenario') tab = 'capabilities';
      S = { ...fresh(), id, tab: open != null ? 'capabilities' : TAB_IDS.includes(tab) ? tab : 'challenges', open, sub, from: back };
      reveal = open != null; return true;
    },
    reset: () => { S = fresh(); if (flow) { flow.destroy(); flow = null; } if (demo) { demo.destroy(); demo = null; } },
    current: () => ({ ...S })
  };
})();
