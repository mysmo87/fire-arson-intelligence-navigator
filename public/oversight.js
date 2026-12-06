'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: RESPONSIBLE AI & OVERSIGHT VIEW

   The rules every domain, use case and scenario follows, on one page:
     - the synthetic-data notice
     - six principles
     - who does what: what AI may do, and what always remains with the investigator
     - the decision-gate pattern, run by the shared workflow engine (flow.js); it starts
       playing the first time it comes into view
     - the content labels, so a visitor always knows what they are looking at

   Content: data/oversight.js (principles, split, workflow, label meanings),
   data/domains.js (the labels and the player strings).
   Uses app.js helpers at run time only: esc, ic, I18N, REDUCED, state.
   ===================================================================== */
(function () {
  const OV = window.FAIN_OVERSIGHT, D = window.FAIN_DOMAINS;
  let bound = null, flow = null, seen = null;

  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const U = k => L(OV.ui[k]);
  const icon = (name, cls = '') => window.FAIN_FLOW.icon(name, cls);
  const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
  const kindTag = k => `<span class="kind k-${k}">${esc(L(D.kinds[k]))}</span>`;
  const n2 = i => String(i + 1).padStart(2, '0');

  /* ------------------------------------------------------------------ markup */
  function html() {
    const A = OV.flow;
    return `<div class="xp gv">
      <header class="xp-head"><p class="xp-kicker">${esc(U('kicker'))}<b aria-hidden="true"></b></p><h2>${esc(U('title'))}</h2><p>${esc(U('text'))}</p></header>
      <p class="gv-banner">${ic('shield')}<span>${esc(U('synthetic'))}</span>${kindTag('synthetic')}</p>

      <section class="gv-sec" aria-labelledby="gvPr">
        <h3 class="gv-h" id="gvPr">${esc(U('principles'))}</h3>
        <div class="gv-pr">${OV.principles.map((p, i) => `
          <article class="gv-card${i === 0 ? ' lead' : ''}" style="--i:${i}">
            <div class="gv-card-top"><span class="gv-card-ic">${icon(p.icon)}</span><span class="gv-card-n">${n2(i)}</span></div>
            <h4>${esc(L(p.title))}</h4><p>${esc(L(p.text))}</p>
          </article>`).join('')}</div>
      </section>

      <section class="gv-sec" aria-labelledby="gvSplit">
        <h3 class="gv-h" id="gvSplit">${esc(U('splitTitle'))}</h3>
        <div class="gv-split">
          <div class="gv-side s-ai"><h4>${icon('aispark')}${esc(U('aiMay'))}</h4>
            <ul>${OV.split.ai.map((x, i) => `<li style="--i:${i}">${esc(L(x))}</li>`).join('')}</ul>${kindTag('indication')}</div>
          <div class="gv-mid" aria-hidden="true"><span></span><i></i><span></span></div>
          <div class="gv-side s-human"><h4>${icon('badge')}${esc(U('humanAlways'))}</h4>
            <ul>${OV.split.human.map((x, i) => `<li style="--i:${i}">${esc(L(x))}</li>`).join('')}</ul>${kindTag('decision')}</div>
        </div>
      </section>

      <section class="gv-sec gv-flow" id="gvFlow" aria-labelledby="gvFlowT">
        <div class="fl-head"><div><h3 id="gvFlowT">${icon('hub')} ${esc(L(A.title))}</h3><p><b>${esc(U('scenario'))}:</b> ${esc(L(A.scenario))}</p></div>${kindTag(A.kind)}</div>
        ${window.FAIN_FLOW.html(A, { ...flowOpts(), step: 0 })}
        <div class="fl-limits"><h4>${ic('alert')} ${esc(U('limitations'))}</h4><p>${esc(L(A.limitations))}</p></div>
      </section>

      <section class="gv-sec" aria-labelledby="gvLabels">
        <h3 class="gv-h" id="gvLabels">${esc(U('labelsTitle'))}</h3>
        <p class="gv-sub">${esc(U('labelsText'))}</p>
        <div class="gv-labels">${Object.keys(D.kinds).filter(k => k !== 'draft' && k !== 'template').map((k, i) => `<div class="gv-label" style="--i:${i}">${kindTag(k)}<p>${esc(L(OV.kindNotes[k]))}</p></div>`).join('')}</div>
      </section>
    </div>`;
  }

  /* --- the workflow: player strings from the domain catalogue, component cards from the oversight data */
  const flowText = () => { const T = k => L(D.ui[k]); return { step: T('step'), play: T('play'), pause: T('pause'), prev: T('prev'), next: T('next'), restart: T('restart'), noFlow: T('noFlow') }; };
  const flowOpts = () => ({ L, t: flowText(), detailHTML: nodeHTML, isActive: () => typeof state === 'undefined' || state.view === 'oversight' });
  function legendHTML() {
    return `<div class="fl-legend"><small>${esc(U('flowLegend'))}</small>${Object.keys(OV.layers).map(k => `<span class="lg k-${k}"><i></i>${esc(L(OV.layers[k]))}</span>`).join('')}</div>`;
  }
  function nodeHTML(id) {
    const n = OV.flow.nodes.find(x => x.id === id);
    if (!n) return `<p class="fl-pick">${esc(U('selectNode'))}</p>${legendHTML()}`;
    return `<div class="fl-ncard k-${n.kind}"><span class="fl-ncard-ic">${icon(n.icon)}</span><small>${esc(L(OV.layers[n.kind]))}</small><h4>${esc(L(n.name))}</h4>
      <h5>${esc(U('role'))}</h5><p>${esc(L(n.role))}</p>${n.kind === 'ai' ? kindTag('indication') : n.kind === 'human' ? kindTag('decision') : ''}</div>`;
  }

  /* ------------------------------------------------------------------ behaviour */
  function stop() { if (flow) { flow.destroy(); flow = null; } if (seen) { seen.disconnect(); seen = null; } }
  function render(root) {
    bound = root; stop();
    root.innerHTML = html();
    requestAnimationFrame(() => root.querySelectorAll('.gv-pr, .gv-split, .gv-labels').forEach(n => n.classList.add('in')));
    const sec = root.querySelector('#gvFlow');
    flow = window.FAIN_FLOW.mount(sec, OV.flow, flowOpts());
    /* start the pattern once, the first time most of it is on screen (not with reduced motion) */
    if (flow && !reduced() && window.IntersectionObserver) {
      seen = new IntersectionObserver(es => {
        if (!es.some(e => e.isIntersecting)) return;
        seen.disconnect(); seen = null;
        const play = sec.querySelector('.ix-play'); if (play && play.getAttribute('aria-pressed') !== 'true') play.click();
      }, { threshold: 0.45 });
      seen.observe(sec.querySelector('.ix-ad'));
    }
  }

  window.FAIN_GOVERN = { render, reset: stop };
})();
