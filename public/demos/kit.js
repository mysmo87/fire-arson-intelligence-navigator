'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATION KIT
   Shared building blocks for the interactive demonstrations (demos/<domain>.js). It renders
   markup and handles events; it holds no domain content and no case data. Styles: content.css
   (dm-*, kt-*, km-*, nw-*).

   A demonstration:
     const D = FAIN_KIT.demo((el, ctx) => { ...render(); });
     FAIN_DEMOS['<domain>'] = { <name>: D, ... };
   ctx.on(type, selector, fn(event, target))   delegated listener, removed on destroy
   ctx.every(ms, fn) / ctx.stop(id)             interval, stopped on destroy or when detached
   ctx.cleanup(fn)                              anything else to undo on destroy

   Building blocks (all return HTML strings unless stated):
     head(icon, title, kinds)        demonstration header with content labels
     seg(key, options, current)      segmented control; buttons carry data-<key>="<id>"
     acts(items) / dec(text)         action buttons / a recorded investigator decision
     gate({...})                     the decision gate, with the decision label
     box(title, kinds, body, cls)    a side panel section
     note(text, icon)                a small caution line
     player(el, ctx, {...})          play button + slider (object with html(), stop(), playing())
     map({...})                      the synthetic district (cases/district.js) as SVG
     network({...})                  a link chart with fixed node positions (node.up puts its label above)
     bars / columns / heat / spark   charts for the analytics demonstrations
     travelMin(a, b)                 simplified travel-time model on the district
     iso(text)                       text for an SVG: maps and charts are laid out left to right in
                                     both languages, so Arabic labels are isolated to keep their order
     recordLock(el, ctx, {...})      the decision record behind a confirm, record or approve step (object;
                                     see below): locks the decision controls once the person records,
                                     reopens them only through an inline panel that needs an authorising
                                     role and a reason, and keeps a change record of every version
   Every AI output in a demonstration is labelled kind('indication'); every choice is the
   investigator's and is labelled kind('decision'). Nothing is stored.

   The decision record (recordLock). The kit holds no text for it: every string comes from the caller,
   normally the domain's ui strings, under these keys:
     lkLabel lkBanner{v,time,role} lkReopen lkReopenTitle lkSupervisory lkRoleL lkReasonL lkNoteL
     lkChoose lkConfirm lkCancel lkNeed lkHistory lkEmpty lkRecorded{v,time,role}
     lkReopened{role,reason,time} lkSame{v} lkChange{item,from,to} lkNone, and optionally
     lkLockedTip and lkSessionNote
   Options:
     key        prefix of its own data attributes, unique per demonstration (e.g. 'xx-lk')
     controls   selector of the demonstration's decision controls, locked while recorded
     items()    the decisions now: [{ id, label, value, key? }], text or { en, ar }; compared by key
                (default: the value) to list what changed between versions
     summary()  a short line for each version; role: who records (text, { en, ar } or a function)
     roles, reasons  the scripted options for reopening: [{ id, label }] (or functions returning them)
     t          the strings above; cls: a class for the record and, with '-on', for the locked
                demonstration; absent: the value shown for an item missing from a version
     scope()    optional: keeps a separate record per subject when one demonstration records several
     onChange() re-renders the demonstration after a reopening; clock(): optional session clock
   Returns { record(), locked(), version(), entries(), html(), apply() }. Call record() only from the
   person's own click, after the demonstration's checks; put html() where the record should appear
   and call apply() after every render. Handlers refuse changes while locked(). Session only:
   versions and reopenings are appended, never removed or rewritten, and nothing is stored or sent.
   ===================================================================== */
(function () {
  const lang = () => (window.I18N && window.I18N.lang) || 'en';
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (lang() === 'ar' ? (o.ar || o.en) : o.en));
  const fill = (s, p) => String(s).replace(/\{(\w+)\}/g, (_, k) => (k in p ? p[k] : '{' + k + '}'));
  const E = s => esc(s);
  const icon = (n, cls = '') => window.FAIN_FLOW.icon(n, cls);
  const UI = k => L(window.FAIN_DOMAINS.ui[k]);
  /* labels: the mounted demonstration's domain may name its own decision-maker (ui.kindDecision, ui.kindIndication) */
  let active = null;
  const kind = k => { const c = active && content(active), o = c && c.ui && c.ui['kind' + k[0].toUpperCase() + k.slice(1)]; return `<span class="kind k-${k}">${E(L(o || window.FAIN_DOMAINS.kinds[k]))}</span>`; };
  const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
  const content = id => (window.FAIN_DOMAIN_CONTENT || {})[id];
  const strings = id => k => L(content(id).ui[k]);
  const caseOf = id => (window.FAIN_CASES || {})[content(id).case];
  const num = (n, d = 0) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (n, d = 0) => num(n, d) + '%';
  const val = (t, key) => t.getAttribute('data-' + key);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* text inside an SVG (laid out left to right in both languages): isolate it so Arabic keeps its own order */
  const iso = s => (lang() === 'ar' ? '\u2068' + s + '\u2069' : s);
  const svgIcon = (n, x, y, s) => icon(n).replace('<svg ', `<svg x="${x}" y="${y}" width="${s}" height="${s}" `);

  /* ------------------------------------------------------------------ lifecycle */
  function demo(build) {
    return {
      mount(el) {
        active = (el.closest && el.closest('[data-domain]') || {}).dataset?.domain || null;
        const offs = [], timers = new Set(), cleans = [];
        const ctx = {
          on(type, sel, fn) {
            const h = e => { const t = sel ? e.target.closest(sel) : el; if (t && el.contains(t)) fn(e, t); };
            el.addEventListener(type, h); offs.push(() => el.removeEventListener(type, h));
          },
          every(ms, fn) {
            const id = setInterval(() => { if (!el.isConnected) { clearInterval(id); timers.delete(id); return; } fn(); }, ms);
            timers.add(id); return id;
          },
          stop(id) { clearInterval(id); timers.delete(id); },
          cleanup(fn) { cleans.push(fn); }
        };
        build(el, ctx);
        return { destroy() { offs.forEach(f => f()); timers.forEach(id => clearInterval(id)); cleans.forEach(f => f()); el.innerHTML = ''; } };
      }
    };
  }
  /* replace part of a demonstration without re-rendering the rest (keeps sliders being dragged) */
  const patch = (el, sel, html) => { const n = el.querySelector(sel); if (n) n.innerHTML = html; return n; };
  /* re-render and put the keyboard focus back on the control that was used */
  function keepFocus(el, render) {
    const a = document.activeElement, attrs = a && el.contains(a) ? [...a.attributes].filter(x => x.name.startsWith('data-')) : [];
    render();
    if (!attrs.length) return;
    const sel = attrs.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('');
    const n = el.querySelector(sel); if (n) n.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ building blocks */
  const head = (ic, title, kinds = []) => `<header class="dm-head"><h5>${icon(ic)}<span>${E(title)}</span></h5><span class="dm-kinds">${kinds.map(kind).join('')}</span></header>`;
  const seg = (key, opts, cur, label = '') => `<div class="dm-seg" role="group"${label ? ` aria-label="${E(label)}"` : ''}>${opts.map(o => `<button data-${key}="${E(o.id)}" aria-pressed="${o.id === cur}" class="${o.id === cur ? 'on' : ''}">${E(L(o.label))}</button>`).join('')}</div>`;
  const acts = (items, wrap = false) => `<div class="dm-acts${wrap ? ' wrap' : ''}">${items.map(a => `<button class="btn btn-ghost btn-sm${a.on ? ' on' : ''}" data-${a.key}="${E(a.val)}"${a.id != null ? ` data-id="${E(a.id)}"` : ''}${a.on != null ? ` aria-pressed="${!!a.on}"` : ''}${a.disabled ? ' disabled' : ''}>${a.icon ? icon(a.icon) + ' ' : ''}${E(a.label)}</button>`).join('')}</div>`;
  const dec = text => `<p class="dm-dec">${icon('badge')}<span>${E(text)}</span></p>`;
  const note = (text, ic = 'info') => `<p class="mx-note">${icon(ic)}<span>${E(text)}</span></p>`;
  const box = (title, kinds, body, cls = '') => `<section class="dm-box ${cls}"><h6><span>${E(title)}</span><span class="dm-kinds">${(kinds || []).map(kind).join('')}</span></h6>${body}</section>`;
  const gate = ({ key, label, ready, wait, done, doneText }) => `<div class="dm-gate ${done ? 'done' : ''}">${done
    ? `<p>${icon('badge')}<span>${E(doneText)}</span></p>`
    : `<button class="btn btn-primary" data-${key} ${ready ? '' : 'disabled'}>${icon('badge')} ${E(label)}</button>${ready ? '' : `<small>${E(wait)}</small>`}`}${kind('decision')}</div>`;
  const legend = items => `<p class="cv-legend">${items.map(([cls, label]) => `<span><i class="${cls}"></i>${E(label)}</span>`).join('')}</p>`;
  const pill = (text, tone = '') => `<span class="kt-pill ${tone}">${E(text)}</span>`;

  /* play button and slider: playback stops when the slider is dragged, without re-rendering */
  function player(el, ctx, o) {
    const { key, min, max, step = 1, rate = step, interval = 60, get, set, onEnd, label, out = v => v } = o;
    let id = 0;
    const swap = () => {
      const b = el.querySelector(`[data-${key}-play]`); if (!b) return;
      const t = UI(id ? 'kitPause' : 'kitPlay'); b.innerHTML = icon(id ? 'pause' : 'play'); b.setAttribute('aria-label', t); b.title = t;
    };
    const sync = v => { const r = el.querySelector(`[data-${key}-range]`); if (r && +r.value !== v) r.value = v; const q = el.querySelector(`[data-${key}-out]`); if (q) q.textContent = out(v); };
    const stop = () => { if (!id) return; ctx.stop(id); id = 0; swap(); };
    const play = () => {
      if (id) return stop();
      if (get() >= max) { set(min); sync(min); }
      id = ctx.every(reduced() ? interval * 3 : interval, () => {
        if (document.hidden) return stop();
        const v = Math.min(max, get() + rate); set(v); sync(v);
        if (v >= max) { stop(); if (onEnd) onEnd(); }
      });
      swap();
    };
    ctx.on('click', `[data-${key}-play]`, play);
    ctx.on('input', `[data-${key}-range]`, (e, t) => { stop(); set(+t.value); sync(+t.value); });
    return {
      playing: () => !!id, stop, play,
      html: () => { const v = get(), t = UI(id ? 'kitPause' : 'kitPlay'); return `<div class="kt-player" dir="ltr"><button class="icon-btn" data-${key}-play aria-label="${E(t)}" title="${E(t)}">${icon(id ? 'pause' : 'play')}</button><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-${key}-range aria-label="${E(label)}"><output class="kt-out" data-${key}-out>${E(out(v))}</output></div>`; }
    };
  }

  /* ----------------------------------------------------------------- the synthetic district */
  const W = () => window.FAIN_WORLD;
  const sector = id => fill(UI('kitSector'), { id });
  function travelMin(a, b) {
    const w = W(), m = (Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) * w.metresPerUnit;
    return w.turnoutMin + m / (w.speedKmh * 1000 / 60);
  }
  const stationMark = (s, cls = '') => `<g class="km-st ${cls}" transform="translate(${s.x} ${s.y})"><title>${E(L(s.name))}</title><rect x="-11" y="-11" width="22" height="22" rx="5"/><text y="4.5">${E(s.id.replace('S', ''))}</text></g>`;
  function map({ under = '', over = '', zones = true, labels = true, roads = true, stations = false, zoneStyle = null, cls = '', label = '' } = {}) {
    const w = W();
    return `<svg class="km ${cls}" viewBox="0 0 ${w.box.w} ${w.box.h}" role="img" aria-label="${E(label || L(w.name))}">
      <rect class="km-land" width="${w.box.w}" height="${w.box.h}"/>
      ${zones ? w.zones.map(z => `<rect class="km-zone z-${z.type}" data-zone="${z.id}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"${zoneStyle ? ` style="${zoneStyle(z)}"` : ''}><title>${E(sector(z.id) + ' · ' + L(w.zoneTypes[z.type]))}</title></rect>`).join('') : ''}
      <path class="km-water" d="${w.water}"/>
      ${under}
      ${roads ? w.roads.map(r => `<path class="km-road${r.major ? ' major' : ''}" d="${r.d}"/>`).join('') : ''}
      ${labels ? w.zones.map(z => `<text class="km-zl" x="${z.x + 12}" y="${z.y + 22}">${E(iso(sector(z.id)))}</text>`).join('') : ''}
      ${stations ? w.stations.map(s => stationMark(s, typeof stations === 'function' ? stations(s) : '')).join('') : ''}
      ${over}
    </svg>`;
  }
  const scaleBar = (km = 1) => { const w = W(), u = km * 1000 / w.metresPerUnit; return `<g class="km-scale" transform="translate(${w.box.w - u - 24} ${w.box.h - 22})"><path d="M0 0 H${u} M0 -5 V5 M${u} -5 V5"/><text x="${u / 2}" y="-8">${km} km</text></g>`; };

  /* ------------------------------------------------------------------ link chart */
  function network({ nodes, links, sel = null, key = 'nw', w = 600, h = 380, label = '' }) {
    const N = new Map(nodes.map(n => [n.id, n]));
    const lk = links.map(l => {
      const a = N.get(l.a), b = N.get(l.b); if (!a || !b) return '';
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      return `<g class="nw-link s-${l.status || 'confirmed'}${sel === l.id ? ' sel' : ''}"${key ? ` data-${key}-link="${E(l.id)}"` : ''}>
        <line class="nw-hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="nw-line" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" style="stroke-width:${(1.2 + 2.6 * (l.strength == null ? 0.5 : l.strength)).toFixed(2)}"/>
        ${l.tag ? `<text class="nw-tag" x="${mx}" y="${my - 5}">${E(iso(L(l.tag)))}</text>` : ''}</g>`;
    }).join('');
    const nd = nodes.map(n => {
      const r = n.r || 15;
      return `<g class="nw-node t-${n.type}${sel === n.id ? ' sel' : ''}${n.dim ? ' dim' : ''}${n.ring ? ' ring' : ''}"${key ? ` data-${key}-node="${E(n.id)}" role="button" tabindex="0"` : ''} transform="translate(${n.x} ${n.y})" aria-label="${E(L(n.label))}">
        <circle r="${r}"/>${n.icon ? svgIcon(n.icon, -r * 0.55, -r * 0.55, r * 1.1) : `<text class="nw-id" y="4">${E(n.short || '')}</text>`}
        <text class="nw-l" y="${n.up ? -r - 7 : r + 14}">${E(iso(L(n.label)))}</text></g>`;
    }).join('');
    return `<svg class="nw" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(label)}">${lk}${nd}</svg>`;
  }

  /* ------------------------------------------------------------------ charts */
  /* horizontal bars (HTML, follows the reading direction); items: { id, label, value, mark, cls } */
  const bars = (items, { max, unit = '', fmt = v => num(v), key = null, sel = null } = {}) => {
    const M = max || Math.max(...items.map(i => Math.max(i.value, i.mark || 0)), 1);
    return `<ul class="kt-bars">${items.map(it => `<li class="${it.cls || ''}${sel != null && sel === it.id ? ' sel' : ''}"${key ? ` data-${key}="${E(it.id)}" role="button" tabindex="0"` : ''}>
      <span class="kt-bl">${E(L(it.label))}</span><span class="kt-bt"><i style="width:${clamp(it.value / M * 100, 0.8, 100).toFixed(1)}%"></i>${it.mark != null ? `<b style="inset-inline-start:${clamp(it.mark / M * 100, 0, 100).toFixed(1)}%"></b>` : ''}</span>
      <span class="kt-bv">${E(fmt(it.value))}${E(unit)}</span></li>`).join('')}</ul>`;
  };
  /* stacked columns (SVG, time runs left to right in both languages); series: { id, label, cls, values[] } */
  function columns({ cats, series, max, target = null, h = 200, w = 640, key = null, sel = null, fmt = v => num(v) }) {
    const pad = { l: 34, r: 8, t: 12, b: 26 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const tot = cats.map((_, i) => series.reduce((a, s) => a + s.values[i], 0));
    const M = max || Math.max(...tot, target || 0) * 1.1, bw = iw / cats.length, y = v => pad.t + ih - v / M * ih;
    const ticks = [0, M / 2, M].map(v => `<line class="kt-grid" x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text class="kt-tick" x="${pad.l - 6}" y="${y(v) + 3.5}" text-anchor="end">${E(fmt(v))}</text>`).join('');
    const cols = cats.map((c, i) => {
      let acc = 0;
      const segs = series.map(s => { const v = s.values[i], y0 = y(acc), y1 = y(acc + v); acc += v; return `<rect class="kt-col ${s.cls}" x="${pad.l + i * bw + bw * 0.18}" y="${y1}" width="${bw * 0.64}" height="${Math.max(0, y0 - y1)}"><title>${E(L(c.label) + ' · ' + L(s.label) + ': ' + fmt(v))}</title></rect>`; }).join('');
      return `<g class="kt-cg${sel === c.id ? ' sel' : ''}"${key ? ` data-${key}="${E(c.id)}" role="button" tabindex="0" aria-label="${E(L(c.label) + ': ' + fmt(tot[i]))}"` : ''}><rect class="kt-chit" x="${pad.l + i * bw}" y="${pad.t}" width="${bw}" height="${ih}"/>${segs}<text class="kt-tick" x="${pad.l + i * bw + bw / 2}" y="${h - 8}" text-anchor="middle">${E(iso(L(c.label)))}</text></g>`;
    }).join('');
    const tl = target != null ? `<line class="kt-target" x1="${pad.l}" x2="${w - pad.r}" y1="${y(target)}" y2="${y(target)}"/>` : '';
    return `<svg class="kt-cols" viewBox="0 0 ${w} ${h}" dir="ltr">${ticks}${cols}${tl}</svg>`;
  }
  /* heat table; value(row, col) -> number; cells are buttons when key is given */
  function heat({ rows, cols, value, max, key = null, sel = null, fmt = v => num(v), caption = '' }) {
    const M = max || Math.max(...rows.flatMap(r => cols.map(c => value(r, c))), 1);
    return `<div class="kt-heat-wrap"><table class="kt-heat">${caption ? `<caption class="sr-only">${E(caption)}</caption>` : ''}
      <thead><tr><th></th>${cols.map(c => `<th scope="col">${E(L(c.label))}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr><th scope="row">${E(L(r.label))}</th>${cols.map(c => {
        const v = value(r, c), a = (0.06 + 0.8 * v / M).toFixed(3), id = r.id + '|' + c.id, on = sel === id;
        const inner = `<span style="--a:${a}">${v ? E(fmt(v)) : ''}</span>`;
        return `<td>${key ? `<button class="kt-cell${on ? ' sel' : ''}" data-${key}="${E(id)}" aria-label="${E(L(r.label) + ', ' + L(c.label) + ': ' + fmt(v))}">${inner}</button>` : `<div class="kt-cell">${inner}</div>`}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const spark = (values, { w = 120, h = 30, max = null, min = 0, cls = '' } = {}) => {
    const M = max != null ? max : Math.max(...values), m = min, n = values.length - 1;
    const pts = values.map((v, i) => `${(i / n * (w - 4) + 2).toFixed(1)},${(h - 2 - (v - m) / (M - m || 1) * (h - 4)).toFixed(1)}`).join(' ');
    return `<svg class="kt-spark ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  };
  const meter = (label, value, max = 100, tone = '') => `<div class="kt-meter ${tone}"><span>${E(label)}</span><b>${E(num(value))}${max === 100 ? '%' : ''}</b><i><em style="width:${clamp(value / max * 100, 0, 100).toFixed(1)}%"></em></i></div>`;

  /* ------------------------------------------------------------------ decision record */
  /* The record itself, without markup (testable on its own). Append-only: versions and reopenings
     are added, never removed or rewritten.
       record({ items, at, by, summary, absent })  refused (null) while locked; from v2 on it lists
                                                    only the items that changed since the last version
       reopen({ role, reason, note, at })          refused (null) unless locked, with a role and a reason */
  function ledger() {
    const log = [];
    let shut = false;
    const recs = () => log.filter(x => x.type === 'record');
    const keyOf = x => (x.key != null ? String(x.key) : typeof x.value === 'string' ? x.value : JSON.stringify(x.value == null ? '' : x.value));
    function diff(a, b, absent) {
      const A = new Map(a.map(x => [x.id, x])), B = new Map(b.map(x => [x.id, x])), out = [];
      for (const id of new Set([...b.map(x => x.id), ...a.map(x => x.id)])) {
        const p = A.get(id), q = B.get(id);
        if ((p ? p.key : null) !== (q ? q.key : null)) out.push(Object.freeze({ id, label: (q || p).label, from: p ? p.value : absent, to: q ? q.value : absent }));
      }
      return out;
    }
    return {
      locked: () => shut,
      version: () => recs().length,
      entries: () => log.slice(),
      record({ items = [], at = '', by = '', summary = '', absent = '' } = {}) {
        if (shut) return null;
        const snap = items.map(x => Object.freeze({ id: String(x.id), label: x.label, value: x.value, key: keyOf(x) }));
        const prev = recs().pop();
        const e = Object.freeze({ type: 'record', v: recs().length + 1, at, by, summary, items: Object.freeze(snap), changes: prev ? Object.freeze(diff(prev.items, snap, absent)) : null });
        log.push(e); shut = true;
        return e;
      },
      reopen({ role, reason, note = '', at = '' } = {}) {
        if (!shut || !role || !reason) return null;
        const e = Object.freeze({ type: 'reopen', at, role, reason, note: String(note).trim() });
        log.push(e); shut = false;
        return e;
      }
    };
  }
  /* The record on screen: a ledger per subject, the record banner, the inline reopening panel (never a
     browser dialog) and the change record. All text comes from o.t (see the header). */
  function recordLock(el, ctx, o) {
    const key = o.key, T = k => L(o.t[k]), V = v => (typeof v === 'function' ? v() : v);
    const books = new Map(), pid = key + '-panel', bid = key + '-banner';
    const cur = () => { const s = String(o.scope ? o.scope() : ''); if (!books.has(s)) books.set(s, { book: ledger(), panel: null }); return books.get(s); };
    const roles = () => V(o.roles) || [], reasons = () => V(o.reasons) || [];
    /* the time as on the shell's clock (its display time zone when the shell sets one), or a scripted clock */
    const zone = () => (typeof CONFIG !== 'undefined' && CONFIG && CONFIG.timezone) || undefined;
    const now = () => { if (o.clock) return o.clock(); const d = new Date(), f = { hour: '2-digit', minute: '2-digit' }; try { return d.toLocaleTimeString('en-GB', { ...f, timeZone: zone() }); } catch (e) { return d.toLocaleTimeString('en-GB', f); } };
    const bidi = s => '⁨' + s + '⁩';
    const ready = p => !!(p && p.role && p.reason);
    let focus = null;

    const options = (list, sel) => `<option value="">${E(T('lkChoose'))}</option>${list.map(x => `<option value="${E(x.id)}"${x.id === sel ? ' selected' : ''}>${E(L(x.label))}</option>`).join('')}`;
    function bannerHTML(c) {
      const last = c.book.entries().filter(x => x.type === 'record').pop();
      return `<div class="kt-lk-banner"><p id="${bid}"><span class="kt-lk-tag">${icon('lock')}<span>${E(T('lkLabel'))}</span></span><b>${E(fill(T('lkBanner'), { v: last.v, time: last.at, role: L(last.by) }))}</b></p>
        <button class="btn btn-ghost btn-sm" data-${key}-reopen aria-expanded="${!!c.panel}"${c.panel ? ` aria-controls="${pid}"` : ''} aria-describedby="${bid}">${icon('reset')} ${E(T('lkReopen'))}</button></div>`;
    }
    function panelHTML(p) {
      const ok = ready(p);
      return `<section class="kt-lk-panel" id="${pid}" aria-labelledby="${pid}-h">
        <h6 id="${pid}-h">${icon('shield')}<span>${E(T('lkReopenTitle'))}</span></h6>
        <p class="kt-lk-sup">${E(T('lkSupervisory'))}</p>
        <label class="mx-field"><span>${E(T('lkRoleL'))}</span><select data-${key}-role>${options(roles(), p.role)}</select></label>
        <label class="mx-field"><span>${E(T('lkReasonL'))}</span><select data-${key}-reason>${options(reasons(), p.reason)}</select></label>
        <label class="mx-field"><span>${E(T('lkNoteL'))}</span><textarea data-${key}-note rows="2" dir="auto">${E(p.note)}</textarea></label>
        <div class="kt-lk-acts"><button class="btn btn-primary btn-sm" data-${key}-confirm${ok ? '' : ' disabled'}>${icon('check')} ${E(T('lkConfirm'))}</button><button class="btn btn-ghost btn-sm" data-${key}-cancel>${E(T('lkCancel'))}</button></div>
        <small class="kt-lk-need"${ok ? ' hidden' : ''}>${E(T('lkNeed'))}</small>
      </section>`;
    }
    function logHTML(c) {
      const es = c.book.entries(), n = c.book.version();
      const change = x => `<li>${E(fill(T('lkChange'), { item: L(x.label), from: bidi(L(x.from)), to: bidi(L(x.to)) }))}</li>`;
      const row = x => (x.type === 'record'
        ? `<li class="kt-lk-r" tabindex="-1"><b>${icon('badge')}<span>${E(fill(T('lkRecorded'), { v: x.v, time: x.at, role: L(x.by) }))}</span></b>${x.changes == null ? (x.summary ? `<p>${E(L(x.summary))}</p>` : '') : x.changes.length ? `<ul>${x.changes.map(change).join('')}</ul>` : `<p>${E(fill(T('lkSame'), { v: x.v - 1 }))}</p>`}</li>`
        : `<li class="kt-lk-o" tabindex="-1"><b>${icon('reset')}<span>${E(fill(T('lkReopened'), { role: L(x.role.label), reason: L(x.reason.label), time: x.at }))}</span></b>${x.note ? `<p>${E(x.note)}</p>` : ''}</li>`);
      return `<section class="kt-lk-log" aria-label="${E(T('lkHistory'))}"><h6><span>${icon('list')}${E(T('lkHistory'))}</span>${n ? `<small>v${n}</small>` : ''}</h6>
        ${es.length ? `<ol>${es.map(row).join('')}</ol>` : `<p class="kt-lk-empty">${E(T('lkEmpty'))}</p>`}${o.t.lkSessionNote ? `<p class="kt-lk-note">${E(T('lkSessionNote'))}</p>` : ''}</section>`;
    }
    const inner = () => { const c = cur(), on = c.book.locked(); return (on ? bannerHTML(c) : '') + (on && c.panel ? panelHTML(c.panel) : '') + logHTML(c); };
    const html = () => `<div class="kt-lk${o.cls ? ' ' + o.cls : ''}" data-${key}-box>${inner()}</div>`;
    /* lock the decision controls (disabled, aria-disabled, still readable) and move the keyboard focus after a record step */
    function apply() {
      const on = cur().book.locked(), root = el.firstElementChild;
      if (root && o.cls) root.classList.toggle(o.cls + '-on', on);
      if (on) el.querySelectorAll(o.controls).forEach(n => { if ('disabled' in n) n.disabled = true; n.setAttribute('aria-disabled', 'true'); n.classList.add('kt-locked'); if (o.t.lkLockedTip) n.title = T('lkLockedTip'); });
      if (!focus) return;
      const f = focus; focus = null;
      const n = f === 'last' ? el.querySelector(`[data-${key}-box] .kt-lk-log ol > li:last-child`) : el.querySelector(`[data-${key}-${f}]`);
      if (n) n.focus();
    }
    const draw = () => { const n = el.querySelector(`[data-${key}-box]`); if (n) n.innerHTML = inner(); apply(); };
    const sync = () => { const ok = ready(cur().panel), b = el.querySelector(`[data-${key}-confirm]`), h = el.querySelector(`[data-${key}-box] .kt-lk-need`); if (b) b.disabled = !ok; if (h) h.hidden = ok; };
    const cancel = () => { cur().panel = null; focus = 'reopen'; draw(); };

    /* reopening: only through the person's own clicks, and only with an authorising role and a reason */
    ctx.on('click', `[data-${key}-reopen]`, () => { const c = cur(); if (!c.book.locked()) return; c.panel = c.panel ? null : { role: '', reason: '', note: '' }; focus = c.panel ? 'role' : 'reopen'; draw(); });
    ctx.on('change', `[data-${key}-role]`, (e, n) => { const p = cur().panel; if (p) { p.role = n.value; sync(); } });
    ctx.on('change', `[data-${key}-reason]`, (e, n) => { const p = cur().panel; if (p) { p.reason = n.value; sync(); } });
    ctx.on('input', `[data-${key}-note]`, (e, n) => { const p = cur().panel; if (p) p.note = n.value; });
    ctx.on('click', `[data-${key}-cancel]`, cancel);
    ctx.on('keydown', `[data-${key}-box] .kt-lk-panel`, e => { if (e.key === 'Escape') { e.preventDefault(); cancel(); } });
    ctx.on('click', `[data-${key}-confirm]`, () => {
      const c = cur(), p = c.panel; if (!p) return;
      const e = c.book.reopen({ role: roles().find(r => r.id === p.role), reason: reasons().find(r => r.id === p.reason), note: p.note, at: now() });
      if (!e) return sync();
      c.panel = null; focus = 'last';
      if (o.onChange) o.onChange(e); else draw();
    });
    /* the record step: the demonstration calls this from the person's click, once its own checks pass */
    function record() {
      const c = cur(); if (c.book.locked()) return null;
      const e = c.book.record({ items: o.items(), at: now(), by: V(o.role), summary: o.summary ? o.summary() : '', absent: V(o.absent) || T('lkNone') });
      c.panel = null; focus = 'reopen';
      return e;
    }
    return { record, locked: () => cur().book.locked(), version: () => cur().book.version(), entries: () => cur().book.entries(), html, apply };
  }
  recordLock.ledger = ledger;

  window.FAIN_KIT = {
    L, fill, E, iso, icon, svgIcon, kind, reduced, content, strings, caseOf, num, pct, val, clamp,
    demo, patch, keepFocus, head, seg, acts, dec, note, box, gate, legend, pill, player,
    world: W, sector, travelMin, stationMark, map, scaleBar, network, bars, columns, heat, spark, meter,
    recordLock
  };
})();
