'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 01, EMERGENCY RESPONSE

   Four live demonstrations, one per use case, on the synthetic incident FI-2291
   (cases/fi-2291.js) in the training district (cases/district.js). Built on the shared kit
   (demos/kit.js); strings come from content/emergency-response.js.
     command      incident command: the site plan over 40 minutes, hazards on record, the fire's
                  spread and the smoke plume, indications as conditions change, and the
                  commander's exclusion zone, tactical mode and answers, logged with times
     coverage     resource optimisation: the district's cover while appliances are committed,
                  three move-up options compared, the weighting made visible, and the
                  dispatcher's choice and confirmation
     performance  response time analytics: twelve months of call handling, turnout and travel by
                  station against an illustrative target, flagged patterns and outlying incidents
                  with the station manager's decisions
     telemetry    fireground monitoring: roof temperature, radiant heat and gas readings with a
                  sensor gap, breathing apparatus crews and their air, and alerts the commander
                  answers (withdrawal is never automatic)

   Every analytic output is labelled as an indication; every choice is a person's and is
   labelled as a decision. Nothing is stored: decisions last for the session on screen only.
   API: FAIN_DEMOS['emergency-response'][name].mount(element) returns { destroy }.
   ===================================================================== */
(function () {
  const ID = 'emergency-response';
  const K = window.FAIN_KIT, U = K.strings(ID), C = () => K.caseOf(ID);
  const { L, E, iso, fill, icon, kind, head, seg, acts, dec, note, box, gate, legend, pill, num, pct, val } = K;
  /* keep a number with its unit together inside an Arabic sentence */
  const q = s => '\u2066' + s + '\u2069';

  const mins = m => fill(U('minute'), { m: Math.floor(m) });
  const clock = m => {
    const [h, mm] = C().clock.arrival.split(':').map(Number), t = (h * 60 + mm + Math.floor(m)) % 1440;
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  const lerp = (a, b, f) => a + (b - a) * f;
  /* the value of a series [[t, v], ...] at time t, or null inside a gap */
  const valueAt = (s, t) => {
    if (s.gap && t > s.gap[0] && t < s.gap[1]) return null;
    const p = s.points; if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
    return p[p.length - 1][1];
  };
  /* a segmented control for one row of a table: buttons carry data-<key>="<option>" and data-id="<row>" */
  const segId = (key, id, opts, cur) => `<div class="dm-seg er-rowseg" role="group">${opts.map(o => `<button data-${key}="${E(o.id)}" data-id="${E(id)}" aria-pressed="${o.id === cur}" class="${o.id === cur ? 'on' : ''}">${E(L(o.label))}</button>`).join('')}</div>`;
  const listOr = (items, empty) => (items.length ? `<ul class="kt-list">${items.join('')}</ul>` : `<p class="dm-muted">${E(empty)}</p>`);

  /* ================================================================== 1. INCIDENT COMMAND */
  const command = K.demo((el, ctx) => {
    const S = { t: 0, zone: null, mode: null, answers: {}, log: [] };
    const k = C(), site = k.site;

    function fireAt(t) {
      const F = k.fire; if (t <= F[0].t) return F[0];
      for (let i = 1; i < F.length; i++) if (t <= F[i].t) {
        const a = F[i - 1], b = F[i], f = (t - a.t) / (b.t - a.t);
        return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) };
      }
      return F[F.length - 1];
    }
    const distTo = (p, r) => Math.hypot(Math.max(r.x - p.x, 0, p.x - (r.x + r.w)), Math.max(r.y - p.y, 0, p.y - (r.y + r.h)));
    const hazard = id => site.hazards.find(h => h.id === id);
    const visible = () => k.indications.filter(i => i.at <= S.t);
    const suggested = () => (k.indications.find(i => i.zone && i.at <= S.t) || {}).zone;

    function plan() {
      const f = fireAt(S.t), lpg = hazard('lpg'), cx = f.x + f.w / 2, cy = f.y + f.h / 2;
      const grow = Math.max(0, Math.min(1, (S.t - 14) / 10)), len = 120 + 260 * grow;
      const plume = S.t >= 14 ? `<polygon class="er-plume" style="opacity:${(0.25 + 0.55 * grow).toFixed(2)}" points="${cx},${cy} ${cx + 0.707 * len + 0.707 * 70 * grow + 30},${cy + 0.707 * len - 0.707 * 70 * grow - 30} ${cx + 0.707 * len - 0.707 * 70 * grow - 30},${cy + 0.707 * len + 0.707 * 70 * grow + 30}"/>` : '';
      const sug = suggested();
      const zone = S.zone ? `<circle class="er-zone" cx="${lpg.x}" cy="${lpg.y}" r="${S.zone}"/><text class="er-zone-l" x="${lpg.x}" y="${Math.max(16, lpg.y - S.zone + 16)}">${E(iso(fill(U('zoneM'), { m: S.zone })))}</text>`
        : sug ? `<circle class="er-zone sug" cx="${lpg.x}" cy="${lpg.y}" r="${sug}"/><text class="er-zone-l sug" x="${lpg.x}" y="${Math.max(16, lpg.y - sug + 16)}">${E(iso(fill(U('zoneSuggested'), { m: sug })))}</text>` : '';
      const bld = site.buildings.map(b => `<g class="er-b r-${b.role}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3"/></g>`).join('');
      const names = site.buildings.map(b => `<text class="er-bl" x="${b.label === 'above' ? b.x + b.w : b.x + 7}" y="${b.label === 'above' ? b.y - 7 : b.y + 15}"${b.label === 'above' ? ' text-anchor="end"' : ''}>${E(iso(L(b.name)))}</text>`).join('');
      const hz = site.hazards.map(h => {
        const hot = distTo(h, f) < 40;
        return `<g class="er-hz${hot ? ' hot' : ''}" transform="translate(${h.x} ${h.y})"><title>${E(L(h.name))}</title><path d="M0 -10 L10 0 L0 10 L-10 0Z"/><text class="er-hz-i" y="3.6">!</text><text class="er-hz-l" x="13" y="4">${E(iso(L(h.short)))}</text></g>`;
      }).join('');
      const hy = site.hydrants.map(h => `<g class="er-hy" transform="translate(${h.x} ${h.y})"><circle r="4.5"/><text x="7" y="3.5">${E(h.id)}</text></g>`).join('');
      const sides = site.sides.map(s => `<g class="er-side" transform="translate(${s.x} ${s.y})"><title>${E(L(s.name))}</title><circle r="7.5"/><text y="3.5">${E(s.id)}</text></g>`).join('');
      const units = k.units.filter(u => u.at <= S.t).map(u => `<g class="er-unit t-${u.type}" transform="translate(${u.x} ${u.y})"><title>${E(L(k.unitTypes[u.type]))}</title><rect x="-16" y="-9" width="32" height="18" rx="4"/><text y="4">${E(u.id)}</text></g>`).join('');
      return `<svg class="er-site" viewBox="0 0 600 380" role="img" aria-label="${E(U('sitePlan'))}">
        <defs><radialGradient id="erFireG"><stop offset="0" stop-color="#FFD27A"/><stop offset=".55" stop-color="#FF7A3D"/><stop offset="1" stop-color="#E5482B" stop-opacity=".75"/></radialGradient>
          <filter id="erBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>
        <rect class="er-ground" width="600" height="380"/>
        <rect class="er-road" x="0" y="346" width="600" height="22"/><text class="er-road-l" x="14" y="361">${E(iso(L(site.road.name)))}</text>
        <rect class="er-lot" x="84" y="64" width="506" height="276" rx="6"/>
        ${plume}${zone}${bld}
        <rect class="er-fire-glow" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" filter="url(#erBlur)"/>
        <rect class="er-fire" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="4"/>
        ${names}${hy}${sides}${hz}${units}
        <g class="er-wind" transform="translate(548 34)"><circle r="20"/><path d="M-9 -9 L9 9 M9 9 L1 8 M9 9 L8 1"/><text y="34">${E(site.wind.kmh + ' km/h')}</text></g>
      </svg>`;
    }
    const unitsHTML = () => `<div class="er-units"><span class="dm-sub">${E(U('unitsOn'))}</span>${k.units.map(u => u.at <= S.t
      ? `<span class="er-chip on">${E(u.id)}<small>${E(L(k.unitTypes[u.type]))}</small></span>`
      : `<span class="er-chip">${E(u.id)}<small>${E(fill(U('unitsDue'), { t: mins(u.at) }))}</small></span>`).join('')}</div>`;
    const dist = () => fill(U('distLpg'), { m: Math.round(distTo(hazard('lpg'), fireAt(S.t)) / 5) * 5 });

    function alertsHTML() {
      const items = visible().slice().reverse().map(i => {
        const ans = S.answers[i.id], opt = ans && i.options.find(o => o.id === ans);
        const extra = i.id === 'hazards' ? `<p class="er-tags">${pill(U('staleRecord'), 'warn')}</p>` : i.id === 'cylinders' ? `<p class="er-tags">${pill(dist(), 'stop')}</p>` : '';
        return `<li class="${ans ? 'done' : ''}"><b><span class="kt-id ai">${E(mins(i.at))}</span>${E(L(i.title))}</b><p>${E(L(i.text))}</p>${extra}<p class="er-basis">${E(fill(U('basis'), { b: L(i.basis) }))}</p>
          ${i.options ? acts(i.options.map(o => ({ key: 'er-ans', val: o.id, id: i.id, label: L(o.text), on: ans === o.id })), true) : ''}${opt ? dec(L(opt.text)) : ''}</li>`;
      });
      return listOr(items, U('alertsNone'));
    }
    function decisionsHTML() {
      const sug = suggested();
      return `<div class="er-field"><span>${E(U('zoneLabel'))}</span>${seg('er-zone', k.zones.map(z => ({ id: String(z), label: z ? fill(U('zoneM'), { m: z }) : U('zoneNone') })), S.zone == null ? '' : String(S.zone), U('zoneLabel'))}${sug ? pill(fill(U('zoneSuggested'), { m: sug }), 'ai') : ''}</div>
        <div class="er-field"><span>${E(U('modeLabel'))}</span>${seg('er-mode', k.modes.map(m => ({ id: m.id, label: m.name })), S.mode || '', U('modeLabel'))}</div>
        ${note(U('cmdNote'))}`;
    }
    function logHTML() {
      const text = e => e.k === 'zone' ? fill(U('logZone'), { z: e.v ? fill(U('zoneM'), { m: e.v }) : U('zoneNone') })
        : e.k === 'mode' ? fill(U('logMode'), { m: L(k.modes.find(m => m.id === e.v).name) })
          : (i => fill(U('logAnswer'), { a: L(i.title), o: L(i.options.find(o => o.id === e.v).text) }))(k.indications.find(i => i.id === e.id));
      return S.log.length ? `<ol class="er-log">${S.log.map(e => `<li><span class="kt-id">${E(clock(e.t))}</span><span>${E(text(e))}</span></li>`).join('')}</ol>` : `<p class="dm-muted">${E(U('logEmpty'))}</p>`;
    }

    let sig = '';
    const sigNow = () => visible().map(i => i.id).join();
    const P = K.player(el, ctx, {
      key: 'er-t', min: 0, max: 40, step: 0.5, rate: 0.25, interval: 70, label: U('cmdTime'),
      get: () => S.t, out: v => iso(mins(v)) + ' · ' + clock(v),
      set: v => {
        S.t = v;
        K.patch(el, '.er-plan', plan()); K.patch(el, '.er-units-wrap', unitsHTML());
        const d = el.querySelector('.er-tags .kt-pill.stop'); if (d) d.textContent = dist();
        if (sigNow() !== sig) { sig = sigNow(); K.patch(el, '.er-alerts', alertsHTML()); K.patch(el, '.er-dec', decisionsHTML()); }
      }
    });
    function render() {
      sig = sigNow();
      el.innerHTML = `<div class="dm er">
        <div class="dm-main">
          ${head('map', U('cmdTitle'), ['synthetic', 'indication'])}
          <div class="er-timebar"><span class="dm-sub">${E(U('cmdTime'))}</span>${P.html()}</div>
          <div class="dm-plan er-plan">${plan()}</div>
          ${legend([['er-lg-fire', U('layerFire')], ['er-lg-hz', U('layerHazard')], ['er-lg-unit', U('layerUnit')], ['er-lg-zone', U('layerZone')], ['er-lg-hy', U('layerHydrant')], ['er-lg-plume', U('plume')]])}
          <p class="dm-muted er-wind-t">${icon('horizon')} ${E(fill(U('wind'), { from: L(site.wind.from), kmh: site.wind.kmh }))}</p>
          <div class="er-units-wrap">${unitsHTML()}</div>
        </div>
        <div class="dm-side">
          ${box(U('alertsTitle'), ['indication'], `<div class="er-alerts">${alertsHTML()}</div>`)}
          ${box(U('decisionsTitle'), ['decision'], `<div class="er-dec">${decisionsHTML()}</div>`)}
          ${box(U('logTitle'), [], logHTML())}
        </div></div>`;
    }
    const record = (kk, v, id) => { S.log.push({ t: S.t, k: kk, v, id }); K.keepFocus(el, render); };
    ctx.on('click', '[data-er-zone]', (e, t) => { const z = +val(t, 'er-zone'); if (S.zone === z) return; S.zone = z; record('zone', z); });
    ctx.on('click', '[data-er-mode]', (e, t) => { const m = val(t, 'er-mode'); if (S.mode === m) return; S.mode = m; record('mode', m); });
    ctx.on('click', '[data-er-ans]', (e, t) => { const id = val(t, 'id'), o = val(t, 'er-ans'); if (S.answers[id] === o) return; S.answers[id] = o; record('answer', o, id); });
    render();
  });

  /* ================================================================== 2. RESOURCE COVERAGE */
  const WATER = [[0, 372], [120, 395], [210, 450], [292, 506], [352, 548], [398, 584], [426, 620]];
  const inWater = (x, y) => {
    if (x > 426) return false;
    for (let i = 1; i < WATER.length; i++) if (x <= WATER[i][0]) { const [a, b] = WATER[i - 1], [c, d] = WATER[i]; return y > b + (d - b) * (x - a) / (c - a); }
    return false;
  };
  const coverage = K.demo((el, ctx) => {
    const S = { opt: null, weight: 'pop', view: 'now', done: false };
    const W = K.world(), cv = C().coverage, T = cv.targetMin;
    const COLS = 25, ROWS = 16, cw = W.box.w / COLS, ch = W.box.h / ROWS;
    const cells = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = c * cw + cw / 2, y = r * ch + ch / 2; if (inWater(x, y)) continue;
      const z = W.zones.find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
      cells.push({ x, y, c, r, zone: z ? z.id : null, type: z ? z.type : 'none' });
    }
    const point = id => W.stations.find(s => s.id === id) || cv.standby.find(p => p.id === id);
    const avail = (committed, change) => {
      const a = {}; W.stations.forEach(s => { a[s.id] = s.appliances - (committed[s.id] || 0) - (cv.offline[s.id] || 0); });
      Object.entries(change || {}).forEach(([id, d]) => { a[id] = (a[id] || 0) + d; });
      return a;
    };
    const times = a => cells.map(c => Math.min(...Object.entries(a).filter(([, n]) => n > 0).map(([id]) => K.travelMin(c, point(id)))));
    const SC = { before: { a: avail({}) }, now: { a: avail(cv.committed) } };
    cv.moves.forEach(m => { SC[m.id] = { a: avail(cv.committed, m.change), move: m }; });
    Object.values(SC).forEach(s => { s.t = times(s.a); });
    const weightOf = c => (S.weight === 'pop' ? cv.weights[c.type] : 1);
    function score(sc) {
      let ok = 0, all = 0; const by = {};
      cells.forEach((c, i) => {
        const w = weightOf(c), hit = sc.t[i] <= T; all += w; if (hit) ok += w;
        if (c.zone) { by[c.zone] = by[c.zone] || [0, 0]; by[c.zone][1] += w; if (hit) by[c.zone][0] += w; }
      });
      const sectors = W.zones.map(z => ({ id: z.id, p: by[z.id] ? 100 * by[z.id][0] / by[z.id][1] : 0 }));
      return { p: 100 * ok / all, sectors, worst: sectors.reduce((a, b) => (b.p < a.p ? b : a)) };
    }
    const band = t => (t <= T - 2 ? 'b1' : t <= T ? 'b2' : 'b3');
    const shown = () => (S.view === 'after' && S.opt ? SC[S.opt] : SC[S.view === 'before' ? 'before' : 'now']);

    function mapHTML() {
      const sc = shown(), now = SC.now.a;
      const under = cells.map((c, i) => `<rect class="er-cell ${band(sc.t[i])}" x="${(c.c * cw + 1).toFixed(1)}" y="${(c.r * ch + 1).toFixed(1)}" width="${(cw - 2).toFixed(1)}" height="${(ch - 2).toFixed(1)}" rx="3"/>`).join('');
      const m = S.view === 'after' && S.opt && SC[S.opt].move;
      const from = m && Object.entries(m.change).find(([, d]) => d < 0), to = m && Object.entries(m.change).find(([, d]) => d > 0);
      const arrow = m && to ? (() => {
        const b = point(to[0]), a = from ? point(from[0]) : { x: 1000, y: b.y };
        return `<path class="er-move${from ? '' : ' aid'}" d="M${a.x} ${a.y} L${b.x} ${b.y}" marker-end="url(#erHead)"/>`;
      })() : '';
      const loc = C().location;
      const sp = cv.standby.map(p => `<g class="er-sp${m && to && to[0] === p.id ? ' on' : ''}" transform="translate(${p.x} ${p.y})"><title>${E(L(p.name))}</title><path d="M0 -9 L9 0 L0 9 L-9 0Z"/></g>`).join('');
      const over = `<defs><marker id="erHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" class="er-head"/></marker></defs>
        ${arrow}${sp}<g class="er-inc" transform="translate(${loc.x} ${loc.y})"><circle r="15"/>${K.svgIcon('flame', -9, -9, 18)}</g>`;
      const sa = sc.a;
      return K.map({ under, over, label: U('covTitle'), stations: s => (sa[s.id] <= 0 ? 'off' : sa[s.id] > now[s.id] ? 'gain' : sa[s.id] < (SC.before.a[s.id]) ? 'busy' : '') });
    }
    function sideHTML() {
      const b = score(SC.before), n = score(SC.now), sel = S.opt && SC[S.opt], a = sel && score(sel);
      const gains = cv.moves.filter(m => m.id !== 'none').map(m => ({ id: m.id, d: score(SC[m.id]).p - n.p }));
      const best = gains.reduce((x, y) => (y.d > x.d ? y : x));
      const stat = (label, s, cls = '') => `<div class="kt-stat ${cls}"><small>${E(label)}</small><b>${s ? E(pct(s.p)) : '-'}</b></div>`;
      const opts = cv.moves.map(m => {
        const s = score(SC[m.id]), d = s.p - n.p, on = S.opt === m.id;
        return `<li class="${on ? 'sel' : ''}"><b>${E(L(m.name))}${best.id === m.id && best.d > 0 ? pill(U('optSuggested'), 'ai') : ''}</b><p>${E(L(m.text))}</p>
          <p class="er-opt-m"><span class="${d > 0.05 ? 'up' : d < -0.05 ? 'down' : ''}">${E(fill(U('optGain'), { d: q((d > 0.05 ? '+' : '') + num(d, 1)) }))}</span><span>${E(fill(U('optWorst'), { s: K.sector(s.worst.id), p: pct(s.worst.p) }))}</span>${m.delay ? `<span>${E(fill(U('inPosition'), { m: m.delay }))}</span>` : ''}</p>
          ${acts([{ key: 'er-cv-opt', val: m.id, label: U('choose'), on, icon: 'check', disabled: S.done }])}${on ? dec(fill(U('chosen'), { o: L(m.name) })) : ''}</li>`;
      }).join('');
      const stations = W.stations.map(s => {
        const all = s.appliances, free = SC.now.a[s.id], off = cv.offline[s.id] || 0;
        return `<li><b><span class="kt-id">${E(s.id)}</span>${E(L(s.name))}</b><p class="er-opt-m"><span>${E(fill(U('stCount'), { free, all }))}</span>${free <= 0 ? pill(U('stBusy'), 'stop') : pill(U('stFree'), 'ok')}${off ? pill(U('offline'), 'warn') : ''}</p>${off ? `<p class="dm-muted">${E(L(cv.offlineWhy))}</p>` : ''}</li>`;
      }).join('');
      return `${box(fill(U('covTarget'), { m: T }), ['indication'], `<div class="kt-stats">${stat(U('covBefore'), b)}${stat(U('covNow'), n, 'down')}${stat(U('covAfter'), a, a ? (a.p > n.p + 0.05 ? 'up' : a.p < n.p - 0.05 ? 'down' : '') : '')}</div>
          <p class="dm-muted er-w">${E(U(S.weight === 'pop' ? 'covWeighted' : 'weightArea'))}</p>`)}
        ${box(U('optionsTitle'), ['indication'], `<ul class="kt-list">${opts}</ul>`)}
        ${gate({ key: 'er-cv-confirm', label: U('covGate'), ready: !!S.opt, wait: U('covGateWait'), done: S.done, doneText: S.opt ? fill(U('covGateDone'), { o: L(SC[S.opt].move.name) }) : '' })}
        ${box(U('stations'), [], `<ul class="kt-list er-st">${stations}</ul>`)}`;
    }
    function sectorsHTML() {
      const n = score(SC.now), a = S.opt && score(SC[S.opt]), cur = a || n;
      return box(U('sectorTable'), ['indication'], K.bars(cur.sectors.map(z => ({ id: z.id, label: K.sector(z.id), value: z.p, mark: a ? n.sectors.find(q => q.id === z.id).p : null, cls: z.p < 60 ? 'hot' : z.p < 90 ? 'warn' : 'ok' })), { max: 100, unit: '%', fmt: v => num(v) }) + `<p class="dm-muted er-w">${E(U(a ? 'covAfter' : 'covNow'))}</p>`);
    }
    function render() {
      if (S.view === 'after' && !S.opt) S.view = 'now';
      const views = [{ id: 'before', label: U('covBefore') }, { id: 'now', label: U('covNow') }].concat(S.opt ? [{ id: 'after', label: U('covAfter') }] : []);
      el.innerHTML = `<div class="dm er">
        <div class="dm-main">
          ${head('route', U('covTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">${seg('er-cv-view', views, S.view)}<span class="er-field"><span>${E(U('covWeight'))}</span>${seg('er-cv-w', [{ id: 'pop', label: U('weightPop') }, { id: 'area', label: U('weightArea') }], S.weight, U('covWeight'))}</span></div>
          <div class="dm-plan er-map">${mapHTML()}</div>
          ${legend([['er-lg-b1', U('covBand1')], ['er-lg-b2', U('covBand2')], ['er-lg-b3', U('covBand3')], ['er-lg-sp', U('standby')], ['er-lg-inc', U('incident')]])}
          ${note(U('weightNote'), 'scale')}${note(U('covNote'))}
          ${sectorsHTML()}
        </div>
        <div class="dm-side">${sideHTML()}</div></div>`;
    }
    ctx.on('click', '[data-er-cv-view]', (e, t) => { S.view = val(t, 'er-cv-view'); K.keepFocus(el, render); });
    ctx.on('click', '[data-er-cv-w]', (e, t) => { S.weight = val(t, 'er-cv-w'); K.keepFocus(el, render); });
    ctx.on('click', '[data-er-cv-opt]', (e, t) => { if (S.done) return; S.opt = val(t, 'er-cv-opt'); S.view = 'after'; K.keepFocus(el, render); });
    ctx.on('click', '[data-er-cv-confirm]', () => { if (!S.opt) return; S.done = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 3. RESPONSE TIME ANALYTICS */
  const performance = K.demo((el, ctx) => {
    const pf = C().performance, IDS = Object.keys(pf.stations);
    const S = { st: 'all', month: 11, flags: {}, outliers: {}, done: false };
    function series(st) {
      const pick = key => pf.months.map((_, i) => {
        if (st !== 'all') return pf.stations[st][key][i];
        const n = IDS.reduce((a, s) => a + pf.stations[s].calls[i], 0);
        return IDS.reduce((a, s) => a + pf.stations[s][key][i] * pf.stations[s].calls[i], 0) / n;
      });
      const h = pick('handling'), o = pick('turnout'), v = pick('travel');
      const calls = pf.months.map((_, i) => (st === 'all' ? IDS.reduce((a, s) => a + pf.stations[s].calls[i], 0) : pf.stations[st].calls[i]));
      return { h, o, v, calls, total: h.map((x, i) => x + o[i] + v[i]) };
    }
    const median = xs => { const s = xs.slice().sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const flagsFor = st => pf.flags.filter(f => st === 'all' || f.station === st || f.station === 'all');
    const outFor = st => pf.outliers.filter(o => st === 'all' || o.station === st);
    const stName = id => fill(U('stShort'), { n: id.replace('S', '') });

    function render() {
      const d = series(S.st), m = S.month, over = d.total.filter(t => t > pf.targetMin).length;
      const chart = K.columns({ cats: pf.months.map((x, i) => ({ id: String(i), label: x })), series: [{ id: 'h', label: U('compHandling'), cls: 'c1', values: d.h }, { id: 'o', label: U('compTurnout'), cls: 'c2', values: d.o }, { id: 'v', label: U('compTravel'), cls: 'c3', values: d.v }], max: 10, target: pf.targetMin, key: 'er-pf-m', sel: String(m), fmt: v => num(v, 1), h: 230 });
      const flags = flagsFor(S.st).map(f => {
        const dv = S.flags[f.id];
        return `<li class="${dv ? 'done' : ''}"><b><span class="kt-id ai">${E(f.station === 'all' ? '1-4' : f.station)}</span>${E(L(f.title))}</b><p>${E(L(f.text))}</p>
          ${acts([{ key: 'er-pf-flag', val: 'review', id: f.id, label: U('review'), on: dv === 'review' }, { key: 'er-pf-flag', val: 'none', id: f.id, label: U('noAction'), on: dv === 'none' }].concat(f.station !== 'all' && S.st !== f.station ? [{ key: 'er-pf-st', val: f.station, label: U('showStation'), icon: 'search' }] : []), true)}
          ${dv ? dec(U(dv === 'review' ? 'reviewSet' : 'noActionSet')) : ''}</li>`;
      });
      const outs = outFor(S.st);
      const table = outs.length ? `<div class="er-tw"><table class="kt-table"><thead><tr><th>${E(U('colIncident'))}</th><th>${E(U('colStation'))}</th><th>${E(U('colTotal'))}</th><th>${E(U('colReason'))}</th><th>${E(U('colDecision'))}</th></tr></thead><tbody>
        ${outs.map(o => `<tr class="${S.month === o.month && S.st !== 'all' ? 'sel' : ''}"><td class="mono">${E(o.id)}</td><td class="mono">${E(o.station)}</td><td class="mono">${E(num(o.total, 1))}</td><td>${E(L(o.reason))}<br><small class="dm-muted">${E(L(pf.months[o.month]))}</small></td><td>${segId('er-pf-out', o.id, [{ id: 'keep', label: U('outlierKeep') }, { id: 'explained', label: U('outlierExplain') }, { id: 'data', label: U('outlierData') }], S.outliers[o.id] || '')}</td></tr>`).join('')}
        </tbody></table></div>` : `<p class="dm-muted">${E(U('noOutliers'))}</p>`;
      const decided = pf.flags.filter(f => S.flags[f.id]).length;
      el.innerHTML = `<div class="dm er">
        <div class="dm-main">
          ${head('clock', U('perfTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">${seg('er-pf-st', [{ id: 'all', label: U('allStations') }].concat(IDS.map(s => ({ id: s, label: stName(s) }))), S.st)}${pill(fill(U('target'), { m: pf.targetMin }), 'stop')}</div>
          <div class="kt-stats">
            <div class="kt-stat ${median(d.total) > pf.targetMin ? 'down' : ''}"><small>${E(U('median'))}</small><b>${E(num(median(d.total), 1))}</b><span>min</span></div>
            <div class="kt-stat ${over ? 'down' : 'up'}"><small>${E(U('monthsOver'))}</small><b>${E(q(over + ' / 12'))}</b></div>
            <div class="kt-stat"><small>${E(U('calls'))}</small><b>${E(num(d.calls.reduce((a, b) => a + b, 0)))}</b></div>
          </div>
          <div class="dm-plan er-chart">${chart}</div>
          ${legend([['er-lg-c1', U('compHandling')], ['er-lg-c2', U('compTurnout')], ['er-lg-c3', U('compTravel')], ['er-lg-target', fill(U('target'), { m: pf.targetMin })]])}
          <p class="er-detail">${icon('clock')}<span>${E(fill(U('monthDetail'), { m: L(pf.months[m]), h: num(d.h[m], 1), o: num(d.o[m], 1), v: num(d.v[m], 1), t: num(d.total[m], 1) }))}</span></p>
          ${S.st === 'all' ? note(U('avgNote')) : ''}${note(fill(U('quality'), { p: pct(pf.excludedPct, 1) }), 'data')}
          ${box(U('outliersTitle'), ['decision'], table)}
        </div>
        <div class="dm-side">
          ${box(U('flagsTitle'), ['indication', 'decision'], `<p class="dm-muted er-count">${E(fill(U('reviewed'), { n: decided, all: pf.flags.length }))}</p>${listOr(flags, U('noOutliers'))}`)}
          ${note(U('perfNote'), 'users')}
          ${gate({ key: 'er-pf-close', label: U('perfGate'), ready: decided === pf.flags.length, wait: U('perfGateWait'), done: S.done, doneText: U('perfGateDone') })}
        </div></div>`;
    }
    ctx.on('click', '[data-er-pf-st]', (e, t) => { S.st = val(t, 'er-pf-st'); K.keepFocus(el, render); });
    ctx.on('click', '[data-er-pf-m]', (e, t) => { S.month = +val(t, 'er-pf-m'); K.keepFocus(el, render); });
    ctx.on('keydown', '[data-er-pf-m]', (e, t) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.month = +val(t, 'er-pf-m'); K.keepFocus(el, render); } });
    ctx.on('click', '[data-er-pf-flag]', (e, t) => { if (S.done) return; S.flags[val(t, 'id')] = val(t, 'er-pf-flag'); K.keepFocus(el, render); });
    ctx.on('click', '[data-er-pf-out]', (e, t) => { S.outliers[val(t, 'id')] = val(t, 'er-pf-out'); K.keepFocus(el, render); });
    ctx.on('click', '[data-er-pf-close]', () => { if (pf.flags.every(f => S.flags[f.id])) { S.done = true; K.keepFocus(el, render); } });
    render();
  });

  /* ================================================================== 4. FIREGROUND MONITORING */
  const telemetry = K.demo((el, ctx) => {
    const tl = C().telemetry, KEYS = ['roof', 'radiant', 'co'], NAMES = { roof: 'serRoof', radiant: 'serRadiant', co: 'serCo' };
    const S = { t: 14, answers: {}, withdrawAt: null };
    const fmt = (k, v) => (v == null ? U('noData') : q(num(v, k === 'radiant' ? 1 : 0) + ' ' + tl.series[k].unit));
    const thr = k => q(num(tl.series[k].threshold, k === 'radiant' ? 1 : 0) + ' ' + tl.series[k].unit);

    function chart(k) {
      const s = tl.series[k], w = 640, h = 96, pl = 40, pr = 10, pt = 8, pb = 18, iw = w - pl - pr, ih = h - pt - pb;
      const x = t => pl + t / tl.until * iw, y = v => pt + ih - v / s.max * ih;
      let d = '', pen = false;
      for (let t = 0; t <= tl.until; t += 0.5) { const v = valueAt(s, t); if (v == null) { pen = false; continue; } d += (pen ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; }
      const cut = x(S.t), id = 'erClip' + k;
      const gap = s.gap ? `<rect class="er-gap" x="${x(s.gap[0])}" y="${pt}" width="${x(s.gap[1]) - x(s.gap[0])}" height="${ih}"/><text class="er-gap-l" x="${(x(s.gap[0]) + x(s.gap[1])) / 2}" y="${pt + 14}">${E(iso(U('noData')))}</text>` : '';
      const ticks = [0, 10, 20, 30, 40].map(t => `<text class="kt-tick" x="${x(t)}" y="${h - 4}" text-anchor="${t === 0 ? 'start' : t === tl.until ? 'end' : 'middle'}">${E(iso(mins(t)))}</text>`).join('');
      const al = tl.alerts.find(a => a.series === k);
      return `<svg class="er-line" viewBox="0 0 ${w} ${h}" dir="ltr" aria-hidden="true">
        <defs><clipPath id="${id}"><rect x="0" y="0" width="${cut}" height="${h}"/></clipPath></defs>
        <line class="kt-grid" x1="${pl}" x2="${w - pr}" y1="${y(0)}" y2="${y(0)}"/><line class="kt-grid" x1="${pl}" x2="${w - pr}" y1="${y(s.max)}" y2="${y(s.max)}"/>
        <text class="kt-tick" x="${pl - 6}" y="${y(s.max) + 4}" text-anchor="end">${E(num(s.max))}</text><text class="kt-tick" x="${pl - 6}" y="${y(0) + 3}" text-anchor="end">0</text>
        ${gap}<line class="er-thr" x1="${pl}" x2="${w - pr}" y1="${y(s.threshold)}" y2="${y(s.threshold)}"/>
        <path class="er-ln dim" d="${d}"/><path class="er-ln ${k}" d="${d}" clip-path="url(#${id})"/>
        ${al && valueAt(s, al.at) != null ? `<circle class="er-am${al.at <= S.t ? ' on' : ''}" cx="${x(al.at)}" cy="${y(valueAt(s, al.at))}" r="4"/>` : ''}
        <line class="er-cursor" x1="${cut}" x2="${cut}" y1="${pt - 4}" y2="${pt + ih}"/>${ticks}</svg>`;
    }
    function seriesHTML() {
      return KEYS.map(k => {
        const s = tl.series[k], v = valueAt(s, S.t), past = valueAt(s, Math.max(0, S.t - 3)), hot = v != null && v >= s.threshold;
        const rate = k === 'roof' && v != null && past != null ? fill(U('rate'), { r: q((v - past >= 0 ? '+' : '') + num((v - past) / 3) + ' ' + s.unit) }) : '';
        return `<div class="er-ser${hot ? ' hot' : ''}${v == null ? ' gap' : ''}"><header><b>${E(U(NAMES[k]))}</b><span class="er-val">${E(fmt(k, v))}</span>${rate ? `<span class="er-rate">${E(rate)}</span>` : ''}${v == null ? pill(U('noData'), 'warn') : hot ? pill(fill(U('threshold'), { v: thr(k) }), 'stop er-nocase') : `<small class="dm-muted">${E(fill(U('threshold'), { v: thr(k) }))}</small>`}</header>${chart(k)}</div>`;
      }).join('');
    }
    function crewState(c) {
      const t = S.t, w = S.withdrawAt, exit = c.entry + c.air - 5, left = c.air - (t - c.entry);
      if (t < c.entry) return { st: 'notin', left: c.air };
      if (w != null && w >= c.entry && w < exit && t >= w) return t >= w + 2 ? { st: 'out', at: w + 2, left: c.air - (w + 2 - c.entry) } : { st: 'leaving', left };
      if (t >= exit) return { st: 'done', left: 5 };
      return { st: left <= tl.returnAt ? 'low' : 'in', left };
    }
    function crewsHTML() {
      return `<ul class="kt-list er-crews">${tl.crews.map(c => {
        const s = crewState(c), txt = { notin: U('crewNotIn'), in: fill(U('crewInside'), { m: Math.floor(s.left) }), low: fill(U('crewLow'), { m: Math.floor(s.left) }), leaving: U('crewLeaving'), out: fill(U('crewOut'), { m: Math.floor(s.at || 0) }), done: U('crewDone') }[s.st];
        const tone = { notin: '', in: 'ok', low: 'stop', leaving: 'warn', out: 'human', done: '' }[s.st];
        return `<li class="er-crew s-${s.st}"><b><span class="kt-id">${E(c.id)}</span>${E(L(c.name))}</b><p class="er-opt-m">${pill(txt, tone)}</p><i class="er-air"><em style="width:${(Math.max(0, s.left) / c.air * 100).toFixed(1)}%"></em></i></li>`;
      }).join('')}</ul>`;
    }
    const visible = () => tl.alerts.filter(a => a.at <= S.t);
    function alertsHTML() {
      const items = visible().slice().reverse().map(a => {
        const ans = S.answers[a.id], opt = ans && a.options.find(o => o.id === ans.o);
        return `<li class="${ans ? 'done' : ''}"><b><span class="kt-id ${a.tone === 'stop' ? 'hot' : 'warn'}">${E(mins(a.at))}</span>${E(L(a.title))}</b><p>${E(L(a.text))}</p><p class="er-basis">${E(U('respondBy'))}</p>
          ${acts(a.options.map(o => ({ key: 'er-tl-ans', val: o.id, id: a.id, label: L(o.text), on: !!ans && ans.o === o.id })), true)}
          ${opt ? dec(fill(U('answered'), { m: Math.floor(ans.t), o: L(opt.text) })) : `<p class="er-pend">${E(U('pending'))}</p>`}</li>`;
      });
      return listOr(items, U('telNone'));
    }
    function logHTML() {
      const done = tl.alerts.filter(a => S.answers[a.id]).sort((a, b) => S.answers[a.id].t - S.answers[b.id].t);
      return done.length ? `<ol class="er-log">${done.map(a => `<li><span class="kt-id">${E(mins(S.answers[a.id].t))}</span><span>${E(L(a.options.find(o => o.id === S.answers[a.id].o).text))}</span></li>`).join('')}</ol>` : `<p class="dm-muted">${E(U('logEmpty'))}</p>`;
    }
    let sig = '';
    const sigNow = () => visible().map(a => a.id).join();
    const P = K.player(el, ctx, {
      key: 'er-tm', min: 0, max: tl.until, step: 0.5, rate: 0.25, interval: 80, label: U('cmdTime'),
      get: () => S.t, out: v => mins(v),
      set: v => { S.t = v; K.patch(el, '.er-series', seriesHTML()); K.patch(el, '.er-crews-wrap', crewsHTML()); if (sigNow() !== sig) { sig = sigNow(); K.patch(el, '.er-alerts', alertsHTML()); } }
    });
    function render() {
      sig = sigNow();
      el.innerHTML = `<div class="dm er">
        <div class="dm-main">
          ${head('pulse', U('telTitle'), ['synthetic', 'indication'])}
          <div class="er-timebar"><span class="dm-sub">${E(U('cmdTime'))}</span>${P.html()}</div>
          <div class="er-series">${seriesHTML()}</div>
          ${note(U('telNote'), 'alert')}
          ${box(U('crewsTitle'), ['synthetic'], `<div class="er-crews-wrap">${crewsHTML()}</div>`)}
        </div>
        <div class="dm-side">
          ${box(U('telAlerts'), ['indication', 'decision'], `<div class="er-alerts">${alertsHTML()}</div>`)}
          ${box(U('telLog'), ['decision'], logHTML())}
        </div></div>`;
    }
    ctx.on('click', '[data-er-tl-ans]', (e, t) => {
      const id = val(t, 'id'), o = val(t, 'er-tl-ans'); if (S.answers[id] && S.answers[id].o === o) return;
      S.answers[id] = { o, t: S.t };
      if (id === 'roof') S.withdrawAt = o === 'withdraw' ? S.t : null;
      K.keepFocus(el, render);
    });
    render();
  });

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['emergency-response'] = { command, coverage, performance, telemetry };
})();
