'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 02, ORIGIN & CAUSE

   Four live demonstrations, one per use case, on the synthetic training case in
   data/domain-origin-cause.js. They share one floor plan of Unit 3B.
     coverage   scene documentation: capture coverage, gaps, suggested annotations (shown only
                after the investigator's own observations), and the documentation gate
     timeline   evidence correlation: one timeline and plan, a suggested clock offset, a timing
                conflict, and a time cursor that lights the detectors as it moves
     matrix     hypothesis assessment: the investigator's matrix, completeness checks, and the
                decision with its rationale (the system never selects or ranks a hypothesis)
     model      reconstruction: fire model runs per origin and ventilation scenario, compared
                with the observed detector sequence, with inputs and uncertainty shown

   Every AI output is labelled as an indication; every choice is the investigator's and is
   shown as such. Nothing is stored: decisions last for the session on screen only.

   API: FAIN_DEMOS['origin-cause'][name].mount(element) returns { destroy }.
   Uses app.js helpers at run time only: esc, I18N, REDUCED.
   ===================================================================== */
(function () {
  const C = () => window.FAIN_DOMAIN_CONTENT['origin-cause'];
  const K = () => window.FAIN_CASES[C().case];
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const U = k => L(C().ui[k]);
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => (k in p ? p[k] : '{' + k + '}'));
  const icon = (n, cls = '') => window.FAIN_FLOW.icon(n, cls);
  /* a domain may name the deciding role in its decision and indication labels (content ui.kindDecision / kindIndication) */
  const kind = k => `<span class="kind k-${k}">${esc(L(C().ui['kind' + k[0].toUpperCase() + k.slice(1)] || window.FAIN_DOMAINS.kinds[k]))}</span>`;
  const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
  const secs = t => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + (s || 0); };
  const hms = n => [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(v => String(v).padStart(2, '0')).join(':');
  const room = id => K().rooms.find(r => r.id === id);
  const det = id => K().detectors.find(d => d.id === id);

  /* ------------------------------------------------------------------ the floor plan of Unit 3B */
  function plan({ roomStyle, under = '', over = '', label = true } = {}) {
    const k = K();
    return `<svg class="pl" viewBox="0 0 600 380" role="img" aria-label="${esc(U('plan'))}">
      ${k.rooms.map(r => `<rect class="pl-room" data-room="${r.id}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"${roomStyle ? ` style="${roomStyle(r)}"` : ''}/>`).join('')}
      ${under}
      ${k.rooms.map(r => `<rect class="pl-wall" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`).join('')}
      ${k.openings.map(([x1, y1, x2, y2]) => `<line class="pl-open" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('')}
      ${k.items.map(i => `<rect class="pl-item" x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" rx="3"><title>${esc(L(i.name))}</title></rect>`).join('')}
      <circle class="pl-socket" cx="${k.socket.x}" cy="${k.socket.y}" r="3.2"><title>${esc(L(k.socket.name))}</title></circle>
      ${label ? k.rooms.map(r => `<text class="pl-rl" x="${r.x + 7}" y="${r.y + 15}">${esc(L(r.name))}</text>`).join('') : ''}
      ${over}
    </svg>`;
  }
  const detectorDot = (d, cls = '', extra = '') => `<g class="pl-det ${cls}" transform="translate(${d.x} ${d.y})"><circle r="7"/><circle class="pl-det-c" r="2.6"/><text x="10" y="4">${d.id}${extra}</text></g>`;

  /* a demonstration is a function of its state; it re-renders on each change */
  function demo(build) {
    return { mount(el) { const d = build(el); return { destroy() { if (d && d.destroy) d.destroy(); el.innerHTML = ''; } }; } };
  }
  /* swap a play button between play and pause without re-rendering (keeps a slider being dragged) */
  function playBtn(el, sel, playing, label) {
    const b = el.querySelector(sel); if (!b) return;
    b.innerHTML = icon(playing ? 'pause' : 'play'); b.setAttribute('aria-label', label); b.title = label;
  }
  const head = (ic, title, kinds) => `<header class="dm-head"><h5>${icon(ic)}<span>${esc(title)}</span></h5><span class="dm-kinds">${kinds.map(kind).join('')}</span></header>`;

  /* ================================================================== 01 DOCUMENTATION COVERAGE */
  const coverage = demo(el => {
    const cap = K().capture;
    const S = { own: false, gap: {}, ann: {}, show: { coverage: true, stations: true }, done: false };
    const covOf = id => Math.min(100, cap.coverage[id] + cap.gaps.filter(g => g.room === id && S.gap[g.id] === 'captured').reduce((a, g) => a + g.gain, 0));
    const overall = () => { let a = 0, s = 0; K().rooms.forEach(r => { const w = r.w * r.h; a += w; s += w * covOf(r.id); }); return Math.round(s / a); };
    const band = v => (v >= 90 ? 'hi' : v >= 75 ? 'mid' : 'lo');
    const allGaps = () => cap.gaps.every(g => S.gap[g.id]);

    function render() {
      const ov = overall();
      const stations = S.show.stations ? cap.stations.map(s => s.kind === '360'
        ? `<g class="cv-st s360" transform="translate(${s.x} ${s.y})"><circle r="8"/><circle r="3"/><title>${s.id} · 360°</title></g>`
        : `<g class="cv-st sph" transform="translate(${s.x} ${s.y})"><rect x="-5" y="-4" width="10" height="8" rx="1.5"/><title>${s.id}</title></g>`).join('') : '';
      const gaps = cap.gaps.map(g => `<g class="cv-gap ${S.gap[g.id] ? 'done' : ''}" data-cv-gap="${g.id}" transform="translate(${g.x} ${g.y})" tabindex="-1"><circle class="cv-gap-r" r="13"/><circle r="9"/><text y="3.5">${S.gap[g.id] === 'captured' ? '✓' : g.id}</text></g>`).join('');
      const anns = S.own ? cap.annotations.map(a => `<g class="cv-ann ${S.ann[a.id] ? 'a-' + S.ann[a.id] : ''}" transform="translate(${a.x} ${a.y})"><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)"/><text x="10" y="4">${a.id}</text></g>`).join('') : '';
      el.innerHTML = `<div class="dm dm-cov">
        <div class="dm-main">
          ${head('camera', U('covTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">
            <div class="dm-seg" role="group">${['coverage', 'stations'].map(k => `<button data-cv-layer="${k}" aria-pressed="${S.show[k]}" class="${S.show[k] ? 'on' : ''}">${esc(U(k === 'coverage' ? 'layerCoverage' : 'layerStations'))}</button>`).join('')}</div>
            <div class="cv-meter"><span>${esc(U('covOverall'))}</span><b>${ov}%</b><i><em style="width:${ov}%"></em></i></div>
          </div>
          <div class="dm-plan" dir="ltr">${plan({ roomStyle: S.show.coverage ? r => `fill:var(--cv-${band(covOf(r.id))})` : null, over: stations + gaps + anns })}</div>
          ${S.show.coverage ? `<p class="cv-legend"><span><i class="b-hi"></i>≥ 90%</span><span><i class="b-mid"></i>75 to 89%</span><span><i class="b-lo"></i>&lt; 75%</span></p>` : ''}
        </div>
        <aside class="dm-side">
          <section class="dm-box"><h6>${esc(U('gapsTitle'))} ${kind('indication')}</h6>
            <ul class="cv-list">${cap.gaps.map(g => `<li class="${S.gap[g.id] ? 'done' : ''}" id="cvg-${g.id}"><b><span class="cv-id">${g.id}</span>${esc(L(g.title))} <small>${esc(L(room(g.room).name))}</small></b><p>${esc(L(g.text))}</p>
              ${S.gap[g.id] ? `<p class="dm-dec">${icon('badge')}${esc(U(S.gap[g.id] === 'captured' ? 'captured' : 'setAside'))}</p>`
                : `<div class="dm-acts"><button class="btn btn-ghost btn-sm" data-cv-do="captured" data-id="${g.id}">${icon('camera')} ${esc(U('capture'))}</button><button class="btn btn-ghost btn-sm" data-cv-do="skip" data-id="${g.id}">${esc(U('notNeeded'))}</button></div>`}</li>`).join('')}</ul>
          </section>
          <section class="dm-box"><h6>${esc(U('suggestions'))} ${kind('indication')}</h6>
            ${S.own ? `<ul class="cv-list">${cap.annotations.map(a => `<li class="${S.ann[a.id] ? 'done' : ''}"><b><span class="cv-id a">${a.id}</span>${esc(L(a.title))}</b>
                ${S.ann[a.id] ? `<p class="dm-dec">${icon('badge')}${esc(U(S.ann[a.id] === 'yes' ? 'confirmed' : 'rejected'))}</p>`
                  : `<div class="dm-acts"><button class="btn btn-ghost btn-sm" data-cv-ann="yes" data-id="${a.id}">${esc(U('confirm'))}</button><button class="btn btn-ghost btn-sm" data-cv-ann="no" data-id="${a.id}">${esc(U('reject'))}</button></div>`}</li>`).join('')}</ul>`
              : `<div class="cv-own"><p><b>${esc(U('ownFirst'))}</b>${esc(U('ownFirstText'))}</p><button class="btn btn-ghost btn-sm" data-cv-own>${icon('doc')} ${esc(U('ownDone'))}</button></div>`}
          </section>
          <div class="dm-gate ${S.done ? 'done' : ''}">
            ${S.done ? `<p>${icon('badge')}<span>${esc(U('docGateDone'))}</span></p>`
              : `<button class="btn btn-primary" data-cv-gate ${allGaps() ? '' : 'disabled'}>${icon('badge')} ${esc(U('docGate'))}</button>${allGaps() ? '' : `<small>${esc(U('docGateWait'))}</small>`}`}
            ${kind('decision')}
          </div>
        </aside>
      </div>`;
    }
    function onClick(e) {
      const t = e.target.closest('[data-cv-layer],[data-cv-do],[data-cv-ann],[data-cv-own],[data-cv-gate],[data-cv-gap]'); if (!t) return;
      const d = t.dataset;
      if (d.cvLayer) S.show[d.cvLayer] = !S.show[d.cvLayer];
      else if (d.cvDo) S.gap[d.id] = d.cvDo;
      else if (d.cvAnn) S.ann[d.id] = d.cvAnn;
      else if ('cvOwn' in d) S.own = true;
      else if ('cvGate' in d) { if (allGaps()) S.done = true; }
      else if (d.cvGap) { const li = el.querySelector('#cvg-' + d.cvGap); if (li) { li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); li.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } return; }
      render();
    }
    el.addEventListener('click', onClick); render();
    return { destroy() { el.removeEventListener('click', onClick); } };
  });

  /* ================================================================== 02 EVIDENCE CORRELATION */
  const timeline = demo(el => {
    const T = K().timeline, from = secs(T.from), to = secs(T.to);
    const S = { t: secs('02:04:30'), offset: null, follow: null, sel: 'c2', timer: 0 };
    const X0 = 178, X1 = 982, LH = 36, TOP = 30, H = TOP + T.lanes.length * LH + 6;
    const x = t => X0 + (t - from) / (to - from) * (X1 - X0);
    const timeOf = ev => secs(ev.at) + (ev.clock === T.offset.clock && S.offset === 'apply' ? T.offset.seconds : 0);
    const laneY = id => TOP + T.lanes.findIndex(l => l.id === id) * LH + LH / 2;
    const evById = id => T.events.find(e => e.id === id);

    function axis() {
      let s = '';
      for (let t = from; t <= to; t += 120) s += `<line class="tl-grid" x1="${x(t)}" y1="${TOP - 6}" x2="${x(t)}" y2="${H - 4}"/><text class="tl-tick" x="${x(t)}" y="${TOP - 12}">${hms(t).slice(0, 5)}</text>`;
      return s;
    }
    function svg() {
      const lanes = T.lanes.map((l, i) => `<rect class="tl-row ${i % 2 ? 'alt' : ''}" x="0" y="${TOP + i * LH}" width="1000" height="${LH}"/><text class="tl-lane" x="12" y="${TOP + i * LH + LH / 2 + 4}">${esc(L(l.name))}</text>`).join('');
      const [cw, cd] = T.flags.find(f => f.type === 'conflict').events.map(evById);
      const conflict = `<path class="tl-conflict" d="M${x(timeOf(cw))} ${laneY(cw.lane)} L${x(timeOf(cd))} ${laneY(cd.lane)}"/>`;
      const evs = T.events.map(ev => {
        const tt = timeOf(ev), y = laneY(ev.lane), moved = ev.clock && S.offset === 'apply';
        const ghost = moved ? `<circle class="tl-ghost" cx="${x(secs(ev.at))}" cy="${y}" r="5"/><path class="tl-shift" d="M${x(secs(ev.at)) - 7} ${y} L${x(tt) + 9} ${y}"/>` : '';
        const range = ev.approx ? `<rect class="tl-approx" x="${x(tt - ev.approx)}" y="${y - 5}" width="${x(tt + ev.approx) - x(tt - ev.approx)}" height="10" rx="5"/>` : '';
        return `${ghost}<g class="tl-ev l-${ev.lane}${ev.approx ? ' approx' : ''}${S.sel === ev.id ? ' sel' : ''}${tt <= S.t ? ' past' : ''}" data-tl-ev="${ev.id}" role="button" tabindex="0" aria-label="${esc(hms(tt) + ' ' + L(ev.text))}">${range}<circle cx="${x(tt)}" cy="${y}" r="${S.sel === ev.id ? 7.5 : 6}"/></g>`;
      }).join('');
      return `<svg class="tl" viewBox="0 0 1000 ${H}" role="img" aria-label="${esc(U('tlTitle'))}">${lanes}${axis()}${conflict}${evs}
        <line class="tl-cursor" x1="${x(S.t)}" y1="${TOP - 6}" x2="${x(S.t)}" y2="${H}"/><rect class="tl-cursor-tag" x="${x(S.t) - 30}" y="${H - 18}" width="60" height="16" rx="4"/><text class="tl-cursor-t" x="${x(S.t)}" y="${H - 6.5}">${hms(S.t)}</text></svg>`;
    }
    function detail() {
      const ev = evById(S.sel); if (!ev) return `<p class="dm-muted">${esc(U('selectEvent'))}</p>`;
      const lane = T.lanes.find(l => l.id === ev.lane), tt = timeOf(ev), moved = ev.clock && S.offset === 'apply';
      return `<p class="tl-d-time"><b>${hms(tt)}</b>${moved ? `<small>${esc(U('original'))} ${ev.at}</small>` : ''}${ev.approx ? `<small>${esc(U('approx'))} ±${Math.round(ev.approx / 60)} min</small>` : ''}</p>
        <p>${esc(L(ev.text))}</p><p class="dm-muted">${esc(U('source'))}: ${esc(L(lane.name))}</p>`;
    }
    function flagHTML(f) {
      let act = '';
      if (f.type === 'offset') act = S.offset ? `<p class="dm-dec">${icon('badge')}${esc(U(S.offset === 'apply' ? 'offsetApplied' : 'offsetKept'))}</p>`
        : `<div class="dm-acts"><button class="btn btn-ghost btn-sm" data-tl-offset="apply">${esc(U('applyOffset'))}</button><button class="btn btn-ghost btn-sm" data-tl-offset="keep">${esc(U('keepOriginal'))}</button></div>`;
      if (f.type === 'conflict') act = `<p class="dm-sub">${esc(U('followUp'))}</p><div class="dm-acts wrap">${T.followUps.map(o => `<button class="btn btn-ghost btn-sm ${S.follow === o.id ? 'on' : ''}" data-tl-follow="${o.id}" aria-pressed="${S.follow === o.id}">${esc(L(o.text))}</button>`).join('')}</div>${S.follow ? `<p class="dm-dec">${icon('badge')}${esc(U('chosen'))}</p>` : ''}`;
      return `<li class="tl-flag f-${f.type}"><b>${esc(L(f.title))}</b><p>${esc(L(f.text))}</p>${act}</li>`;
    }
    function render() {
      const lit = K().detectors.filter(d => secs(d.at) <= S.t);
      el.innerHTML = `<div class="dm dm-tl">
        ${head('clock', U('tlTitle'), ['synthetic', 'indication'])}
        <div class="tl-wrap" dir="ltr">${svg()}
          <div class="tl-scrub"><button class="icon-btn" data-tl-play aria-label="${esc(U(S.timer ? 'pause' : 'tlPlay'))}" title="${esc(U(S.timer ? 'pause' : 'tlPlay'))}">${icon(S.timer ? 'pause' : 'play')}</button>
            <input type="range" min="${from}" max="${to}" step="5" value="${S.t}" aria-label="${esc(U('tlAt'))}" data-tl-range></div>
        </div>
        <div class="tl-grid2">
          <div class="dm-box tl-planbox"><h6>${esc(U('plan'))}<small>${lit.length} / ${K().detectors.length}</small></h6>
            <div class="dm-plan" dir="ltr">${plan({ over: K().detectors.map(d => detectorDot(d, secs(d.at) <= S.t ? 'on' : '', secs(d.at) <= S.t ? ' ' + d.at.slice(3) : '')).join('') })}</div></div>
          <div class="dm-box"><h6>${esc(U('source'))}</h6><div class="tl-detail" aria-live="polite">${detail()}</div></div>
          <div class="dm-box tl-flags"><h6>${esc(U('flagsTitle'))} ${kind('indication')}</h6><ul>${T.flags.map(flagHTML).join('')}</ul></div>
        </div>
      </div>`;
    }
    /* light update while scrubbing or playing: cursor, past events and detectors only */
    function update() {
      const svgEl = el.querySelector('.tl'); if (!svgEl) return render();
      const cx = x(S.t);
      svgEl.querySelector('.tl-cursor').setAttribute('x1', cx); svgEl.querySelector('.tl-cursor').setAttribute('x2', cx);
      svgEl.querySelector('.tl-cursor-tag').setAttribute('x', cx - 30);
      const ct = svgEl.querySelector('.tl-cursor-t'); ct.setAttribute('x', cx); ct.textContent = hms(S.t);
      svgEl.querySelectorAll('[data-tl-ev]').forEach(g => g.classList.toggle('past', timeOf(evById(g.dataset.tlEv)) <= S.t));
      const box = el.querySelector('.tl-planbox');
      box.querySelector('.dm-plan').innerHTML = plan({ over: K().detectors.map(d => detectorDot(d, secs(d.at) <= S.t ? 'on' : '', secs(d.at) <= S.t ? ' ' + d.at.slice(3) : '')).join('') });
      box.querySelector('h6 small').textContent = `${K().detectors.filter(d => secs(d.at) <= S.t).length} / ${K().detectors.length}`;
      const r = el.querySelector('[data-tl-range]'); if (r && +r.value !== S.t) r.value = S.t;
    }
    function stop() { clearInterval(S.timer); S.timer = 0; }
    function play() {
      if (S.timer) { stop(); return render(); }
      if (S.t >= to) S.t = from;
      S.timer = setInterval(() => {
        if (!el.isConnected || document.hidden) return stop();
        S.t = Math.min(to, S.t + 6); update();
        if (S.t >= to) { stop(); render(); }
      }, 60);
      render();
    }
    function onClick(e) {
      const t = e.target.closest('[data-tl-ev],[data-tl-offset],[data-tl-follow],[data-tl-play]'); if (!t) return;
      const d = t.dataset;
      if (d.tlEv) S.sel = d.tlEv;
      else if (d.tlOffset) S.offset = d.tlOffset;
      else if (d.tlFollow) S.follow = d.tlFollow;
      else if ('tlPlay' in d) return play();
      render();
    }
    function onKey(e) { const g = e.target.closest('[data-tl-ev]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); S.sel = g.dataset.tlEv; render(); el.querySelector(`[data-tl-ev="${S.sel}"]`).focus(); } }
    function onInput(e) { if (e.target.matches('[data-tl-range]')) { if (S.timer) { stop(); playBtn(el, '[data-tl-play]', false, U('tlPlay')); } S.t = +e.target.value; update(); } }
    el.addEventListener('click', onClick); el.addEventListener('keydown', onKey); el.addEventListener('input', onInput);
    render();
    return { destroy() { stop(); el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); el.removeEventListener('input', onInput); } };
  });

  /* ================================================================== 03 HYPOTHESIS ASSESSMENT */
  const matrix = demo(el => {
    const k = K(), CYCLE = ['', 'C', 'I', 'N'];
    const S = { a: JSON.parse(JSON.stringify(k.assessments)), final: '', why: '', rec: null };
    const mark = (h, e) => (S.a[h] && S.a[h][e]) || '';
    const hyp = id => k.hypotheses.find(h => h.id === id);
    const unassessed = h => k.evidence.filter(e => !mark(h, e.id)).map(e => e.id);

    function checks() {
      const out = [];
      k.hypotheses.forEach(h => { const u = unassessed(h.id); if (u.length) out.push(fill(U('chkUnassessed'), { h: h.id, n: u.length, list: u.join(', ') })); });
      k.evidence.forEach(e => { if (k.hypotheses.every(h => !mark(h.id, e.id))) out.push(fill(U('chkOrphan'), { e: e.id })); });
      const counts = k.hypotheses.map(h => ({ id: h.id, n: k.evidence.length - unassessed(h.id).length })).sort((p, q) => q.n - p.n);
      const hi = counts[0], lo = counts[counts.length - 1];
      if (hi.n - lo.n >= 3 && hi.n >= 2 * lo.n) out.push(fill(U('chkBalance'), { a: hi.id, x: hi.n, b: lo.id, y: lo.n }));
      return out;
    }
    function warnings() {
      if (!S.final || S.final === 'U') return [];
      const h = hyp(S.final), w = [];
      const inc = k.evidence.filter(e => mark(h.id, e.id) === 'I').map(e => e.id);
      if (inc.length) w.push({ t: 'warn', s: fill(U('warnInconsistent'), { list: inc.join(', ') }) });
      const un = unassessed(h.id);
      if (un.length) w.push({ t: 'warn', s: fill(U('warnUnassessed'), { list: un.join(', ') }) });
      if (h.cls === 'incendiary' && !k.evidence.some(e => !e.pattern && mark(h.id, e.id) === 'C')) w.push({ t: 'stop', s: U('warnElimination') });
      return w;
    }
    const cls = () => (S.final === 'U' ? 'undetermined' : S.final ? hyp(S.final).cls : '');
    const canRecord = () => S.final && S.why.trim().length >= 15;

    function decisionHTML() {
      const w = warnings();
      return `<div class="mx-dec-body">
        <label class="mx-field"><span>${esc(U('finalHyp'))}</span><select data-mx-final><option value="">${esc(U('chooseOne'))}</option>
          ${k.hypotheses.map(h => `<option value="${h.id}"${S.final === h.id ? ' selected' : ''}>${h.id} · ${esc(L(h.text))}</option>`).join('')}
          <option value="U"${S.final === 'U' ? ' selected' : ''}>${esc(U('undeterminedOpt'))}</option></select></label>
        <p class="mx-cls">${esc(U('classification'))}: <b>${cls() ? esc(L(k.classes[cls()])) : '·'}</b></p>
        ${w.map(x => `<p class="mx-warn w-${x.t}">${icon('alert')}<span>${esc(x.s)}</span></p>`).join('')}
        <label class="mx-field"><span>${esc(U('rationale'))}</span><textarea data-mx-why rows="3" placeholder="${esc(U('rationaleHint'))}">${esc(S.why)}</textarea></label>
        <button class="btn btn-primary" data-mx-record ${canRecord() ? '' : 'disabled'}>${icon('badge')} ${esc(U('record'))}</button>
        ${canRecord() ? '' : `<small class="dm-muted">${esc(U('recordNeed'))}</small>`}
        ${S.rec ? `<p class="dm-dec">${icon('badge')}${esc(S.rec)}</p>` : ''}
      </div>`;
    }
    function render() {
      const ch = checks();
      el.innerHTML = `<div class="dm dm-mx">
        <div class="dm-main">
          ${head('scale', U('mxTitle'), ['synthetic'])}
          <p class="dm-muted">${esc(U('mxHelp'))}</p>
          <div class="mx-scroll"><table class="mx">
            <thead><tr><th scope="col">${esc(U('evidence'))}</th>${k.hypotheses.map(h => `<th scope="col" class="${S.final === h.id ? 'sel' : ''}"><b>${h.id}</b><small>${esc(L(k.classes[h.cls]))}</small></th>`).join('')}</tr></thead>
            <tbody>${k.evidence.map(e => `<tr><th scope="row"><b>${e.id}</b><span>${esc(L(e.text))}</span></th>${k.hypotheses.map(h => { const v = mark(h.id, e.id); return `<td class="${S.final === h.id ? 'sel' : ''}"><button class="mx-c m-${v || 'x'}" data-mx-cell="${h.id}|${e.id}" aria-label="${esc(h.id + ', ' + e.id + ': ' + L(k.marks[v]))}" title="${esc(L(k.marks[v]))}">${v || '·'}</button></td>`; }).join('')}</tr>`).join('')}</tbody>
          </table></div>
          <p class="mx-key">${['C', 'I', 'N', ''].map(v => `<span><i class="mx-c m-${v || 'x'}">${v || '·'}</i>${esc(L(k.marks[v]))}</span>`).join('')}</p>
          <ol class="mx-hyps">${k.hypotheses.map(h => `<li><b>${h.id}</b><span>${esc(L(h.text))}</span></li>`).join('')}</ol>
        </div>
        <aside class="dm-side">
          <section class="dm-box"><h6>${esc(U('checks'))} ${kind('indication')}</h6>
            ${ch.length ? `<ul class="mx-checks">${ch.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : `<p class="dm-muted">${esc(U('noChecks'))}</p>`}
            <p class="mx-note">${icon('info')}<span>${esc(U('noSystemChoice'))}</span></p>
          </section>
          <section class="dm-box mx-dec"><h6>${esc(U('decision'))} ${kind('decision')}</h6>${decisionHTML()}</section>
        </aside>
      </div>`;
    }
    function refreshDecision() { const b = el.querySelector('.mx-dec-body'); if (b) b.outerHTML = decisionHTML(); }
    function onClick(e) {
      const t = e.target.closest('[data-mx-cell],[data-mx-record]'); if (!t) return;
      if (t.dataset.mxCell) {
        const [h, ev] = t.dataset.mxCell.split('|'), v = mark(h, ev);
        S.a[h] = S.a[h] || {}; S.a[h][ev] = CYCLE[(CYCLE.indexOf(v) + 1) % CYCLE.length]; S.rec = null;
        render(); const nb = el.querySelector(`[data-mx-cell="${h}|${ev}"]`); if (nb) nb.focus(); return;
      }
      if (canRecord()) { S.rec = fill(U('recorded'), { h: S.final === 'U' ? U('noHypothesis') : S.final, c: L(k.classes[cls()]), n: checks().length }); refreshDecision(); }
    }
    function onChange(e) { if (e.target.matches('[data-mx-final]')) { S.final = e.target.value; S.rec = null; render(); el.querySelector('[data-mx-final]').focus(); } }
    function onInput(e) {
      if (!e.target.matches('[data-mx-why]')) return;
      S.why = e.target.value; S.rec = null;
      const b = el.querySelector('[data-mx-record]'); if (b) b.disabled = !canRecord();
      const hint = el.querySelector('.mx-dec-body > small'); if (hint) hint.hidden = canRecord();
    }
    el.addEventListener('click', onClick); el.addEventListener('change', onChange); el.addEventListener('input', onInput);
    render();
    return { destroy() { el.removeEventListener('click', onClick); el.removeEventListener('change', onChange); el.removeEventListener('input', onInput); } };
  });

  /* ================================================================== 04 RECONSTRUCTION */
  const model = demo(el => {
    const M = K().model, MAX = 240, ORDER = ['D1', 'D2', 'D3', 'D6', 'D4', 'D5'];
    const S = { origin: 'living', vent: 'open', t: MAX, timer: 0 };
    const run = () => M.runs[`${S.origin}-${S.vent}`];
    const roomDet = { living: 'D1', corridor: 'D2', hall: 'D3', kitchen: 'D6', bed1: 'D4', bed2: 'D5' };
    function arrival(r) {
      const R = run();
      if (roomDet[r]) return R[roomDet[r]][0];
      if (r === 'bath') return R.D4[0] + 20;
      if (r === 'balcony') return S.vent === 'open' ? R.D1[0] + 12 : null;
      return null;
    }
    const tint = r => { const a = arrival(r.id); if (a == null || S.t < a) return 'fill:transparent'; const k2 = Math.min(1, (S.t - a) / 160); return `fill:rgba(255,138,61,${(0.12 + k2 * 0.42).toFixed(3)})`; };
    const within = id => { const [c, u] = run()[id], o = M.observed[id]; return o >= c - u && o <= c + u; };
    const firstPred = () => Object.entries(run()).find(([, v]) => v[0] === 0)[0];
    const originXY = { living: [250, 186], hall: [538, 221] };
    const BX = v => 6 + v / 300 * 148; // strip scale: 0 to 300 s in 160 px

    function rowsHTML() {
      return ORDER.map(id => {
        const [c, u] = run()[id], o = M.observed[id], ok = within(id), d = det(id);
        return `<tr class="${ok ? 'ok' : 'no'}"><th scope="row"><b>${id}</b><small>${esc(L(room(d.room).name))}</small></th>
          <td>${o} s</td><td>${c}${u ? ` ± ${u}` : ''} s</td>
          <td class="md-strip"><svg viewBox="0 0 160 18" aria-hidden="true"><line class="md-axis" x1="6" y1="9" x2="154" y2="9"/><rect class="md-win" x="${BX(Math.max(0, c - u))}" y="4" width="${Math.max(2, BX(c + u) - BX(Math.max(0, c - u)))}" height="10" rx="3"/><circle class="md-obs" cx="${BX(o)}" cy="9" r="3.6"/></svg></td>
          <td><span class="md-ok" title="${esc(U(ok ? 'within' : 'outside'))}">${ok ? '✓' : '✕'}</span><span class="sr-only">${esc(U(ok ? 'within' : 'outside'))}</span></td></tr>`;
      }).join('');
    }
    function render() {
      const n = ORDER.filter(within).length, fp = firstPred(), fo = 'D1';
      const fpRoom = L(room(det(fp).room).name), foRoom = L(room(det(fo).room).name);
      const [ox, oy] = originXY[S.origin];
      const over = `<g class="md-origin" transform="translate(${ox} ${oy})"><circle r="11"/><circle r="4"/></g>` +
        K().detectors.map(d => detectorDot(d, M.observed[d.id] <= S.t ? 'on' : '')).join('');
      el.innerHTML = `<div class="dm dm-md">
        <div class="dm-main">
          ${head('twin', U('mdTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools wrap">
            <div class="md-ctl"><span>${esc(U('origin'))}</span><div class="dm-seg" role="group">${M.origins.map(o => `<button data-md-origin="${o.id}" aria-pressed="${S.origin === o.id}" class="${S.origin === o.id ? 'on' : ''}">${esc(L(o.name))}</button>`).join('')}</div></div>
            <div class="md-ctl"><span>${esc(U('balcony'))}</span><div class="dm-seg" role="group">${M.vents.map(o => `<button data-md-vent="${o.id}" aria-pressed="${S.vent === o.id}" class="${S.vent === o.id ? 'on' : ''}">${esc(L(o.name))}</button>`).join('')}</div></div>
          </div>
          <div class="dm-plan" dir="ltr">${plan({ roomStyle: tint, over })}</div>
          <div class="md-time" dir="ltr"><button class="icon-btn" data-md-play aria-label="${esc(U(S.timer ? 'pause' : 'play'))}" title="${esc(U(S.timer ? 'pause' : 'play'))}">${icon(S.timer ? 'pause' : 'play')}</button>
            <input type="range" min="0" max="${MAX}" step="2" value="${S.t}" data-md-range aria-label="${esc(U('tAfter'))}"><b class="md-t">${S.t} s</b></div>
          <p class="cv-legend"><span><i class="b-smoke"></i>${esc(U('legendSmoke'))}</span><span><i class="b-obs"></i>${esc(U('legendObserved'))}</span><span class="dm-muted">${esc(U('tAfter'))}</span></p>
        </div>
        <aside class="dm-side">
          <section class="dm-box"><h6>${esc(U('observed'))} · ${esc(U('predicted'))} ${kind('indication')}</h6>
            <table class="md-table"><thead><tr><th scope="col">${esc(U('detector'))}</th><th scope="col">${esc(U('observed'))}</th><th scope="col">${esc(U('predicted'))}</th><th scope="col"><span class="sr-only">0 to 300 s</span></th><th scope="col"><span class="sr-only">${esc(U('within'))}</span></th></tr></thead>
              <tbody>${rowsHTML()}</tbody></table>
            <p class="md-fit"><b>${esc(fill(U('fit'), { n, t: ORDER.length }))}</b></p>
            <p class="md-first ${fp === fo ? 'ok' : 'no'}">${esc(fp === fo ? fill(U('firstMatch'), { o: foRoom }) : fill(U('firstMismatch'), { p: fpRoom, o: foRoom }))}</p>
          </section>
          <section class="dm-box"><h6>${esc(U('inputs'))}</h6>
            <ul class="md-inputs">${M.inputs.map(i => `<li class="s-${i.state}"><span>${esc(L(i.text))}</span><small>${esc(L(M.inputState[i.state]))}</small></li>`).join('')}</ul>
            <p class="mx-note">${icon('alert')}<span>${esc(U('modelCaution'))}</span></p>
          </section>
        </aside>
      </div>`;
    }
    function update() {
      const p = el.querySelector('.dm-plan'); if (!p) return render();
      const [ox, oy] = originXY[S.origin];
      p.innerHTML = plan({ roomStyle: tint, over: `<g class="md-origin" transform="translate(${ox} ${oy})"><circle r="11"/><circle r="4"/></g>` + K().detectors.map(d => detectorDot(d, M.observed[d.id] <= S.t ? 'on' : '')).join('') });
      el.querySelector('.md-t').textContent = S.t + ' s';
      const r = el.querySelector('[data-md-range]'); if (+r.value !== S.t) r.value = S.t;
    }
    function stop() { clearInterval(S.timer); S.timer = 0; }
    function play() {
      if (S.timer) { stop(); return render(); }
      if (S.t >= MAX) S.t = 0;
      S.timer = setInterval(() => {
        if (!el.isConnected || document.hidden) return stop();
        S.t = Math.min(MAX, S.t + 2); update();
        if (S.t >= MAX) { stop(); render(); }
      }, 50);
      render();
    }
    function onClick(e) {
      const t = e.target.closest('[data-md-origin],[data-md-vent],[data-md-play]'); if (!t) return;
      if ('mdPlay' in t.dataset) return play();
      if (t.dataset.mdOrigin) S.origin = t.dataset.mdOrigin;
      if (t.dataset.mdVent) S.vent = t.dataset.mdVent;
      render();
    }
    function onInput(e) { if (e.target.matches('[data-md-range]')) { if (S.timer) { stop(); playBtn(el, '[data-md-play]', false, U('play')); } S.t = +e.target.value; update(); } }
    el.addEventListener('click', onClick); el.addEventListener('input', onInput);
    render();
    return { destroy() { stop(); el.removeEventListener('click', onClick); el.removeEventListener('input', onInput); } };
  });

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['origin-cause'] = { coverage, timeline, matrix, model };
})();
