'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 04, DIGITAL & FORENSIC INTELLIGENCE

   Four live demonstrations, one per use case, on the synthetic training case DF-0412
   (cases/df-0412.js): a vehicle fire on level 3 of a multi-storey car park. They share one
   plan of the car park (three levels).
     extraction  digital evidence: the phone extraction with its hash check, the legal authority's
                 window and categories (withheld items counted, never shown), and suggested
                 artefacts the examiner tags before release to the case team
     cctv        CCTV and multimedia: detections per camera on a timeline and on the plan,
                 appearance-based re-identification suggestions (never identification, never facial
                 recognition) and recorder clock offsets, each for the analyst to decide
     lab         laboratory findings: the exhibit register, GC-MS traces and pattern indications that
                 appear only once a result is validated, and the investigator's recording of each
                 validated finding against the hypotheses
     timeline    timeline reconstruction: phone, CCTV, barrier and payment, telematics and the
                 emergency call on one clock, with uncertainty, gaps and a conflict flagged, offsets
                 applied only once accepted, and a time cursor on the plan

   Every analytic output is labelled as an indication; every choice is the examiner's, analyst's or
   investigator's, set only by their own click or input, and shown as a decision. Nothing is stored.
   API: FAIN_DEMOS['digital-forensics'][name].mount(element) returns { destroy }.
   ===================================================================== */
(function () {
  const K = window.FAIN_KIT, U = K.strings('digital-forensics'), C = () => K.caseOf('digital-forensics');
  const { L, E, fill, icon, head, seg, acts, dec, note, box, gate, legend, pill, num, val, clamp, iso } = K;
  /* keep a number and its unit together inside Arabic sentences (left-to-right isolate) */
  const q = s => '\u2066' + s + '\u2069';

  /* ------------------------------------------------------------------ time on a night that runs past midnight */
  const secs = t => { const [h, m, s] = t.split(':').map(Number), v = h * 3600 + m * 60 + (s || 0); return v < 43200 ? v + 86400 : v; };
  const hms = n => { const v = ((Math.round(n) % 86400) + 86400) % 86400; return [Math.floor(v / 3600), Math.floor(v / 60) % 60, v % 60].map(x => String(x).padStart(2, '0')).join(':'); };
  const span = s => { const a = Math.abs(Math.round(s)), m = Math.floor(a / 60), r = a % 60; return (s < 0 ? '−' : '+') + (m ? `${m} min ${String(r).padStart(2, '0')} s` : `${r} s`); };
  const tickStep = len => (len <= 1800 ? 120 : len <= 3600 ? 300 : 1800);

  /* ------------------------------------------------------------------ the car park (shared plan) */
  const site = () => C().site;
  const camOf = id => site().cameras.find(c => c.id === id);
  const levelOf = id => site().levels.find(l => l.id === id);
  const recOf = cam => C().cctv.recorders.find(r => r.cams.includes(cam));
  const rad = d => d * Math.PI / 180;
  function bayBox(bay) {
    const m = bay.id.match(/^\d-([A-D])(\d+)$/), r = levelOf(bay.level).rows.find(x => x.id === m[1]), w = r.w / r.n;
    return { x: r.x + (m[2] - 1) * w, y: r.y, w, h: r.h, cx: r.x + (m[2] - 0.5) * w, cy: r.y + r.h / 2 };
  }
  const fireBay = () => bayBox(site().bays.find(b => b.role === 'fire'));
  function wedge(c) {
    const p = a => `${(c.x + c.range * Math.cos(rad(a))).toFixed(1)} ${(c.y + c.range * Math.sin(rad(a))).toFixed(1)}`;
    return `M${c.x} ${c.y} L${p(c.dir - c.fov / 2)} A${c.range} ${c.range} 0 0 1 ${p(c.dir + c.fov / 2)} Z`;
  }
  /* a marker on the plan: person, vehicle, smoke, or a camera's view of a bay */
  function mark(m) {
    const body = m.type === 'vehicle' ? '<rect x="-10" y="-6" width="20" height="12" rx="3"/>'
      : m.type === 'smoke' ? '<circle class="dg-halo" r="15"/><circle r="6.5"/>'
        : m.type === 'view' ? '<rect x="-15" y="-29" width="30" height="58" rx="4"/>' : '<circle r="5.5"/>';
    const ty = m.type === 'view' ? -34 : m.type === 'smoke' ? -19 : -11;
    return `<g class="dg-mk mk-${m.type} ${m.cls || ''}" transform="translate(${m.x} ${m.y})">${body}${m.label ? `<text y="${ty}">${E(iso(m.label))}</text>` : ''}</g>`;
  }
  function plan({ level, hot = [], marks = '' }) {
    const s = site(), o = s.outline, lv = levelOf(level), st = s.stairs, rp = s.ramp, en = s.entrance, pm = s.payMachine;
    const rows = lv.rows.map(r => {
      const w = r.w / r.n; let d = '';
      for (let k = 1; k < r.n; k++) d += `M${(r.x + k * w).toFixed(1)} ${r.y}V${r.y + r.h}`;
      return `<rect class="dg-row" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/><path class="dg-bay" d="${d}"/><text class="dg-rowl" x="${r.x + r.w + 10}" y="${r.y + r.h / 2 + 4}">${r.id}</text>`;
    }).join('');
    const bays = s.bays.filter(b => b.level === level).map(b => {
      const q = bayBox(b);
      return `<g class="dg-hb r-${b.role}"><title>${E(L(b.name))}</title><rect x="${q.x + 2}" y="${q.y + 2}" width="${q.w - 4}" height="${q.h - 4}" rx="2"/><text transform="translate(${(q.cx + 3).toFixed(1)} ${q.cy}) rotate(-90)">${b.id}</text></g>`;
    }).join('');
    let tread = ''; for (let y = st.y + 9; y < st.y + st.h - 16; y += 5) tread += `M${st.x + 7} ${y}H${st.x + 33}`;
    const core = `<g class="dg-core"><rect x="${st.x}" y="${st.y}" width="${st.w}" height="${st.h}"/><path class="dg-tread" d="${tread}"/><rect class="dg-lift" x="${st.x + 41}" y="${st.y + 9}" width="21" height="24" rx="2"/><text x="${st.x + st.w / 2}" y="${st.y + st.h - 6}">${E(iso(L(st.name)))}</text></g>`;
    let chev = ''; for (const y of [150, 178, 206]) chev += `M${rp.x + 10} ${y + 7}L${rp.x + 20} ${y}L${rp.x + 30} ${y + 7}M${rp.x + 50} ${y}L${rp.x + 60} ${y + 7}L${rp.x + 70} ${y}`;
    const ramp = `<g class="dg-ramp"><rect x="${rp.x}" y="${rp.y}" width="${rp.w}" height="${rp.h}"/><path class="dg-rmid" d="M${rp.x + rp.w / 2} ${rp.y + 8}V${rp.y + rp.h - 22}"/><path class="dg-chev" d="${chev}"/><text x="${rp.x + rp.w / 2}" y="${rp.y + rp.h - 8}">${E(iso(L(rp.name)))}</text></g>`;
    const aisles = s.aisles.map(a => {
      const sx = a.dir === 'west' ? -1 : 1, arr = x0 => `M${x0 - 4 * sx} ${a.y - 9}L${x0 + 4 * sx} ${a.y - 4}L${x0 - 4 * sx} ${a.y + 1}`;
      return `<text class="dg-aisle" x="${a.x}" y="${a.y}">${E(iso(L(a.name)))}</text><path class="dg-arrow" d="${arr(a.x - 92)}${arr(a.x + 92)}"/>`;
    }).join('');
    const isEnt = level === en.level, bottom = o.y + o.h;
    const ent = isEnt ? `<g class="dg-ent">${en.lanes.map(l => `<rect class="dg-lane" x="${l.x}" y="300" width="${l.w}" height="60"/><line class="dg-barrier" x1="${l.x + 4}" y1="${en.barrierY}" x2="${l.x + l.w - 12}" y2="${en.barrierY}"/><circle class="dg-booth" cx="${l.x + l.w - 7}" cy="${en.barrierY}" r="3.5"/><text class="dg-lanel" x="${l.x + l.w / 2}" y="312">${E(iso(L(l.name)))}</text>`).join('')}
      <text class="dg-lanel" x="${en.gate.x - 30}" y="${en.gate.y - 16}">${E(iso(L(en.gate.name)))}</text>
      <g class="dg-pm"><title>${E(L(pm.name))}</title><rect x="${pm.x - 5}" y="${pm.y - 7}" width="10" height="14" rx="2"/><text x="${pm.x}" y="${pm.y + 20}">${pm.id}</text></g></g>` : '';
    const openings = (isEnt ? `<line class="dg-open" x1="${en.opening[0]}" y1="${bottom}" x2="${en.opening[1]}" y2="${bottom}"/><line class="dg-open" x1="${en.gate.x - 8}" y1="${bottom}" x2="${en.gate.x + 8}" y2="${bottom}"/>` : '') +
      `<line class="dg-open thin" x1="${st.door[0]}" y1="${st.door[1]}" x2="${st.door[2]}" y2="${st.door[3]}"/>`;
    const here = s.cameras.filter(c => c.level === level);
    const fov = here.map(c => `<path class="dg-fov${hot.includes(c.id) ? ' on' : ''}" d="${wedge(c)}"/>`).join('');
    const cams = here.map(c => {
      const lx = c.x - 14 * Math.cos(rad(c.dir)), ly = c.y - 14 * Math.sin(rad(c.dir)) + 3.5;
      return `<g class="dg-cam${hot.includes(c.id) ? ' on' : ''}"><title>${E(c.id + ' · ' + L(c.name))}</title><circle cx="${c.x}" cy="${c.y}" r="5"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${c.id}</text></g>`;
    }).join('');
    return `<svg class="dg-pl" viewBox="0 0 ${s.box.w} ${s.box.h}" role="img" aria-label="${E(fill(U('planLabel'), { level: L(lv.name) }))}">
      <defs><clipPath id="dgPlanClip"><rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/></clipPath></defs>
      <rect class="dg-floor" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/>
      ${rows}${bays}${aisles}${core}${ramp}${ent}
      <g clip-path="url(#dgPlanClip)">${fov}</g>
      <rect class="dg-wall" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/>${openings}
      ${cams}${marks}
    </svg>`;
  }
  /* level tabs, with a dot on any level where something is on camera at the cursor */
  const levelSeg = (key, cur, busy) => `<div class="dm-seg dg-lv" role="group" aria-label="${E(U('levels'))}">${site().levels.map(l => `<button data-${key}="${l.id}" aria-pressed="${l.id === cur}" class="${l.id === cur ? 'on' : ''}">${E(L(l.name))}${busy.has(l.id) ? '<i class="dg-dot" aria-hidden="true"></i>' : ''}</button>`).join('')}</div>`;
  /* recorder clock offsets: suggested values the analyst or investigator accepts or keeps */
  function offsetList(S, key) {
    const V = C().cctv;
    return `<ul class="kt-list dg-offs">${V.recorders.map(r => `<li class="${S.off[r.id] ? 'done' : ''}">
      <b>${E(L(r.name))}<small>${r.cams.join(', ')}</small></b>
      <p class="dg-offv"><span class="dg-mono">${q(span(r.offset))}</span>${pill(L(V.bases[r.basis]), r.basis === 'measured' ? 'ok' : 'warn')}<small>${q('± ' + r.unc + ' s')}</small></p>
      <p>${E(L(r.text))}</p>
      ${S.released ? '' : acts([
        { key, val: 'accept', id: r.id, label: U('offAccept'), on: S.off[r.id] === 'accept' },
        { key, val: 'keep', id: r.id, label: U('offKeep'), on: S.off[r.id] === 'keep' }])}
      ${S.off[r.id] ? dec(S.off[r.id] === 'accept' ? U('offAccepted') : U('offKept')) : ''}</li>`).join('')}</ul>`;
  }

  /* ================================================================== 01 DIGITAL EVIDENCE: THE EXTRACTION */
  const extraction = K.demo((el, ctx) => {
    const X = C().extraction;
    const S = { cat: 'all', sel: 'A20', tag: {}, released: false };
    const art = id => X.artefacts.find(a => a.id === id);
    const catOf = id => X.categories.find(c => c.id === id);
    const sugOf = id => X.suggestions.find(s => s.art === id);
    const sealed = a => { const s = sugOf(a.id); return !!s && S.tag[s.id] === 'legal'; };
    const reviewed = () => X.suggestions.filter(s => S.tag[s.id]).length;
    const ready = () => reviewed() === X.suggestions.length;
    const withheld = () => X.withheld.reduce((a, w) => a + w.n, 0);
    const inCat = c => X.artefacts.filter(a => a.cat === c).length;
    const list = () => X.artefacts.filter(a => S.cat === 'all' || (S.cat === 'suggested' ? !!sugOf(a.id) : a.cat === S.cat));
    const tagText = k => (k === 'relevant' ? U('exDecRelevant') : k === 'not' ? U('exDecNot') : U('exDecLegal'));
    const textOf = a => (sealed(a) ? U('exSealed') : L(a.text));
    const short = h => `${h.slice(0, 12)}…${h.slice(-8)}`;

    /* the authorised window on a 10-hour axis; everything outside it is withheld */
    function scope() {
      const from = secs('18:00:00'), to = secs('04:00:00'), w0 = secs(X.authority.from), w1 = secs(X.authority.to);
      const X0 = 128, X1 = 986, TOP = 34, LH = 27, H = TOP + X.categories.length * LH + 10;
      const x = t => X0 + (t - from) / (to - from) * (X1 - X0);
      let ticks = '';
      for (let t = from; t <= to; t += 3600) ticks += `<line class="dg-grid" x1="${x(t)}" y1="${TOP - 4}" x2="${x(t)}" y2="${H - 6}"/><text class="dg-tick" x="${x(t)}" y="${TOP - 10}">${hms(t).slice(0, 5)}</text>`;
      const lanes = X.categories.map((c, i) => `<rect class="dg-tlrow${i % 2 ? ' alt' : ''}" x="0" y="${TOP + i * LH}" width="1000" height="${LH}"/><text class="dg-tllane" x="12" y="${TOP + i * LH + LH / 2 + 4}">${E(iso(L(c.short)))}</text>`).join('');
      const out = [[from, w0], [w1, to]].map(([a, b]) => `<rect class="dg-out" fill="url(#dgHatchX)" x="${x(a)}" y="${TOP}" width="${x(b) - x(a)}" height="${H - TOP - 10}"/><text class="dg-outl" x="${(x(a) + x(b)) / 2}" y="${(TOP + H) / 2}">${E(iso(U('exOutside')))}</text>`).join('');
      const last = {};
      const dots = X.artefacts.map(a => {
        const i = X.categories.findIndex(c => c.id === a.cat), cx = x(secs(a.at)), s = sugOf(a.id), tg = s && S.tag[s.id];
        const near = last[a.cat] != null && cx - last[a.cat].x < 9, dy = near ? (last[a.cat].dy === 0 ? -6 : 0) : 0; last[a.cat] = { x: cx, dy };
        const cls = `dg-sd c-${a.cat}${s ? ' sug' : ''}${tg ? ' tg-' + tg : ''}${S.sel === a.id ? ' sel' : ''}`;
        return `<g class="${cls}" data-ex-art="${a.id}" role="button" tabindex="0" aria-label="${E(a.at + ' ' + textOf(a))}"><circle cx="${cx.toFixed(1)}" cy="${TOP + i * LH + LH / 2 + dy}" r="${S.sel === a.id ? 6.5 : 5}"/></g>`;
      }).join('');
      return `<svg class="dg-scope" viewBox="0 0 1000 ${H}" role="img" aria-label="${E(U('exScope'))}">
        <defs><pattern id="dgHatchX" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7"/></pattern></defs>
        ${lanes}<rect class="dg-win" x="${x(w0)}" y="${TOP}" width="${x(w1) - x(w0)}" height="${H - TOP - 10}"/>${out}${ticks}
        <text class="dg-winl" x="${(x(w0) + x(w1)) / 2}" y="${H - 1}">${E(iso(fill(U('exWinLabel'), { id: X.authority.id, from: X.authority.from.slice(0, 5), to: X.authority.to.slice(0, 5) })))}</text>${dots}</svg>`;
    }
    function tableHTML() {
      return `<div class="dg-tablewrap"><table class="kt-table dg-art"><thead><tr><th scope="col">${E(U('colTime'))}</th><th scope="col">${E(U('colCategory'))}</th><th scope="col">${E(U('colArtefact'))}</th><th scope="col">${E(U('colSuggested'))}</th></tr></thead>
        <tbody>${list().map(a => { const s = sugOf(a.id), tg = s && S.tag[s.id];
          return `<tr class="${S.sel === a.id ? 'sel' : ''}${sealed(a) ? ' sealed' : ''}"><td class="mono">${a.at}</td><td>${E(L(catOf(a.cat).short))}</td>
            <td><button class="dg-rowbtn" data-ex-art="${a.id}">${sealed(a) ? icon('lock') : ''}<span>${E(textOf(a))}</span></button>${a.cat === 'msg' && !sealed(a) ? `<small class="dg-nc">${E(U('exNoContent'))}</small>` : ''}</td>
            <td>${s ? `<span class="kt-id ai">${s.id}</span>${tg ? `<span class="dg-tg tg-${tg}">${E(L(X.tags[tg]))}</span>` : ''}` : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
    }
    function sugHTML() {
      return `${note(U('exSearchAid'), 'search')}<ul class="kt-list dg-sugs">${X.suggestions.map(s => {
        const a = art(s.art), tg = S.tag[s.id];
        return `<li class="${S.sel === a.id ? 'sel' : ''}${tg ? ' done' : ''}">
          <b><span class="kt-id ai">${s.id}</span><button class="dg-link" data-ex-art="${a.id}">${a.at} · ${E(L(catOf(a.cat).short))}</button>${pill(L(X.reasons[s.reason]), 'ai')}</b>
          <p>${sealed(a) ? icon('lock') + ' ' : ''}${E(textOf(a))}</p>
          <p class="dg-why">${icon('aispark')}<span>${E(L(s.why))}</span></p>
          ${S.released ? '' : acts(['relevant', 'not', 'legal'].map(k => ({ key: 'ex-tag', val: k, id: s.id, label: L(X.tags[k]), on: tg === k })), true)}
          ${tg ? dec(tagText(tg)) : ''}</li>`; }).join('')}</ul>`;
    }
    function render() {
      const d = X.device, h = X.hash, match = h.acquisition === h.working, A = X.authority;
      const counts = { r: 0, n: 0, l: 0 }; X.suggestions.forEach(s => { const k = S.tag[s.id]; if (k === 'relevant') counts.r++; else if (k === 'not') counts.n++; else if (k === 'legal') counts.l++; });
      const filters = [{ id: 'all', label: `${U('exAll')} ${X.artefacts.length}` },
        { id: 'suggested', label: `${U('exSuggested')} ${X.suggestions.length}` },
        ...X.categories.map(c => ({ id: c.id, label: `${L(c.short)} ${inCat(c.id)}` }))];
      el.innerHTML = `<div class="dm dg-ex">
        <div class="dm-main">
          ${head('cpu', U('exTitle'), ['synthetic', 'indication'])}
          <div class="kt-stats">
            <div class="kt-stat"><small>${E(U('exExhibit'))}</small><b>${E(d.exhibit)}</b><span>${E(L(d.type) + ' · ' + L(d.keeper))}</span></div>
            <div class="kt-stat"><small>${E(U('exAcquired'))}</small><b class="dg-sm">${E(L(d.acquired))}</b><span>${E(L(d.method))}</span></div>
            <div class="kt-stat ${match ? 'up' : 'down'}"><small>${E(U('exIntegrity'))}</small><b>${E(match ? U('exMatch') : U('exMismatch'))}</b><span>${E(h.alg + ' · ' + L(h.verified))}</span></div>
            <div class="kt-stat"><small>${E(U('exInScope'))}</small><b>${num(X.artefacts.length)}</b><span>${E(fill(U('exWithheldN'), { n: num(withheld()) }))}</span></div>
          </div>
          <div class="dm-box dg-scopebox"><h6><span>${E(U('exScope'))}</span><small>${E(L(A.window))}</small></h6>
            <div class="dg-svgwrap" dir="ltr">${scope()}</div>
            ${legend([['dg-lg-sug', U('exLgSuggested')], ['dg-lg-tag', U('exLgTagged')], ['dg-lg-out', U('exLgOutside')]])}</div>
          <div class="dm-row">
            ${box(U('exAuthority'), ['synthetic'], `<p class="dg-kv"><span>${E(U('exAuthId'))}</span><b>${E(A.id)}</b><small>${E(L(A.issued))}</small></p>
              <p class="dg-kv"><span>${E(U('exWindow'))}</span><b>${E(L(A.window))}</b></p><p class="dg-purpose">${E(L(A.purpose))}</p>
              <p class="dm-sub">${E(U('exPermitted'))}</p><ul class="dg-cats">${X.categories.map(c => `<li>${icon('check')}<span>${E(L(c.name))}</span><b>${inCat(c.id)}</b></li>`).join('')}</ul>
              <p class="dm-sub">${E(U('exWithheld'))}</p><ul class="dg-cats w">${X.withheld.map(w => `<li>${icon('lock')}<span>${E(L(w.name))}</span><b>${num(w.n)}</b></li>`).join('')}</ul>`)}
            ${box(U('exIntegrityBox'), [], `<p class="dg-kv"><span>${E(U('exMethod'))}</span><b>${E(L(d.method))}</b></p>
              <p class="dg-kv"><span>${E(U('exTool'))}</span><b>${E(L(d.tool))}</b></p>
              <p class="dg-kv"><span>${E(U('exExaminer'))}</span><b>${E(L(d.examiner))}</b><small>${E(L(d.seized))}</small></p>
              <div class="dg-hash"><span>${E(U('exHashAcq'))} · ${h.alg}</span><code title="${h.acquisition}">${short(h.acquisition)}</code></div>
              <div class="dg-hash"><span>${E(U('exHashWork'))} · ${h.alg}</span><code title="${h.working}">${short(h.working)}</code></div>
              <p class="dg-match">${pill(match ? U('exMatch') : U('exMismatch'), match ? 'ok' : 'stop')}<small>${E(L(h.verified))}</small></p>
              ${note(U('exCopies'), 'lock')}`)}
          </div>
          <div class="dm-tools dg-segwrap">${seg('ex-cat', filters, S.cat, U('colCategory'))}</div>
          ${tableHTML()}
        </div>
        <aside class="dm-side">
          ${box(U('exSugTitle'), ['indication'], sugHTML())}
          ${gate({ key: 'ex-gate', label: U('exGate'), ready: ready(), wait: fill(U('exGateWait'), { n: reviewed(), t: X.suggestions.length }), done: S.released, doneText: fill(U('exGateDone'), counts) })}
        </aside>
      </div>`;
    }
    ctx.on('click', '[data-ex-cat]', (e, t) => { S.cat = val(t, 'ex-cat'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ex-art]', (e, t) => { S.sel = val(t, 'ex-art'); K.keepFocus(el, render); });
    ctx.on('keydown', 'g[data-ex-art]', (e, t) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.sel = val(t, 'ex-art'); K.keepFocus(el, render); } });
    ctx.on('click', '[data-ex-tag]', (e, t) => { if (!S.released) S.tag[val(t, 'id')] = val(t, 'ex-tag'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ex-gate]', () => { if (ready()) S.released = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 02 CCTV AND MULTIMEDIA */
  const cctv = K.demo((el, ctx) => {
    const V = C().cctv, cams = site().cameras;
    const S = { win: 'night', level: 'L3', t: 0, sel: null, reid: {}, off: {}, released: false };
    const win = () => V.windows.find(w => w.id === S.win);
    const t0 = () => secs(win().from), t1 = () => secs(win().to);
    const at = v => t0() + v / 1000 * (t1() - t0());
    const det = id => V.detections.find(d => d.id === id);
    const applied = cam => (S.off[recOf(cam).id] === 'accept' ? recOf(cam).offset : 0);
    const tOf = d => secs(d.at) + applied(d.cam);
    const inWin = d => tOf(d) + (d.dur || 0) >= t0() && tOf(d) <= t1();
    const live = (d, t) => t >= tOf(d) - 15 && t <= tOf(d) + (d.dur || 0) + 15;
    const hotList = () => V.detections.filter(d => live(d, at(S.t))).sort((a, b) => tOf(b) - tOf(a));
    const total = () => V.reid.length + V.recorders.length;
    const done = () => V.reid.filter(r => S.reid[r.id]).length + V.recorders.filter(r => S.off[r.id]).length;
    const ready = () => done() === total();
    const X0 = 150, X1 = 984, TOP = 34, LH = 30, H = TOP + cams.length * LH + 30;
    const x = t => X0 + (t - t0()) / (t1() - t0()) * (X1 - X0);
    const laneY = cam => TOP + cams.findIndex(c => c.id === cam) * LH + LH / 2;
    const P = K.player(el, ctx, { key: 'dgcvp', min: 0, max: 1000, step: 1, rate: 3, interval: 60, get: () => S.t, set: v => { S.t = v; update(); }, label: U('cursor'), out: v => hms(at(v)) });

    function detSvg(d) {
      const tt = tOf(d), y = laneY(d.cam), adj = applied(d.cam) !== 0, sel = S.sel && [V.reid.find(r => r.id === S.sel).a, V.reid.find(r => r.id === S.sel).b].includes(d.id);
      const xx = x(tt), ghost = adj ? `<circle class="dg-ghost" cx="${x(secs(d.at))}" cy="${y}" r="4"/><path class="dg-shift" d="M${x(secs(d.at))} ${y}H${xx}"/>` : '';
      const shape = d.dur ? `<rect x="${xx}" y="${y - 5}" width="${Math.max(8, x(tt + d.dur) - xx)}" height="10" rx="5"/>`
        : d.type === 'vehicle' ? `<rect x="${xx - 7}" y="${y - 5}" width="14" height="10" rx="2.5"/>`
          : d.type === 'smoke' ? `<path d="M${xx} ${y - 7}L${xx + 7} ${y}L${xx} ${y + 7}L${xx - 7} ${y}Z"/>` : `<circle cx="${xx}" cy="${y}" r="5.5"/>`;
      return `${ghost}<g class="dg-det t-${d.type}${adj ? ' adj' : ' raw'}${live(d, at(S.t)) ? ' hot' : ''}${sel ? ' sel' : ''}" data-det="${d.id}" data-dgcv-det="${d.id}" role="button" tabindex="0" aria-label="${E(d.cam + ' ' + hms(tt) + ' ' + L(d.text))}"><title>${E(d.cam + ' · ' + hms(tt) + ' · ' + L(d.text))}</title>${shape}</g>`;
    }
    function arcSvg(r) {
      const a = det(r.a), b = det(r.b); if (!inWin(a) || !inWin(b)) return '';
      const xa = x(tOf(a)), ya = laneY(a.cam), xb = x(tOf(b)), yb = laneY(b.cam), mx = (xa + xb) / 2, my = Math.min(ya, yb) - 20;
      return `<g class="dg-arc s-${S.reid[r.id] || 'proposed'}${S.sel === r.id ? ' sel' : ''}"><path d="M${xa} ${ya} Q${mx} ${my} ${xb} ${yb}"/><text x="${mx}" y="${my + 7}">${r.id}</text></g>`;
    }
    function tlSvg() {
      const len = t1() - t0(), step = tickStep(len);
      let grid = '';
      for (let t = Math.ceil(t0() / step) * step; t <= t1(); t += step) grid += `<line class="dg-grid" x1="${x(t)}" y1="${TOP - 4}" x2="${x(t)}" y2="${H - 24}"/><text class="dg-tick" x="${x(t)}" y="${TOP - 12}">${hms(t).slice(0, 5)}</text>`;
      const lanes = cams.map((c, i) => `<rect class="dg-tlrow${i % 2 ? ' alt' : ''}" x="0" y="${TOP + i * LH}" width="1000" height="${LH}"/><text class="dg-tllane" x="12" y="${TOP + i * LH + LH / 2 + 4}"><tspan class="dg-cid">${c.id}</tspan> ${E(iso(L(c.short)))}</text>`).join('');
      const gaps = V.gaps.map(g => { const a = secs(g.from) + applied(g.cam), b = secs(g.to) + applied(g.cam), y = laneY(g.cam); return `<rect class="dg-gap" fill="url(#dgHatchC)" x="${x(a)}" y="${y - 9}" width="${x(b) - x(a)}" height="18"><title>${E(L(g.text))}</title></rect>`; }).join('');
      const cx = x(at(S.t));
      return `<svg class="dg-tl dg-cvtl" viewBox="0 0 1000 ${H}" role="img" aria-label="${E(U('cvTimeline'))}">
        <defs><clipPath id="dgCvClip"><rect x="${X0 - 8}" y="0" width="${X1 - X0 + 16}" height="${H}"/></clipPath><pattern id="dgHatchC" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6"/></pattern></defs>
        ${lanes}${grid}<g clip-path="url(#dgCvClip)">${gaps}${V.reid.map(arcSvg).join('')}${V.detections.map(detSvg).join('')}</g>
        <line class="dg-cur" x1="${cx}" y1="${TOP - 4}" x2="${cx}" y2="${H - 22}"/><rect class="dg-cur-tag" x="${cx - 31}" y="${H - 21}" width="62" height="16" rx="4"/><text class="dg-cur-t" x="${cx}" y="${H - 9.5}">${hms(at(S.t))}</text></svg>`;
    }
    function planSvg() {
      const hot = hotList(), here = hot.filter(d => camOf(d.cam).level === S.level);
      return plan({ level: S.level, hot: hot.map(d => d.cam), marks: here.map(d => mark({ x: d.x, y: d.y, type: d.type, label: d.cam, cls: 'live' })).join('') });
    }
    const busy = () => new Set(hotList().map(d => camOf(d.cam).level));
    const nowHTML = () => { const h = hotList(); return h.length ? h.map(d => `<span class="dg-now-i"><b>${d.cam}</b>${E(L(d.text))}<small>${E(fill(U('quality'), { q: L(V.quality[d.q]) }))}</small></span>`).join('') : `<span class="dm-muted">${E(U('cvNothing'))}</span>`; };
    function frame(d) {
      const glyph = d.type === 'vehicle' ? '<path d="M6 30 L11 20 Q13 16 19 16 L40 16 Q46 16 49 21 L54 30 Z"/><circle cx="17" cy="31" r="4.5"/><circle cx="44" cy="31" r="4.5"/>' : '<circle cx="30" cy="11" r="6.5"/><path d="M18 38 C18 23 42 23 42 38 Z"/>';
      return `<figure class="dg-frame q-${d.q}"><svg viewBox="0 0 60 40" aria-hidden="true">${glyph}</svg><figcaption><b>${d.cam}</b> ${hms(tOf(d))}<small>${E(fill(U('quality'), { q: L(V.quality[d.q]) }))}</small></figcaption></figure>`;
    }
    function reidHTML() {
      return `${note(U('reidNote'), 'alert')}<ul class="kt-list dg-reids">${V.reid.map(r => {
        const a = det(r.a), b = det(r.b), k = S.reid[r.id], back = tOf(b) < tOf(a);
        return `<li class="${S.sel === r.id ? 'sel' : ''}${k ? ' done' : ''}">
          <b><button class="dg-pick" data-dgcv-sel="${r.id}" aria-pressed="${S.sel === r.id}"><span class="kt-id ai">${r.id}</span>${E(r.kind === 'vehicle' ? U('reidVehicle') : U('reidPerson'))}</button></b>
          <div class="dg-pair">${frame(a)}<span class="dg-pair-to" aria-hidden="true">${icon('arrow')}</span>${frame(b)}</div>
          <div class="dg-sim"><span>${E(U('similarity'))}</span><i><em style="width:${(r.sim * 100).toFixed(0)}%"></em></i><b>${r.sim.toFixed(2)}</b></div>
          <p>${E(L(r.text))}</p>
          ${back ? `<p class="dg-warn">${icon('clock')}<span>${E(U('reidOrder'))}</span></p>` : ''}
          ${S.released ? '' : acts(['same', 'not', 'unclear'].map(v => ({ key: 'dgcv-reid', val: v, id: r.id, label: v === 'same' ? U('reidSame') : v === 'not' ? U('reidNot') : U('reidUnclear'), on: k === v })), true)}
          ${k ? dec(k === 'same' ? U('reidDecSame') : k === 'not' ? U('reidDecNot') : U('reidDecUnclear')) : ''}</li>`; }).join('')}</ul>`;
    }
    function render() {
      const c = { s: 0, x: 0, i: 0, o: 0 };
      V.reid.forEach(r => { const k = S.reid[r.id]; if (k === 'same') c.s++; else if (k === 'not') c.x++; else if (k === 'unclear') c.i++; });
      c.o = V.recorders.filter(r => S.off[r.id] === 'accept').length;
      el.innerHTML = `<div class="dm dg-cv">
        <div class="dm-main">
          ${head('video', U('cvTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools"><span class="dg-lvseg">${levelSeg('dgcv-lv', S.level, busy())}</span>${seg('dgcv-win', V.windows.map(w => ({ id: w.id, label: w.name })), S.win, U('cvWindow'))}</div>
          <div class="dm-plan dg-cvplan" dir="ltr">${planSvg()}</div>
          <p class="dg-now" aria-live="polite">${nowHTML()}</p>
          <div class="dg-tlwrap" dir="ltr"><div class="dg-svgwrap">${tlSvg()}</div><div class="dg-scrub">${P.html()}</div></div>
          ${legend([['dg-lg-person', L(V.types.person)], ['dg-lg-vehicle', L(V.types.vehicle)], ['dg-lg-smoke', L(V.types.smoke)], ['dg-lg-view', L(V.types.view)], ['dg-lg-raw', U('lgRaw')], ['dg-lg-gap', U('lgGap')], ['dg-lg-arc', U('lgReid')]])}
        </div>
        <aside class="dm-side">
          ${box(U('reidTitle'), ['indication'], reidHTML())}
          ${box(U('offTitle'), ['indication'], offsetList(S, 'dgcv-off') + note(U('offNote'), 'clock'))}
          ${gate({ key: 'dgcv-gate', label: U('cvGate'), ready: ready(), wait: fill(U('cvGateWait'), { n: done(), t: total() }), done: S.released, doneText: fill(U('cvGateDone'), c) })}
        </aside>
      </div>`;
    }
    /* light update while playing or scrubbing: cursor, live detections, plan (it follows the action to another level when nothing is live on this one) */
    function update() {
      const svg = el.querySelector('.dg-cvtl'); if (!svg) return;
      const cx = x(at(S.t)), cur = svg.querySelector('.dg-cur');
      cur.setAttribute('x1', cx); cur.setAttribute('x2', cx); svg.querySelector('.dg-cur-tag').setAttribute('x', cx - 31);
      const ct = svg.querySelector('.dg-cur-t'); ct.setAttribute('x', cx); ct.textContent = hms(at(S.t));
      svg.querySelectorAll('[data-det]').forEach(g => g.classList.toggle('hot', live(det(g.getAttribute('data-det')), at(S.t))));
      const h = hotList();
      if (h.length && !h.some(d => camOf(d.cam).level === S.level)) S.level = camOf(h[0].cam).level;
      K.patch(el, '.dg-lvseg', levelSeg('dgcv-lv', S.level, busy()));
      K.patch(el, '.dg-cvplan', planSvg());
      K.patch(el, '.dg-now', nowHTML());
    }
    function focusDet(d) { if (!inWin(d)) S.win = V.windows.find(w => secs(d.at) + applied(d.cam) >= secs(w.from) - 60 && secs(d.at) + applied(d.cam) <= secs(w.to) + 60).id; S.t = clamp(Math.round((tOf(d) - t0()) / (t1() - t0()) * 1000), 0, 1000); S.level = camOf(d.cam).level; }
    ctx.on('click', '[data-dgcv-win]', (e, t) => { P.stop(); S.win = val(t, 'dgcv-win'); S.t = 0; K.keepFocus(el, render); });
    ctx.on('click', '[data-dgcv-lv]', (e, t) => { S.level = val(t, 'dgcv-lv'); K.keepFocus(el, render); });
    ctx.on('click', '[data-dgcv-sel]', (e, t) => { P.stop(); const id = val(t, 'dgcv-sel'); S.sel = S.sel === id ? null : id; if (S.sel) focusDet(det(V.reid.find(r => r.id === id).a)); K.keepFocus(el, render); });
    ctx.on('click', 'g[data-dgcv-det]', (e, t) => { P.stop(); focusDet(det(val(t, 'dgcv-det'))); K.keepFocus(el, render); });
    ctx.on('keydown', 'g[data-dgcv-det]', (e, t) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); P.stop(); focusDet(det(val(t, 'dgcv-det'))); K.keepFocus(el, render); } });
    ctx.on('click', '[data-dgcv-reid]', (e, t) => { if (!S.released) S.reid[val(t, 'id')] = val(t, 'dgcv-reid'); K.keepFocus(el, render); });
    ctx.on('click', '[data-dgcv-off]', (e, t) => { if (!S.released) S.off[val(t, 'id')] = val(t, 'dgcv-off'); K.keepFocus(el, render); });
    ctx.on('click', '[data-dgcv-gate]', () => { if (ready()) S.released = true; K.keepFocus(el, render); });
    ctx.cleanup(() => P.stop());
    render();
  });

  /* ================================================================== 03 FORENSIC LABORATORY FINDINGS */
  const lab = K.demo((el, ctx) => {
    const B = C().lab, H = B.hypotheses, MK = ['S', 'N', 'W'], SYM = { S: '+', N: '=', W: '−' };
    const S = { u: B.start, role: 'all', sel: 'LX-01', ovl: 'LX-05', draft: {}, why: {}, rec: {}, released: false };
    const ex = id => B.exhibits.find(x => x.id === id);
    const status = x => x.status[S.u];
    const validated = x => status(x) === 'validated';
    const samples = () => B.exhibits.filter(x => x.role === 'sample');
    const toRecord = () => samples().filter(validated);
    const pending = () => samples().filter(x => !validated(x));
    const ready = () => toRecord().length > 0 && toRecord().every(x => S.rec[x.id]);
    const canRecord = id => H.every(h => (S.draft[id] || {})[h.id]) && (S.why[id] || '').trim().length >= 10;
    const stIx = x => B.statuses.findIndex(s => s.id === status(x));
    const curve = (peaks, n = 120, w = 0.009) => Array.from({ length: n }, (_, i) => { const p = i / (n - 1); return 0.02 + peaks.reduce((a, [c, h]) => a + h * Math.exp(-((p - c) ** 2) / (2 * w * w)), 0); });
    const checksFor = id => B.checks.filter(c => c.exhibit === id && (S.draft[id] || {})[c.hyp] === c.mark);

    const steps = x => `<span class="dg-steps" title="${E(L(B.statuses[stIx(x)].name))}">${B.statuses.map((s, i) => `<i class="${i <= stIx(x) ? 'on' : ''}${i === 3 && i <= stIx(x) ? ' v' : ''}"></i>`).join('')}</span><span class="dg-st s-${status(x)}">${E(L(B.statuses[stIx(x)].name))}</span>`;
    function chrom(x) {
      const W = 600, Hh = 176, PL = 14, PR = 14, PT = 14, PB = 30, iw = W - PL - PR, ih = Hh - PT - PB, M = 1.12;
      const line = vs => vs.map((v, i) => `${(PL + i / (vs.length - 1) * iw).toFixed(1)},${(PT + ih - Math.min(v, M) / M * ih).toFixed(1)}`).join(' ');
      const vs = curve(x.peaks), r = S.ovl && S.ovl !== x.id && validated(ex(S.ovl)) ? curve(ex(S.ovl).peaks) : null;
      const bands = [[0, 0.28, U('rtLight')], [0.28, 0.6, U('rtMedium')], [0.6, 1, U('rtHeavy')]].map(([a, b, t], i) => `<rect class="dg-cband b${i}" x="${PL + a * iw}" y="${PT}" width="${(b - a) * iw}" height="${ih}"/><text class="dg-cbl" x="${PL + (a + b) / 2 * iw}" y="${Hh - 16}">${E(iso(t))}</text>`).join('');
      return `<svg class="dg-chrom" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${E(fill(U('labTraceOf'), { x: x.id }))}">${bands}
        <path class="dg-carea" d="M${PL},${PT + ih} L${line(vs).split(' ').join(' L')} L${PL + iw},${PT + ih} Z"/><polyline class="dg-cline" points="${line(vs)}"/>
        ${r ? `<polyline class="dg-cref" points="${line(r)}"/>` : ''}<line class="dg-caxis" x1="${PL}" y1="${PT + ih}" x2="${PL + iw}" y2="${PT + ih}"/>
        <text class="dg-cax" x="${PL + iw}" y="${Hh - 3}">${E(iso(U('rtAxis')))}</text></svg>`;
    }
    function tableHTML() {
      const rows = B.exhibits.filter(x => S.role === 'all' || x.role === S.role);
      return `<div class="dg-tablewrap wide"><table class="kt-table dg-lab"><thead><tr><th scope="col">${E(U('labExhibit'))}</th><th scope="col">${E(U('labStatus'))}</th><th scope="col">${E(U('labTrace'))}</th><th scope="col">${E(U('labResult'))}</th><th scope="col">${E(U('labRecordedCol'))}</th></tr></thead>
        <tbody>${rows.map(x => `<tr class="${S.sel === x.id ? 'sel' : ''}${validated(x) ? '' : ' held'}">
          <th scope="row"><button class="dg-rowbtn" data-lb-sel="${x.id}"><b class="dg-mono">${x.id}</b><span>${E(L(x.from))}</span><small>${E(L(B.roles[x.role]))}</small></button></th>
          <td>${steps(x)}</td>
          <td class="dg-spark">${validated(x) ? K.spark(curve(x.peaks, 60), { w: 120, h: 28, max: 1.12, min: 0 }) : `<span class="dg-held">${icon('lock')}<span>${E(U('labHeldShort'))}</span></span>`}</td>
          <td>${validated(x) ? `<b class="dg-cls">${E(L(B.classes[x.result]))}</b><span class="dg-ind">${icon('aispark')}${E(L(x.indication))}</span>` : `<span class="dm-muted">${E(U('labHeld'))}</span>`}</td>
          <td>${x.role !== 'sample' ? `<span class="dm-muted">${E(U('labRefOnly'))}</span>` : S.rec[x.id] ? `<span class="dg-recd">${icon('badge')}${H.map(h => `<i class="dg-m m-${S.rec[x.id].marks[h.id]}">${SYM[S.rec[x.id].marks[h.id]]}</i>`).join('')}</span>` : validated(x) ? `<span class="dg-todo">${E(U('labToRecord'))}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function detailHTML() {
      const x = ex(S.sel), hist = B.updates.slice(0, S.u + 1).map((u, i) => `<li><small>${E(L(u.date))}</small><b>${E(L(B.statuses.find(s => s.id === x.status[i]).name))}</b></li>`).join('');
      const refs = B.exhibits.filter(r => r.role !== 'sample' && r.id !== x.id);
      return `<div class="dm-box dg-detail"><h6><span>${E(x.id + ' · ' + L(x.from))}</span><small>${E(L(B.roles[x.role]))}</small></h6>
        ${validated(x) ? `<div class="dg-chromwrap" dir="ltr">${chrom(x)}</div>
          <div class="dm-tools"><span class="dg-ovl-l">${E(U('labOverlay'))}</span>${seg('lb-ovl', [{ id: '', label: U('labNone') }, ...refs.filter(validated).map(r => ({ id: r.id, label: r.id }))], S.ovl && S.ovl !== x.id ? S.ovl : '', U('labOverlay'))}</div>
          <p class="dg-res"><span>${E(U('labResultLab'))}</span><b>${E(L(B.classes[x.result]))}</b></p>
          <p class="dg-res ind"><span>${E(U('labPattern'))}</span><b>${E(L(x.indication))}</b>${pill(U('indicationShort'), 'ai')}</p>
          ${note(L(x.caution), 'alert')}`
          : `<p class="dg-heldbig">${icon('lock')}<span>${E(U('labHeldLong'))}</span></p>`}
        <p class="dm-sub">${E(U('labHistory'))}</p><ul class="dg-hist">${hist}</ul></div>`;
    }
    function recordHTML() {
      const x = ex(S.sel);
      if (x.role !== 'sample') return `<p class="dm-muted">${E(U('labRefText'))}</p>`;
      if (!validated(x)) return `<p class="dm-muted">${icon('lock')} ${E(U('labNotYet'))}</p>`;
      const r = S.rec[x.id];
      if (r) return `<p class="dg-recx"><b class="dg-mono">${x.id}</b>${E(L(B.classes[x.result]))}</p>${dec(fill(U('labRecorded'), { list: H.map(h => `${h.id} ${L(B.marks[r.marks[h.id]])}`).join(', ') }))}<p class="dg-why2">${E(U('labReason'))}: ${E(r.why)}</p>${S.released ? '' : `<button class="btn btn-ghost btn-sm" data-lb-revise data-id="${x.id}">${E(U('labRevise'))}</button>`}`;
      const d = S.draft[x.id] || {};
      return `<p class="dg-recx"><b class="dg-mono">${x.id}</b>${E(L(B.classes[x.result]))}</p>
        ${H.map(h => `<div class="dg-hrow"><p><b>${h.id}</b><span>${E(L(h.text))}</span><small>${E(L(B.classesH[h.cls]))}</small></p>${acts(MK.map(m => ({ key: 'lb-mark', val: m, id: `${x.id}|${h.id}`, label: `${SYM[m]} ${L(B.marks[m])}`, on: d[h.id] === m })))}</div>`).join('')}
        ${checksFor(x.id).map(c => `<p class="dg-warn">${icon('alert')}<span>${E(L(c.text))}</span></p>`).join('')}
        <label class="mx-field"><span>${E(U('labReason'))}</span><textarea data-lb-why data-id="${x.id}" rows="3" placeholder="${E(U('labReasonHint'))}">${E(S.why[x.id] || '')}</textarea></label>
        <div class="dg-recbar"><button class="btn btn-primary btn-sm" data-lb-record data-id="${x.id}" ${canRecord(x.id) ? '' : 'disabled'}>${icon('badge')} ${E(U('labRecord'))}</button><small class="dm-muted"${canRecord(x.id) ? ' hidden' : ''}>${E(U('labRecordNeed'))}</small></div>`;
    }
    function registerHTML() {
      return `<table class="dg-reg"><thead><tr><th scope="col"></th>${H.map(h => `<th scope="col">${h.id}<small>${E(L(B.classesH[h.cls]))}</small></th>`).join('')}</tr></thead>
        <tbody>${samples().map(x => `<tr class="${validated(x) ? '' : 'pend'}"><th scope="row">${x.id}</th>${H.map(h => { const m = S.rec[x.id] && S.rec[x.id].marks[h.id]; return `<td><i class="dg-m m-${m || 'x'}">${m ? SYM[m] : validated(x) ? '·' : '…'}</i></td>`; }).join('')}</tr>`).join('')}</tbody></table>
        <p class="mx-key">${MK.map(m => `<span><i class="dg-m m-${m}">${SYM[m]}</i>${E(L(B.marks[m]))}</span>`).join('')}<span><i class="dg-m m-x">…</i>${E(U('labPendingKey'))}</span></p>
        <ol class="dg-hyps">${H.map(h => `<li><b>${h.id}</b><span>${E(L(h.text))}</span></li>`).join('')}</ol>`;
    }
    function render() {
      const lab3 = B.laboratory, u = B.updates[S.u], last = S.u >= B.updates.length - 1;
      el.innerHTML = `<div class="dm dg-lb">
        <div class="dm-main">
          ${head('lab', U('labTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">
            ${seg('lb-role', [{ id: 'all', label: U('labAll') }, ...Object.keys(B.roles).map(k => ({ id: k, label: B.roles[k] }))], S.role, U('labExhibit'))}
            <div class="dg-update"><span>${E(fill(U('labUpdate'), { n: S.u + 1, t: B.updates.length }))}<b>${E(L(u.date))}</b></span><button class="btn btn-ghost btn-sm" data-lb-next ${last ? 'disabled' : ''}>${icon('next')} ${E(U('labNext'))}</button></div>
          </div>
          <p class="dg-hint">${E(U('labNextHint'))}</p>
          ${tableHTML()}
          ${detailHTML()}
        </div>
        <aside class="dm-side">
          ${box(U('labScope'), [], `<p class="dg-kv"><span>${E(L(lab3.name))}</span><b>${lab3.accreditation}</b><small>${lab3.certificate}</small></p>
            <p class="dg-kv"><span>${E(U('labMethod'))}</span><b>${E(L(B.method))}</b></p>
            <ul class="dg-cats sc">${lab3.scope.map(s => `<li class="${s.in ? 'in' : 'out'}">${icon(s.in ? 'check' : 'close')}<span>${E(L(s.text))}</span><b>${E(s.in ? U('labInScope') : U('labOutScope'))}</b></li>`).join('')}</ul>`)}
          ${box(U('labRecordTitle'), ['decision'], `<div class="dg-recbody">${recordHTML()}</div>${note(U('labFuel'), 'alert')}`)}
          ${box(U('labRegister'), ['decision'], registerHTML())}
          ${gate({ key: 'lb-gate', label: U('labGate'), ready: ready(), wait: toRecord().length ? fill(U('labGateWait'), { n: toRecord().filter(x => S.rec[x.id]).length, t: toRecord().length }) : U('labGateNone'), done: S.released, doneText: fill(U('labGateDone'), { n: toRecord().length, p: pending().length }) })}
        </aside>
      </div>`;
    }
    ctx.on('click', '[data-lb-role]', (e, t) => { S.role = val(t, 'lb-role'); K.keepFocus(el, render); });
    ctx.on('click', '[data-lb-next]', () => { if (S.u < B.updates.length - 1 && !S.released) S.u += 1; K.keepFocus(el, render); });
    ctx.on('click', '[data-lb-sel]', (e, t) => { S.sel = val(t, 'lb-sel'); K.keepFocus(el, render); });
    ctx.on('click', '[data-lb-ovl]', (e, t) => { S.ovl = val(t, 'lb-ovl'); K.keepFocus(el, render); });
    ctx.on('click', '[data-lb-mark]', (e, t) => { const [x, h] = val(t, 'id').split('|'); if (!S.released) S.draft[x] = { ...(S.draft[x] || {}), [h]: val(t, 'lb-mark') }; K.keepFocus(el, render); });
    ctx.on('input', '[data-lb-why]', (e, t) => { if (!S.released) S.why[val(t, 'id')] = t.value; const ok = canRecord(val(t, 'id')), b = el.querySelector('[data-lb-record]'), hint = el.querySelector('.dg-recbar small'); if (b) b.disabled = !ok; if (hint) hint.hidden = ok; });
    ctx.on('click', '[data-lb-record]', (e, t) => { const x = val(t, 'id'); if (!S.released && canRecord(x)) S.rec[x] = { marks: { ...S.draft[x] }, why: S.why[x].trim() }; K.keepFocus(el, render); });
    ctx.on('click', '[data-lb-revise]', (e, t) => { if (!S.released) delete S.rec[val(t, 'id')]; K.keepFocus(el, render); });
    ctx.on('click', '[data-lb-gate]', () => { if (ready()) S.released = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 04 EVIDENCE TIMELINE RECONSTRUCTION */
  const timeline = K.demo((el, ctx) => {
    const TL = C().timeline, V = C().cctv, X = C().extraction;
    const S = { win: TL.start, t: 0, sel: 't6', level: 'L3', off: {}, follow: {}, released: false };
    const win = () => TL.windows.find(w => w.id === S.win);
    const t0 = () => secs(win().from), t1 = () => secs(win().to);
    const at = v => t0() + v / 1000 * (t1() - t0());
    const applied = cam => (S.off[recOf(cam).id] === 'accept' ? recOf(cam).offset : 0);
    const laneOfCam = cam => TL.lanes.find(l => (l.cams || []).includes(cam)).id;
    function events() {
      const phone = TL.phone.map(id => X.artefacts.find(a => a.id === id)).map(a => ({ id: a.id, lane: 'phone', at: a.at, t: secs(a.at), unc: a.unc, text: a.text }));
      const cctv = V.detections.map(d => { const r = recOf(d.cam), adj = S.off[r.id] === 'accept'; return { id: d.id, lane: laneOfCam(d.cam), at: d.at, t: secs(d.at) + applied(d.cam), dur: d.dur, unc: adj ? r.unc : null, adj, shifted: adj && r.offset !== 0, cam: d.cam, type: d.type, text: d.text, level: camOf(d.cam).level, x: d.x, y: d.y }; });
      const rest = TL.events.map(e => ({ ...e, t: secs(e.at) }));
      return [...phone, ...cctv, ...rest];
    }
    const evById = (id, ev = events()) => ev.find(e => e.id === id);
    const near = (e, t) => t >= e.t - 20 && t <= e.t + (e.dur || 0) + 20;
    const total = () => V.recorders.length + TL.flags.length;
    const done = () => V.recorders.filter(r => S.off[r.id]).length + TL.flags.filter(f => S.follow[f.id]).length;
    const ready = () => done() === total();
    const X0 = 178, X1 = 984, TOP = 34, LH = 34, H = TOP + TL.lanes.length * LH + 30;
    const x = t => X0 + (t - t0()) / (t1() - t0()) * (X1 - X0);
    const laneY = id => TOP + TL.lanes.findIndex(l => l.id === id) * LH + LH / 2;
    const P = K.player(el, ctx, { key: 'dgtlp', min: 0, max: 1000, step: 1, rate: 2, interval: 60, get: () => S.t, set: v => { S.t = v; update(); }, label: U('cursor'), out: v => hms(at(v)) });

    function evSvg(e) {
      const y = laneY(e.lane), xx = x(e.t), pps = (X1 - X0) / (t1() - t0()), sel = S.sel === e.id, raw = e.cam && !e.adj;
      const band = e.unc && e.unc * pps * 2 >= 3 ? `<rect class="dg-band" x="${x(e.t - e.unc)}" y="${y - 6}" width="${x(e.t + e.unc) - x(e.t - e.unc)}" height="12" rx="6"/>` : '';
      const ghost = e.shifted ? `<circle class="dg-ghost" cx="${x(secs(e.at))}" cy="${y}" r="4"/><path class="dg-shift" d="M${x(secs(e.at))} ${y}H${xx}"/>` : '';
      const shape = e.dur ? `<rect x="${xx}" y="${y - 5}" width="${Math.max(8, x(e.t + e.dur) - xx)}" height="10" rx="5"/>` : `<circle cx="${xx}" cy="${y}" r="${sel ? 7 : 5.5}"/>`;
      return `${ghost}${band}<g class="dg-ev l-${e.lane}${raw ? ' raw' : ''}${sel ? ' sel' : ''}${e.t <= at(S.t) ? ' past' : ''}" data-ev="${e.id}" data-dgtl-ev="${e.id}" role="button" tabindex="0" aria-label="${E(hms(e.t) + ' ' + L(e.text))}"><title>${E(hms(e.t) + ' · ' + L(e.text))}</title>${shape}</g>`;
    }
    function tlSvg() {
      const ev = events(), len = t1() - t0(), step = tickStep(len);
      let grid = '';
      for (let t = Math.ceil(t0() / step) * step; t <= t1(); t += step) grid += `<line class="dg-grid" x1="${x(t)}" y1="${TOP - 4}" x2="${x(t)}" y2="${H - 24}"/><text class="dg-tick" x="${x(t)}" y="${TOP - 12}">${hms(t).slice(0, 5)}</text>`;
      const lanes = TL.lanes.map((l, i) => `<rect class="dg-tlrow${i % 2 ? ' alt' : ''}" x="0" y="${TOP + i * LH}" width="1000" height="${LH}"/><text class="dg-tllane" x="12" y="${TOP + i * LH + LH / 2 + 4}">${E(iso(L(l.name)))}</text>`).join('');
      const gaps = TL.flags.filter(f => f.type === 'gap').map(f => {
        let a, b; if (f.gap) { const g = V.gaps.find(z => z.id === f.gap); a = secs(g.from) + applied(g.cam); b = secs(g.to) + applied(g.cam); } else { a = secs(f.from); b = secs(f.to); }
        const y = laneY(f.lane); return `<rect class="dg-gap" fill="url(#dgHatchT)" x="${x(a)}" y="${y - 11}" width="${x(b) - x(a)}" height="22"><title>${E(L(f.title))}</title></rect>`;
      }).join('');
      const links = TL.flags.filter(f => f.events).map(f => {
        const [a, b] = f.events.map(id => evById(id, ev)), bx = b.dur ? clamp(a.t, b.t, b.t + b.dur) : b.t;
        return `<path class="dg-flink f-${f.type}" d="M${x(a.t)} ${laneY(a.lane)} L${x(bx)} ${laneY(b.lane)}"/>`;
      }).join('');
      const cx = x(at(S.t));
      return `<svg class="dg-tl dg-tltl" viewBox="0 0 1000 ${H}" role="img" aria-label="${E(U('tlTitle'))}">
        <defs><clipPath id="dgTlClip"><rect x="${X0 - 8}" y="0" width="${X1 - X0 + 16}" height="${H}"/></clipPath><pattern id="dgHatchT" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6"/></pattern></defs>
        ${lanes}${grid}<g clip-path="url(#dgTlClip)">${gaps}${links}${ev.map(evSvg).join('')}</g>
        <line class="dg-cur" x1="${cx}" y1="${TOP - 4}" x2="${cx}" y2="${H - 22}"/><rect class="dg-cur-tag" x="${cx - 31}" y="${H - 21}" width="62" height="16" rx="4"/><text class="dg-cur-t" x="${cx}" y="${H - 9.5}">${hms(at(S.t))}</text></svg>`;
    }
    /* what is where at the cursor: Vehicle V-7 in its bay, and anything on camera or at the barrier */
    function scene(t) {
      const ev = events(), d11 = evById('d11', ev), d14 = evById('d14', ev), t5 = evById('t5', ev), t7 = evById('t7', ev), b = fireBay();
      const marks = [], hot = new Set(), levels = new Set();
      if (t >= d11.t) marks.push({ level: 'L3', x: b.cx, y: b.cy, type: 'vehicle', label: 'V-7', cls: t >= d14.t ? 'fire' : t >= t5.t && t <= t7.t + 10 ? 'alarm' : 'parked' });
      if (t >= d14.t) marks.push({ level: 'L3', x: b.cx, y: b.cy - 2, type: 'smoke', label: '', cls: 'live' });
      ev.filter(e => e.level && e.lane !== 'vehicle' && near(e, t)).sort((p, q) => q.t - p.t).forEach(e => {
        marks.push({ level: e.level, x: e.x, y: e.y, type: e.type || 'site', label: e.cam || hms(e.t).slice(0, 5), cls: 'live', t: e.t });
        if (e.cam) hot.add(e.cam); levels.add(e.level);
      });
      return { marks, hot, levels };
    }
    function planSvg() {
      const sc = scene(at(S.t));
      return plan({ level: S.level, hot: [...sc.hot], marks: sc.marks.filter(m => m.level === S.level).map(mark).join('') });
    }
    const lane = id => TL.lanes.find(l => l.id === id);
    function nowHTML() {
      const t = at(S.t), ev = events().filter(e => near(e, t));
      return ev.length ? ev.map(e => `<span class="dg-now-i l-${e.lane}"><b>${hms(e.t)}</b>${E(L(e.text))}<small>${E(e.cam ? e.cam + ' · ' + L(camOf(e.cam).short) : L(lane(e.lane).name))}</small></span>`).join('') : `<span class="dm-muted">${E(U('tlNothing'))}</span>`;
    }
    function detailHTML() {
      const e = evById(S.sel); if (!e) return `<p class="dm-muted">${E(U('tlSelect'))}</p>`;
      const clock = e.cam ? recOf(e.cam) : TL.clocks.find(c => c.id === e.lane) || TL.clocks.find(c => c.id === 'phone');
      const src = e.cam ? `${e.cam} · ${L(camOf(e.cam).name)}` : L(lane(e.lane).name);
      return `<p class="dg-dtime"><b>${hms(e.t)}</b>${e.shifted ? `<small>${E(U('tlOriginal'))} ${e.at}</small>` : ''}${e.unc ? `<small>${q('± ' + num(e.unc) + ' s')}</small>` : ''}${e.dur ? `<small>${E(fill(U('tlFor'), { d: q(span(e.dur).slice(1)) }))}</small>` : ''}</p>
        <p>${E(L(e.text))}</p>
        <p class="dg-kv"><span>${E(U('tlSource'))}</span><b>${E(src)}</b></p>
        <p class="dg-kv"><span>${E(U('tlClock'))}</span><b>${E(L(clock.name))}</b><small>${E(e.cam ? (e.adj ? fill(U('tlApplied'), { o: q(span(clock.offset)) }) : U('tlNotApplied')) : L(clock.text))}</small></p>`;
    }
    function flagsHTML() {
      return `<ul class="kt-list dg-flags">${TL.flags.map(f => `<li class="dg-flag f-${f.type}${S.follow[f.id] ? ' done' : ''}">
        <b>${pill(f.type === 'conflict' ? U('tlConflict') : f.type === 'gap' ? U('tlGap') : U('tlPattern'), f.type === 'conflict' ? 'warn' : f.type === 'gap' ? 'stop' : 'ai')}<button class="dg-link" data-dgtl-flag="${f.id}">${E(L(f.title))}</button></b>
        <p>${E(L(f.text))}</p>
        ${S.released ? '' : `<p class="dm-sub">${E(U('tlFollow'))}</p>${acts(f.follow.map(o => ({ key: 'dgtl-follow', val: o.id, id: f.id, label: L(o.text), on: S.follow[f.id] === o.id })), true)}`}
        ${S.follow[f.id] ? dec(fill(U('tlFollowed'), { x: L(f.follow.find(o => o.id === S.follow[f.id]).text) })) : ''}</li>`).join('')}</ul>`;
    }
    function render() {
      const sc = scene(at(S.t));
      el.innerHTML = `<div class="dm dm-tl dg-tlx">
        ${head('clock', U('tlTitle'), ['synthetic', 'indication'])}
        <div class="dm-tools"><span class="dg-tlwin">${E(U('tlWindow'))}</span>${seg('dgtl-win', TL.windows.map(w => ({ id: w.id, label: w.name })), S.win, U('tlWindow'))}
          ${legend([['dg-lg-band', U('lgBand')], ['dg-lg-raw', U('lgRaw')], ['dg-lg-gap', U('lgGap')], ['dg-lg-conf', U('lgConflict')]])}</div>
        <div class="dg-tlwrap" dir="ltr"><div class="dg-svgwrap">${tlSvg()}</div><div class="dg-scrub">${P.html()}</div></div>
        <div class="dg-tlgrid">
          <div class="dm-box dg-tlplan"><h6><span>${E(U('tlPlan'))}</span><span class="dg-lvseg">${levelSeg('dgtl-lv', S.level, sc.levels)}</span></h6>
            <div class="dm-plan dg-tlplanbox" dir="ltr">${planSvg()}</div>
            <p class="dg-now" aria-live="polite">${nowHTML()}</p>
            ${legend([['dg-lg-v7', U('lgV7')], ['dg-lg-alarm', U('lgAlarm')], ['dg-lg-fire', U('lgFire')], ['dg-lg-fov', U('lgFov')]])}</div>
          <div class="dg-tlmid">
            <div class="dm-box"><h6><span>${E(U('tlDetail'))}</span></h6><div class="dg-detail2" aria-live="polite">${detailHTML()}</div></div>
            ${box(U('tlClocks'), ['indication'], `${offsetList(S, 'dgtl-off')}<ul class="dg-clocks">${TL.clocks.map(c => `<li><b>${E(L(c.name))}</b><span>${E(L(c.text))}</span></li>`).join('')}</ul>${note(U('offNote'), 'clock')}`)}
          </div>
          ${box(U('tlFlags'), ['indication'], flagsHTML(), 'dg-tlflags')}
        </div>
        ${gate({ key: 'dgtl-gate', label: U('tlGate'), ready: ready(), wait: fill(U('tlGateWait'), { n: done(), t: total() }), done: S.released, doneText: fill(U('tlGateDone'), { o: V.recorders.filter(r => S.off[r.id] === 'accept').length, f: TL.flags.length }) })}
      </div>`;
    }
    function update() {
      const svg = el.querySelector('.dg-tltl'); if (!svg) return;
      const t = at(S.t), cx = x(t), cur = svg.querySelector('.dg-cur');
      cur.setAttribute('x1', cx); cur.setAttribute('x2', cx); svg.querySelector('.dg-cur-tag').setAttribute('x', cx - 31);
      const ct = svg.querySelector('.dg-cur-t'); ct.setAttribute('x', cx); ct.textContent = hms(t);
      const ev = events(); svg.querySelectorAll('[data-ev]').forEach(g => { const e = evById(g.getAttribute('data-ev'), ev); g.classList.toggle('past', e.t <= t); });
      const sc = scene(t), lead = sc.marks.find(m => m.t != null);
      if (lead && !sc.marks.some(m => m.t != null && m.level === S.level)) S.level = lead.level;
      K.patch(el, '.dg-lvseg', levelSeg('dgtl-lv', S.level, sc.levels));
      K.patch(el, '.dg-tlplanbox', planSvg());
      K.patch(el, '.dg-now', nowHTML());
    }
    function show(id) { const e = evById(id); if (!e) return; S.sel = id; if (e.t < t0() || e.t > t1()) S.win = (TL.windows.find(w => e.t >= secs(w.from) && e.t <= secs(w.to)) || win()).id; S.t = clamp(Math.round((e.t - t0()) / (t1() - t0()) * 1000), 0, 1000); if (e.level) S.level = e.level; }
    ctx.on('click', '[data-dgtl-win]', (e, t) => { P.stop(); S.win = val(t, 'dgtl-win'); S.t = 0; K.keepFocus(el, render); });
    ctx.on('click', '[data-dgtl-lv]', (e, t) => { S.level = val(t, 'dgtl-lv'); K.keepFocus(el, render); });
    ctx.on('click', 'g[data-dgtl-ev]', (e, t) => { P.stop(); show(val(t, 'dgtl-ev')); K.keepFocus(el, render); });
    ctx.on('keydown', 'g[data-dgtl-ev]', (e, t) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); P.stop(); show(val(t, 'dgtl-ev')); K.keepFocus(el, render); } });
    ctx.on('click', '[data-dgtl-flag]', (e, t) => { P.stop(); const f = TL.flags.find(z => z.id === val(t, 'dgtl-flag')); show(f.events ? f.events[0] : f.id === 'phone-gap' ? 'A20' : 'd14'); K.keepFocus(el, render); });
    ctx.on('click', '[data-dgtl-off]', (e, t) => { if (!S.released) S.off[val(t, 'id')] = val(t, 'dgtl-off'); K.keepFocus(el, render); });
    ctx.on('click', '[data-dgtl-follow]', (e, t) => { if (!S.released) S.follow[val(t, 'id')] = val(t, 'dgtl-follow'); K.keepFocus(el, render); });
    ctx.on('click', '[data-dgtl-gate]', () => { if (ready()) S.released = true; K.keepFocus(el, render); });
    ctx.cleanup(() => P.stop());
    S.t = clamp(Math.round((secs('01:19:40') - t0()) / (t1() - t0()) * 1000), 0, 1000);
    render();
  });

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['digital-forensics'] = { extraction, cctv, lab, timeline };
})();
