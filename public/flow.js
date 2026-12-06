'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SHARED INTERACTIVE COMPONENTS

   Adapted from the shared navigator framework's flow.js: the icon set and the step-by-step
   workflow engine, used here by the domain scenarios and the decision-gate pattern
   (Responsible AI & Oversight). A workflow is data:
     { zones:[{label,tone,x,y,w,h}], nodes:[{id,kind,icon,x,y,name,sub,role,holds,products}],
       edges:[{id,from,to,label}], steps:[{title,text,nodes:[ids],edges:[ids]}] }
   drawn in a 1000 × 560 box (mirrored in Arabic), with play, pause, previous, next, restart,
   selectable components and labelled flows. It plays once through and stops; nothing moves
   unless a step is shown.

   Uses app.js helpers at run time only: esc, ic, iconOrSpark, REDUCED.
   ===================================================================== */
(function () {
  const VW = 1000, VH = 560;
  /* icons beyond the shell's own set (24 × 24, stroked like ic()), shared by industries and learning paths */
  const IC = {
    siren: '<path d="M7 18v-5a5 5 0 0 1 10 0v5"/><path d="M5 18h14v2.5H5zM12 3v2M4.2 6.2l1.4 1.4M19.8 6.2l-1.4 1.4M2.5 12h2M19.5 12h2"/>',
    origin: '<circle cx="12" cy="17" r="1.6"/><path d="M12 17c-4.5-2-6.5-6-5-10M12 17c4.5-2 6.5-6 5-10"/><path d="M12 17c-2.4-1.8-3.2-4.6-2.4-7.4M12 17c2.4-1.8 3.2-4.6 2.4-7.4"/>',
    evidence: '<path d="M12 4l8.5 15h-17z"/><path d="M10.6 11.2h2.4v4.6M10.6 15.8h4"/>',
    ledger: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h3M13.5 12H16M8 16h3M13.5 16H16"/>',
    thermal: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 14c1-3 3-5 5-5s4 2 5 5"/><path d="M9.5 14c.6-1.5 1.5-2.4 2.5-2.4s1.9.9 2.5 2.4M8 21h8"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    twin: '<path d="M3 20h18M5 20V9l7-5 7 5v11"/><path d="M9 20v-5h6v5M9 11h.01M15 11h.01"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
    expandScreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    shrinkScreen: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    badge: '<path d="M12 2.8l7.5 2.7v5.8c0 4.7-3.2 8.3-7.5 9.9-4.3-1.6-7.5-5.2-7.5-9.9V5.5z"/><path d="M12 8l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z"/>',
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
    flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.2-5.3 3.6-7.1.3 1.6 1 2.7 2.1 3.4C11.4 7.6 12.6 4.9 15 3c-.3 2.8.8 4.7 2.1 6.4 1 1.3 1.4 2.6 1.4 4.4 0 4.4-2.6 7.2-6.5 7.2z"/><path d="M12 21c-1.7 0-2.8-1.2-2.8-2.8 0-1.8 1.4-2.6 2.1-3.9.4 1 1 1.5 1.6 1.8.4-.8.9-1.4 1.6-1.8.3 2.4.3 6.7-2.5 6.7z"/>',
    network: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="12" cy="11" r="2"/><path d="M6.8 6.9l3.5 2.9M17.2 6.9l-3.5 2.9M12 13v4"/>',
    cube: '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="M4 7.4l8 4.6 8-4.6M12 12v9.2"/>',
    face: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="10.5" r="3"/><path d="M7.8 17a4.8 4.8 0 0 1 8.4 0"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h6M9.5 15.5h6M9.5 8.5h2.5"/>',
    list: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
    hub: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2.6 2.6"/><path d="M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6"/><path d="M12 6.4l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
    horizon: '<path d="M3 17h18M6 13.5a6 6 0 0 1 12 0"/><path d="M12 3.5v3M4.2 6.7l2.1 2.1M19.8 6.7l-2.1 2.1"/><path d="M7 20.5h10"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    camera: '<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
    folder: '<path d="M3 7.5V18a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 18V9a1.5 1.5 0 0 0-1.5-1.5h-7.7L9.8 5H4.5A1.5 1.5 0 0 0 3 6.5z"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>'
  };

  const icon = (name, cls = '') => (name === 'aispark' && typeof iconOrSpark === 'function' ? iconOrSpark('aispark') : IC[name] ? `<svg class="ic ic-${name} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name]}</svg>` : ic(name, cls));
  const rtl = () => document.documentElement.dir === 'rtl';
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => (k in p ? p[k] : '{' + k + '}'));
  const pct = (v, t) => (v / t * 100).toFixed(2) + '%';
  const edgeOf = (A, id) => A.edges.find(e => e.id === id);
  const hasBack = (A, e) => A.edges.some(o => o.from === e.to && o.to === e.from);

  /* o: { L, t: {step, play, pause, prev, next, restart, noFlow, selectNode}, step, node, playing, detailHTML(nodeId), chips } */
  function stepMsgHTML(A, st, o) {
    const seen = new Set(), flows = st.edges.map(id => edgeOf(A, id)).filter(e => e && e.label && !seen.has(e.label.en) && seen.add(e.label.en));
    return `<h4 class="ix-step-t">${esc(o.L(st.title))}</h4><p>${esc(o.L(st.text))}</p>
      <p class="ix-flows">${flows.length ? flows.map(e => `<span>${icon('arrow')}${esc(o.L(e.label))}</span>`).join('') : `<em>${esc(o.t.noFlow)}</em>`}</p>`;
  }
  function html(A, o) {
    const steps = A.steps, k = Math.min(o.step || 0, steps.length - 1), st = steps[k], on = new Set(st.edges), live = new Set(st.nodes);
    const X = x => (rtl() ? VW - x : x), L = o.L, T = o.t;
    const pos = n => `left:${pct(X(n.x), VW)};top:${pct(n.y, VH)}`;
    const zone = z => `left:${pct(rtl() ? VW - z.x - z.w : z.x, VW)};top:${pct(z.y, VH)};width:${pct(z.w, VW)};height:${pct(z.h, VH)}`;
    return `${o.chips ? `<div class="fl-chips" role="group">${steps.map((s, i) => `<button class="fl-chip${i === k ? ' on' : ''}" data-flow-step="${i}" aria-pressed="${i === k}">${s.icon ? icon(s.icon) : ''}<span>${esc(L(s.title))}</span></button>`).join('')}</div>` : ''}
      <div class="ix-ad">
        <div class="ix-ad-scroll"><div class="ix-ad-stage">
          ${(A.zones || []).map(z => `<span class="ix-zone t-${z.tone || 'plain'}" style="${zone(z)}"><small>${esc(L(z.label))}</small></span>`).join('')}
          <svg class="ix-ad-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none" aria-hidden="true">
            <defs><marker id="ixArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5 0 9z" fill="context-stroke"/></marker></defs>
            ${A.edges.map(e => `<path class="ix-edge${on.has(e.id) ? ' on' : ''}" data-edge="${e.id}" d="" marker-end="url(#ixArr)"/>`).join('')}
          </svg>
          ${A.nodes.map(n => `<button class="ix-node k-${n.kind}${live.has(n.id) ? ' live' : ''}${o.node === n.id ? ' sel' : ''}" data-flow-node="${n.id}" data-node="${n.id}" aria-pressed="${o.node === n.id}" style="${pos(n)}">
            <span class="ix-node-ic">${icon(n.icon)}</span><span class="ix-node-txt"><b>${esc(L(n.name))}</b>${n.sub ? `<small>${esc(L(n.sub))}</small>` : ''}</span></button>`).join('')}
          ${A.edges.filter(e => e.label).map(e => `<span class="ix-elabel${on.has(e.id) ? ' on' : ''}" data-elabel="${e.id}" aria-hidden="true">${esc(L(e.label))}</span>`).join('')}
        </div></div>
        <aside class="ix-ad-side">
          <div class="ix-ctrl">
            <div class="ix-ctrl-top"><small class="ix-stepno">${esc(fill(T.step, { n: k + 1, t: steps.length }))}</small>
              <div class="ix-dots-nav">${steps.map((_, i) => `<button class="ix-dot${i === k ? ' on' : ''}" data-flow-step="${i}" aria-label="${esc(fill(T.step, { n: i + 1, t: steps.length }))}"></button>`).join('')}</div></div>
            <div class="ix-stepmsg" aria-live="polite">${stepMsgHTML(A, st, o)}</div>
            <div class="ix-btns">
              <button class="icon-btn" data-flow-step="restart" aria-label="${esc(T.restart)}" title="${esc(T.restart)}">${ic('reset')}</button>
              <button class="icon-btn" data-flow-step="prev" aria-label="${esc(T.prev)}">${icon('prev')}</button>
              <button class="btn btn-ghost btn-sm ix-play" data-flow-step="play" aria-pressed="${!!o.playing}">${icon(o.playing ? 'pause' : 'play')}<span>${esc(o.playing ? T.pause : T.play)}</span></button>
              <button class="icon-btn" data-flow-step="next" aria-label="${esc(T.next)}">${icon('next')}</button>
            </div>
          </div>
          <div class="ix-detail" aria-live="polite">${o.detailHTML(o.node)}</div>
        </aside>
      </div>`;
  }

  /* route each line from the edge of one component to the edge of the next, and put its label halfway */
  function layout(stage, A) {
    const sr = stage.getBoundingClientRect(); if (!sr.width) return;
    const k = VW / sr.width, box = {};
    stage.querySelectorAll('.ix-node').forEach(n => { const r = n.getBoundingClientRect(); box[n.dataset.node] = { x: (r.left + r.width / 2 - sr.left) * k, y: (r.top + r.height / 2 - sr.top) * k, w: r.width / 2 * k + 4, h: r.height / 2 * k + 4 }; });
    stage.querySelectorAll('.ix-edge').forEach(el => {
      const e = edgeOf(A, el.dataset.edge), p = e && box[e.from], q = e && box[e.to]; if (!p || !q) return;
      const o = hasBack(A, e) ? (e.from < e.to ? 7 : -7) : 0, f = v => v.toFixed(1);
      let d;
      if (Math.abs(q.y - p.y) > p.h + q.h) { // one above the other: leave and arrive vertically
        const s = Math.sign(q.y - p.y), x1 = p.x + o, y1 = p.y + s * p.h, x2 = q.x + o, y2 = q.y - s * q.h, my = (y1 + y2) / 2;
        d = Math.abs(x2 - x1) < 2 ? `M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}` : `M${f(x1)} ${f(y1)} C${f(x1)} ${f(my)} ${f(x2)} ${f(my)} ${f(x2)} ${f(y2)}`;
      } else { // side by side
        const s = Math.sign(q.x - p.x) || 1, x1 = p.x + s * p.w, y1 = p.y + o, x2 = q.x - s * q.w, y2 = q.y + o, mx = (x1 + x2) / 2;
        d = Math.abs(y2 - y1) < 2 ? `M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}` : `M${f(x1)} ${f(y1)} C${f(mx)} ${f(y1)} ${f(mx)} ${f(y2)} ${f(x2)} ${f(y2)}`;
      }
      el.setAttribute('d', d);
      const lb = stage.querySelector(`.ix-elabel[data-elabel="${e.id}"]`);
      if (lb && el.getTotalLength) { const pt = el.getPointAtLength(el.getTotalLength() / 2); lb.style.left = pct(pt.x, VW); lb.style.top = pct(pt.y, VH); }
    });
  }

  /* bring a rendered workflow to life: steps, playback, component selection. Returns { destroy, step, stop }.
     o adds: isActive() (playback stops when false), onStep(k), onNode(id), autoplay (start playing
     once mounted; not with reduced motion, where the visitor steps through it) */
  function mount(root, A, o) {
    const wrap = root.querySelector('.ix-ad'), stage = root.querySelector('.ix-ad-stage'); if (!wrap || !stage) return null;
    let k = Math.min(o.step || 0, A.steps.length - 1), node = o.node || null, playing = false, timer = 0, ro = null;
    const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
    const relayout = () => layout(stage, A);
    relayout();
    if (window.ResizeObserver) { ro = new ResizeObserver(relayout); ro.observe(stage); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    function setStep(i) {
      const n = A.steps.length; k = ((i % n) + n) % n;
      const st = A.steps[k], on = new Set(st.edges), live = new Set(st.nodes);
      root.querySelectorAll('.ix-edge').forEach(e => e.classList.toggle('on', on.has(e.dataset.edge)));
      root.querySelectorAll('.ix-elabel').forEach(e => e.classList.toggle('on', on.has(e.dataset.elabel)));
      root.querySelectorAll('.ix-node').forEach(e => e.classList.toggle('live', live.has(e.dataset.node)));
      root.querySelectorAll('.ix-dot').forEach((e, i2) => e.classList.toggle('on', i2 === k));
      root.querySelectorAll('.fl-chip').forEach((e, i2) => { e.classList.toggle('on', i2 === k); e.setAttribute('aria-pressed', i2 === k); });
      const no = root.querySelector('.ix-stepno'), msg = root.querySelector('.ix-stepmsg');
      if (no) no.textContent = fill(o.t.step, { n: k + 1, t: n });
      if (msg) msg.innerHTML = stepMsgHTML(A, st, o);
      if (o.onStep) o.onStep(k);
    }
    function setPlaying(on) {
      playing = on; clearInterval(timer); timer = 0;
      const b = root.querySelector('.ix-play');
      if (b) { b.setAttribute('aria-pressed', on); b.innerHTML = `${icon(on ? 'pause' : 'play')}<span>${esc(on ? o.t.pause : o.t.play)}</span>`; }
      if (!on) return;
      timer = setInterval(() => {
        if (!root.isConnected || document.hidden || (o.isActive && !o.isActive())) return setPlaying(false);
        if (k >= A.steps.length - 1) return setPlaying(false); // plays once through, then waits
        setStep(k + 1);
      }, reduced() ? 6000 : 4200);
    }
    function onClick(e) {
      const t = e.target.closest('[data-flow-step],[data-flow-node]'); if (!t || !root.contains(t)) return;
      const s = t.dataset.flowStep;
      if (t.dataset.flowNode) {
        node = node === t.dataset.flowNode ? null : t.dataset.flowNode; setPlaying(false);
        root.querySelector('.ix-detail').innerHTML = o.detailHTML(node);
        root.querySelectorAll('.ix-node').forEach(n => { const on = n.dataset.node === node; n.classList.toggle('sel', on); n.setAttribute('aria-pressed', on); });
        if (o.onNode) o.onNode(node); return;
      }
      if (s === 'play') { if (!playing && k >= A.steps.length - 1) setStep(0); return setPlaying(!playing); }
      setPlaying(false);
      if (s === 'restart') return setStep(0);
      if (s === 'prev') return setStep(k - 1);
      if (s === 'next') return setStep(k + 1);
      setStep(+s);
    }
    root.addEventListener('click', onClick);
    if (o.autoplay && !reduced()) setPlaying(true);
    return { step: setStep, stop: () => setPlaying(false), destroy() { setPlaying(false); if (ro) ro.disconnect(); root.removeEventListener('click', onClick); } };
  }

  window.FAIN_FLOW = { VW, VH, IC, icon, html, mount, layout, stepMsgHTML };
})();
