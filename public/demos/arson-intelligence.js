'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 03, ARSON & CRIMINAL INTELLIGENCE

   Four live demonstrations, one per use case, on the synthetic series SR-0310
   (cases/sr-0310.js): twelve small fires in Sectors C and D of the synthetic district.
     linkage    cross-case linkage: a pairwise similarity matrix built from recorded features,
                a feature-by-feature comparison of the selected pair, suggested pairs that the
                analyst marks as linked, not linked or needing more information, an arc chart of
                the series as it results from those decisions only, and the tasking gate
     network    relationship analysis: pseudonymous people, vehicles, phones and addresses linked
                to incidents, each link with its provenance and strength; proposed links wait for
                the analyst; only entities with a confirmed link to an incident are in scope
     patterns   geographic and temporal patterns: the district map played week by week, a density
                layer, weekly counts and a time-of-day by weekday table, with stated uncertainty;
                the analyst chooses focus areas, time windows and measures for tasking
     intel      intelligence integration: five reports with suggested matches to incidents and
                entities; the analyst accepts or rejects each match, grades each report
                (illustrative scheme) and disseminates it within its handling code: every action is
                checked against the case's rules table, a breach is refused with the code, the
                restriction, who can authorise a change and the compliant routes, a permission request
                stays pending until the visitor simulates the originator's response, and every
                attempt is in a session audit; the gate assembles a structured summary from those
                decisions only (no generated text)

   Every analytic output is labelled as an indication; every choice is the analyst's and is
   labelled as a decision. Decisions are set only in the user's own event handlers. Nothing is
   stored: decisions last for the session on screen only.

   API: FAIN_DEMOS['arson-intelligence'][name].mount(element) returns { destroy }.
   Uses the shared kit (demos/kit.js); styles in demos/arson-intelligence.css (prefix ia-).
   ===================================================================== */
(function () {
  const K = window.FAIN_KIT, U = K.strings('arson-intelligence'), C = () => K.caseOf('arson-intelligence');
  const { L, E, fill, iso, icon, kind, head, seg, acts, dec, note, box, gate, legend, pill, num, val } = K;
  /* keeps a number with its unit, or a list of identifiers, in its own order inside an Arabic sentence */
  const q = s => '\u2066' + s + '\u2069';

  /* ------------------------------------------------------------------ shared helpers */
  const byId = (list, id) => list.find(x => x.id === id);
  const inc = id => byId(C().incidents, id);
  const short = id => id.slice(-2);
  /* an identifier such as FI-1902 never breaks at its hyphen (word joiner) */
  const nb = id => id.replace('-', '-\u2060');
  const hour = t => +t.slice(0, 2);
  const band = t => (hour(t) < 6 ? 'night' : hour(t) < 18 ? 'day' : 'evening');
  const km = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * K.world().metresPerUnit / 1000;
  const dayName = i => L(C().weekdays[i]);
  const fmtDate = d => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  const when = i => `${dayName(i.day)} ${fmtDate(i.date)} · ${i.time}`;
  const pad = n => String(n).padStart(2, '0');
  const secs = t => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + (s || 0); };
  const hms = n => [Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60].map(pad).join(':');

  /* linkage: each feature agrees, differs, or is unknown when either record lacks the value */
  const UNKNOWN = { method: ['unknown'], accelerant: ['pending', 'notsampled'] };
  function compare(a, b) {
    const R = C().linkage;
    return R.features.map(f => {
      let s;
      if (f.id === 'tod') s = band(a.time) === band(b.time) ? 'agree' : 'differ';
      else if (f.id === 'day') { const d = Math.abs(a.day - b.day); s = Math.min(d, 7 - d) <= 1 ? 'agree' : 'differ'; }
      else if (f.id === 'distance') s = km(a, b) <= R.nearKm ? 'agree' : 'differ';
      else { const u = UNKNOWN[f.id] || [], x = a[f.id], y = b[f.id]; s = x == null || y == null || u.includes(x) || u.includes(y) ? 'unknown' : x === y ? 'agree' : 'differ'; }
      return { id: f.id, s };
    });
  }
  function score(a, b) {
    const c = compare(a, b), ag = c.filter(x => x.s === 'agree').length, kn = c.filter(x => x.s !== 'unknown').length;
    return { c, sim: kn ? Math.round(100 * ag / kn) : 0, known: kn };
  }
  function featureValue(f, i) {
    const k = C();
    if (f === 'tod') return `${i.time} · ${L(k.bands[band(i.time)])}`;
    if (f === 'day') return dayName(i.day);
    if (f === 'method') return L(k.methods[i.method]);
    if (f === 'material') return L(k.materials[i.material]);
    if (f === 'access') return L(k.access[i.access]);
    if (f === 'accelerant') return L(k.accelerant[i.accelerant]);
    return '';
  }

  /* ================================================================== 01 CROSS-CASE LINKAGE */
  const linkage = K.demo((el, ctx) => {
    const k = C(), list = k.incidents, R = k.linkage, F = R.features;
    const ix = id => list.findIndex(i => i.id === id);
    const pairKey = (x, y) => (ix(x) < ix(y) ? `${x}|${y}` : `${y}|${x}`);
    const SC = new Map();
    list.forEach((a, i) => list.forEach((b, j) => { if (i < j) SC.set(`${a.id}|${b.id}`, score(a, b)); }));
    /* each incident against every earlier one: the most recent at or above the threshold is suggested */
    const SUG = [];
    list.forEach((b, j) => { for (let i = j - 1; i >= 0; i--) if (SC.get(`${list[i].id}|${b.id}`).sim >= R.suggestAt) { SUG.push(`${list[i].id}|${b.id}`); break; } });
    const S = { sel: SUG[0], show: 'all', dec: {}, done: false };
    const isSug = p => SUG.includes(p);
    const low = p => SC.get(p).known <= R.lowKnown;
    const pending = () => SUG.filter(p => !S.dec[p]);
    const decName = d => L(byId(R.decisions, d).name);
    /* the series: incidents joined by the analyst's "linked" decisions, and nothing else */
    function series() {
      const parent = new Map(list.map(i => [i.id, i.id]));
      const find = x => (parent.get(x) === x ? x : find(parent.get(x)));
      Object.keys(S.dec).filter(p => S.dec[p] === 'linked').forEach(p => { const [a, b] = p.split('|'); parent.set(find(a), find(b)); });
      const groups = new Map();
      list.forEach(i => { const r = find(i.id); groups.set(r, [...(groups.get(r) || []), i.id]); });
      return [...groups.values()].filter(g => g.length > 1);
    }
    const statusPill = p => (S.dec[p] === 'linked' ? pill(U('stLinked'), 'human') : S.dec[p] === 'not' ? pill(U('stNot')) : S.dec[p] === 'info' ? pill(U('stInfo'), 'warn') : pill(U('stPending'), 'ai'));

    function matrix() {
      const cols = list.map(c => `<th scope="col">${E(c.id.slice(3))}</th>`).join('');
      const rows = list.map(r => `<tr><th scope="row">${E(r.id)}</th>${list.map(c => {
        if (r.id === c.id) return '<td><span class="ia-diag" aria-hidden="true"></span></td>';
        const p = pairKey(r.id, c.id), s = SC.get(p), d = S.dec[p];
        const cls = ['kt-cell', 'ia-c', isSug(p) ? 'sug' : '', d ? `d-${d}` : '', low(p) ? 'low' : '', S.sel === p ? 'sel' : '', S.show === 'sug' && !isSug(p) && !d ? 'faded' : ''].filter(Boolean).join(' ');
        const aria = `${q(p.replace('|', ', '))}: ${q(s.sim + '%')}, ${fill(U('lkKnown'), { n: s.known, t: F.length })}${isSug(p) ? ', ' + U('lkSuggested') : ''}${d ? ', ' + decName(d) : ''}`;
        return `<td><button class="${cls}" data-ia-lk-pair="${p}" aria-pressed="${S.sel === p}" aria-label="${E(aria)}"><span style="--a:${(0.04 + 0.72 * s.sim / 100).toFixed(3)}">${s.sim}</span></button></td>`;
      }).join('')}</tr>`).join('');
      return `<div class="kt-heat-wrap ia-mx-wrap"><table class="kt-heat ia-mx"><caption class="sr-only">${E(U('lkMatrix'))}</caption><thead><tr><th></th>${cols}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    /* arc chart: incidents on the ten-week axis; arcs for suggested and decided pairs */
    function arcs() {
      const X0 = 36, X1 = 964, base = 98, days = k.period.weeks * 7, from = Date.parse(k.period.from);
      const x = i => X0 + (Date.parse(i.date) - from) / 864e5 / days * (X1 - X0);
      const wk = (X1 - X0) / k.period.weeks;
      const grid = Array.from({ length: k.period.weeks + 1 }, (_, w) => `<line class="ia-arc-grid" x1="${X0 + w * wk}" y1="20" x2="${X0 + w * wk}" y2="${base + 6}"/>${w < k.period.weeks ? `<text class="ia-arc-wk" x="${X0 + w * wk + wk / 2}" y="13">${E(iso(String(w + 1)))}</text>` : ''}`).join('');
      const members = new Set(series().flat());
      const paths = [...new Set([...SUG, ...Object.keys(S.dec)])].map(p => {
        const d = S.dec[p]; if (d === 'not') return '';
        const [a, b] = p.split('|').map(inc), xa = x(a), xb = x(b), h = Math.min(72, 12 + Math.abs(xb - xa) * 0.3);
        return `<path class="ia-arc ${d ? `d-${d}` : 'sug'}${S.sel === p ? ' sel' : ''}" d="M${xa.toFixed(1)} ${base} Q ${((xa + xb) / 2).toFixed(1)} ${base - h * 2} ${xb.toFixed(1)} ${base}"/>`;
      }).join('');
      const dots = list.map((i, n) => `<g class="ia-arc-dot${members.has(i.id) ? ' in' : ''}" transform="translate(${x(i).toFixed(1)} ${base})"><title>${E(`${i.id} · ${when(i)}`)}</title><circle r="6"/><text y="${n % 2 ? 31 : 20}">${E(iso(short(i.id)))}</text></g>`).join('');
      return `<div class="ia-arcwrap" dir="ltr"><svg class="ia-arcs" viewBox="0 0 1000 136" dir="ltr" role="img" aria-label="${E(U('lkSeries'))}">${grid}${paths}${dots}</svg>
        <p class="ia-axis" dir="ltr"><span>${E(U('lkWeeks'))}</span></p></div>`;
    }
    function table() {
      const members = new Set(series().flat()), [a, b] = S.sel.split('|');
      return `<div class="ia-scroll"><table class="kt-table ia-inc">
        <thead><tr><th scope="col">${E(U('colIncident'))}</th><th scope="col">${E(U('colWhen'))}</th><th scope="col">${E(U('colPremises'))}</th><th scope="col">${E(U('colMethod'))}</th><th scope="col">${E(U('colAccelerant'))}</th><th scope="col">${E(U('colStatus'))}</th></tr></thead>
        <tbody>${list.map(i => `<tr class="${i.id === a || i.id === b ? 'sel' : ''}"><th scope="row"><span class="ia-id${members.has(i.id) ? ' in' : ''}">${E(i.id)}</span><small>${E(K.sector(i.sector))}</small></th>
          <td class="mono">${E(when(i))}</td><td>${E(L(k.premises[i.premises]))}</td><td>${E(L(k.methods[i.method]))}</td><td>${E(L(k.accelerant[i.accelerant]))}</td><td>${E(L(k.statuses[i.status]))}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function comparison() {
      const [ia, ib] = S.sel.split('|'), a = inc(ia), b = inc(ib), s = SC.get(S.sel);
      const MARK = { agree: ['✓', 'ok', U('mAgree')], differ: ['✕', 'no', U('mDiffer')], unknown: ['?', 'unk', U('mUnknown')] };
      const rows = s.c.map(c => {
        const [m, cls, txt] = MARK[c.s];
        const cells = c.id === 'distance' ? `<td colspan="2" class="mono">${E(q(`${num(km(a, b), 1)} km`))}</td>` : `<td>${E(featureValue(c.id, a))}</td><td>${E(featureValue(c.id, b))}</td>`;
        return `<tr class="r-${cls}"><th scope="row">${E(L(byId(F, c.id).name))}</th>${cells}<td><span class="ia-m ${cls}" aria-hidden="true">${m}</span><span class="sr-only">${E(txt)}</span></td></tr>`;
      }).join('');
      return `<div class="ia-pair-h"><b>${E(ia)}</b>${icon('link')}<b>${E(ib)}</b>${isSug(S.sel) ? pill(U('lkSuggested'), 'ai') : pill(U('lkNotSuggested'))}</div>
        <div class="ia-sim"><b>${s.sim}%</b><span>${E(U('lkSimText'))}</span><small>${E(fill(U('lkKnown'), { n: s.known, t: F.length }))}</small></div>
        ${low(S.sel) ? `<p class="mx-warn w-warn">${icon('alert')}<span>${E(U('lkLowNote'))}</span></p>` : ''}
        <div class="ia-scroll"><table class="kt-table ia-cmp"><thead><tr><th scope="col">${E(U('lkFeature'))}</th><th scope="col">${E(ia)}</th><th scope="col">${E(ib)}</th><th scope="col"><span class="sr-only">${E(U('lkResult'))}</span></th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="ia-notes"><b>${E(ia)}</b>${E(L(a.notes))}</p><p class="ia-notes"><b>${E(ib)}</b>${E(L(b.notes))}</p>`;
    }
    function decisionHTML() {
      const d = S.dec[S.sel], left = pending().length;
      return `<div class="ia-dec">${acts(R.decisions.map(o => ({ key: 'ia-lk-dec', val: o.id, label: L(o.name), on: d === o.id })), true)}
        ${d ? dec(fill(U('lkDecided'), { d: decName(d) })) : `<p class="dm-muted ia-small">${E(isSug(S.sel) ? U('lkDecideSug') : U('lkDecideAny'))}</p>`}
        ${left ? `<button class="btn btn-ghost btn-sm ia-next" data-ia-lk-next>${icon('next')} ${E(fill(U('lkNext'), { n: left }))}</button>` : ''}</div>`;
    }
    function sugList() {
      return `<ul class="kt-list ia-sug">${SUG.map(p => {
        const [a, b] = p.split('|'), s = SC.get(p);
        return `<li class="${S.sel === p ? 'sel' : ''}${S.dec[p] ? ' done' : ''}"><button class="ia-sug-b" data-ia-lk-pair="${p}" data-ia-lk-from="list" aria-pressed="${S.sel === p}"><b>${E(a)}<i aria-hidden="true">·</i>${E(b)}</b><span class="ia-sug-m"><span class="mono">${E(q(`${s.sim}% · ${s.known}/${F.length}${low(p) ? ' !' : ''}`))}</span>${statusPill(p)}</span></button></li>`;
      }).join('')}</ul>`;
    }
    function doneText(groups) {
      const info = SUG.filter(p => S.dec[p] === 'info').length;
      return groups.length ? fill(U('lkGateDone'), { list: q(groups.map(g => g.map(nb).join(', ')).join(' | ')), n: info }) : U('lkGateNone');
    }
    const render = () => {
      const groups = series(), left = pending().length, members = groups.reduce((a, g) => a + g.length, 0);
      el.innerHTML = `<div class="dm ia-lk">
        <div class="dm-main">
          ${head('link', U('lkTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">${seg('ia-lk-show', [{ id: 'all', label: U('lkShowAll') }, { id: 'sug', label: U('lkShowSug') }], S.show, U('lkShow'))}
            <span class="ia-count">${E(fill(U('lkProgress'), { n: SUG.length - left, t: SUG.length }))}</span></div>
          ${matrix()}
          ${legend([['ia-lg sug', U('lgSuggested')], ['ia-lg linked', U('lgLinked')], ['ia-lg info', U('lgInfo')], ['ia-lg not', U('lgNot')], ['ia-lg low', U('lgLow')]])}
          ${note(U('lkCaution'), 'alert')}
          <section class="dm-box"><h6><span>${E(U('lkSeries'))}</span><small>${E(fill(U('lkSeriesN'), { n: members }))}</small></h6>${arcs()}
            ${legend([['ia-lg arc-sug', U('lgSuggested')], ['ia-lg arc-linked', U('lgLinked')], ['ia-lg arc-info', U('lgInfo')], ['ia-lg dot-in', U('lgMember')]])}</section>
          <section class="dm-box"><h6><span>${E(U('lkIncidents'))}</span><span class="dm-kinds">${kind('synthetic')}</span></h6>${table()}</section>
        </div>
        <aside class="dm-side">
          ${box(U('lkPair'), ['indication'], comparison())}
          ${box(U('lkDecide'), ['decision'], decisionHTML(), 'ia-decbox')}
          ${box(U('lkSugTitle'), ['indication'], sugList())}
          ${gate({ key: 'ia-lk-gate', label: U('lkGate'), ready: !left, wait: fill(U('lkGateWait'), { n: left }), done: S.done, doneText: doneText(groups) })}
        </aside>
      </div>`;
    };
    ctx.on('click', '[data-ia-lk-pair]', (e, t) => { S.sel = val(t, 'ia-lk-pair'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-lk-show]', (e, t) => { S.show = val(t, 'ia-lk-show'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-lk-dec]', (e, t) => { S.dec[S.sel] = val(t, 'ia-lk-dec'); S.done = false; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-lk-next]', () => {
      const p = pending(); if (!p.length) return;
      S.sel = p.find(x => SUG.indexOf(x) > SUG.indexOf(S.sel)) || p[0]; render();
      const b = el.querySelector('[data-ia-lk-dec]'); if (b) b.focus({ preventScroll: true });
    });
    ctx.on('click', '[data-ia-lk-gate]', () => { if (!pending().length) S.done = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 02 RELATIONSHIP AND NETWORK ANALYSIS */
  const network = K.demo((el, ctx) => {
    const k = C(), N = k.network, nodes = N.nodes, links = N.links;
    const S = { sel: 'L2', type: 'all', dec: {}, done: false };
    const node = id => byId(nodes, id), link = id => byId(links, id);
    const isInc = id => node(id).type === 'incident';
    const label = n => (n.label ? L(n.label) : n.id);
    const other = (l, id) => node(l.a === id ? l.b : l.a);
    const ICON = { incident: 'flame', person: 'user', vehicle: 'route', phone: 'pulse', address: 'home' };
    const proposed = links.filter(l => l.status === 'proposed');
    const pending = () => proposed.filter(l => !S.dec[l.id]);
    const status = l => (l.status !== 'proposed' ? 'context' : S.dec[l.id] === 'confirm' ? 'confirmed' : S.dec[l.id] === 'reject' ? 'rejected' : 'proposed');
    /* proportionality: in scope only with a confirmed link to an incident, and never a witness */
    const scopeLinks = id => links.filter(l => status(l) === 'confirmed' && ((l.a === id && isInc(l.b)) || (l.b === id && isInc(l.a))));
    const inScope = n => n.type !== 'incident' && n.subject !== false && scopeLinks(n.id).length > 0;
    const strength = v => (v < 0.4 ? U('stLow') : v < 0.7 ? U('stMedium') : U('stHigh'));
    const stPill = l => { const s = status(l); return s === 'confirmed' ? pill(U('nwStConfirmed'), 'human') : s === 'rejected' ? pill(U('nwStRejected')) : s === 'context' ? pill(U('nwStContext')) : pill(U('stPending'), 'ai'); };

    function chart() {
      const vis = links.filter(l => S.type === 'all' || l.type === S.type);
      return K.network({ key: 'ia-nw', w: N.w, h: N.h, sel: S.sel, label: U('nwTitle'),
        nodes: nodes.map(n => ({ id: n.id, type: n.type, x: n.x, y: n.y, icon: ICON[n.type], label: label(n), r: n.type === 'incident' ? 17 : 15, dim: n.type !== 'incident' && !inScope(n), ring: inScope(n) })),
        links: vis.map(l => ({ id: l.id, a: l.a, b: l.b, status: status(l), strength: l.strength, tag: S.sel === l.id ? l.record : null })) });
    }
    function linkDetail(l) {
      const d = S.dec[l.id];
      return `<div class="ia-nw-h"><b>${E(label(node(l.a)))}</b>${icon('link')}<b>${E(label(node(l.b)))}</b></div>
        <p class="ia-pills">${pill(L(N.types[l.type]))}${pill(fill(U('nwStrength'), { s: strength(l.strength), v: num(l.strength, 2) }), l.strength >= 0.7 ? 'ok' : l.strength >= 0.4 ? 'warn' : 'stop')}${pill(l.record, 'ai')}${stPill(l)}</p>
        <p class="ia-text">${E(L(l.text))}</p>
        ${l.status === 'context' ? note(U('nwContext'))
          : `<div class="ia-dec"><p class="dm-sub ia-dsub"><span>${E(U('nwDecide'))}</span>${kind('decision')}</p>${acts([{ key: 'ia-nw-dec', val: 'confirm', label: U('nwConfirm'), on: d === 'confirm', icon: 'check' }, { key: 'ia-nw-dec', val: 'reject', label: U('nwReject'), on: d === 'reject', icon: 'close' }], true)}
            ${d ? dec(d === 'confirm' ? U('nwConfirmed') : U('nwRejected')) : ''}</div>`}`;
    }
    function nodeDetail(n) {
      const ls = links.filter(x => x.a === n.id || x.b === n.id);
      const scope = n.type === 'incident' ? ['inc', U('nwIsIncident')] : n.subject === false ? ['wit', U('nwWitness')]
        : inScope(n) ? ['in', fill(U('nwInScope'), { list: scopeLinks(n.id).map(x => other(x, n.id).id).join(', ') })] : ['out', U('nwOutScope')];
      const text = n.note ? L(n.note) : L(inc(n.id).notes);
      return `<div class="ia-nw-h">${icon(ICON[n.type])}<b>${E(label(n))}</b>${pill(L(N.nodeTypes[n.type]))}</div>
        <p class="ia-text">${E(text)}</p><p class="ia-scope s-${scope[0]}">${E(scope[1])}</p>
        <p class="dm-sub">${E(U('nwLinks'))}</p>
        <ul class="ia-nw-ls">${ls.map(x => `<li><button data-ia-nw-pick="${x.id}"><i class="ia-ls s-${status(x)}" aria-hidden="true"></i><span>${E(label(other(x, n.id)))}</span><small>${E(L(N.types[x.type]))}</small></button></li>`).join('')}</ul>`;
    }
    function pendingList() {
      return `<ul class="kt-list ia-sug">${proposed.map(l => `<li class="${S.sel === l.id ? 'sel' : ''}${S.dec[l.id] ? ' done' : ''}"><button class="ia-sug-b" data-ia-nw-pick="${l.id}" data-ia-nw-from="list" aria-pressed="${S.sel === l.id}"><b>${E(label(node(l.a)))}<i aria-hidden="true">·</i>${E(label(node(l.b)))}</b><span class="ia-sug-m"><span>${E(L(N.types[l.type]))}</span>${stPill(l)}</span></button></li>`).join('')}</ul>`;
    }
    function scopeHTML() {
      const ents = nodes.filter(n => n.type !== 'incident'), yes = ents.filter(inScope), no = ents.filter(n => !inScope(n));
      return `<p class="dm-sub">${E(fill(U('nwInN'), { n: yes.length }))}</p>
        ${yes.length ? `<p class="ia-chips">${yes.map(n => `<span class="ia-chip in">${E(label(n))}</span>`).join('')}</p>` : `<p class="dm-muted ia-small">${E(U('nwNoneIn'))}</p>`}
        <p class="dm-sub">${E(fill(U('nwOutN'), { n: no.length }))}</p><p class="ia-chips">${no.map(n => `<span class="ia-chip">${E(label(n))}</span>`).join('')}</p>
        ${note(U('nwProportion'), 'lock')}`;
    }
    const render = () => {
      const l = link(S.sel), n = node(S.sel), left = pending().length;
      const c = proposed.filter(x => S.dec[x.id] === 'confirm').length, r = proposed.filter(x => S.dec[x.id] === 'reject').length;
      const inN = nodes.filter(inScope).length;
      el.innerHTML = `<div class="dm ia-nw">
        <div class="dm-main">
          ${head('network', U('nwTitle'), ['synthetic', 'indication'])}
          <p class="ia-banner">${icon('alert')}<span><b>${E(U('nwAssocT'))}</b>${E(U('nwAssoc'))}</span></p>
          <div class="dm-tools">${seg('ia-nw-type', [{ id: 'all', label: U('nwAll') }, ...Object.keys(N.types).map(id => ({ id, label: N.types[id] }))], S.type, U('nwFilter'))}
            <span class="ia-count">${E(fill(U('nwProgress'), { n: proposed.length - left, t: proposed.length }))}</span></div>
          <div class="dm-plan ia-nw-chart" dir="ltr">${chart()}</div>
          ${legend([['ia-lg ln-proposed', U('lgProposed')], ['ia-lg ln-confirmed', U('lgConfirmed')], ['ia-lg ln-rejected', U('lgRejected')], ['ia-lg ln-context', U('lgContext')], ['ia-lg n-dim', U('lgDimmed')]])}
          <p class="dm-muted ia-small">${E(U('nwHelp'))}</p>
        </div>
        <aside class="dm-side">
          ${box(l ? U('nwLink') : U('nwEntity'), l && l.status === 'proposed' ? ['indication'] : ['synthetic'], l ? linkDetail(l) : nodeDetail(n))}
          ${box(U('nwPending'), ['indication'], pendingList())}
          ${box(U('nwScope'), ['decision'], scopeHTML())}
          ${gate({ key: 'ia-nw-gate', label: U('nwGate'), ready: !left, wait: fill(U('nwGateWait'), { n: left }), done: S.done, doneText: fill(U('nwGateDone'), { c, r, n: inN }) })}
        </aside>
      </div>`;
    };
    const pick = id => { S.sel = id; K.keepFocus(el, render); };
    ctx.on('click', '[data-ia-nw-node]', (e, t) => pick(val(t, 'ia-nw-node')));
    ctx.on('keydown', '[data-ia-nw-node]', (e, t) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(val(t, 'ia-nw-node')); } });
    ctx.on('click', '[data-ia-nw-link]', (e, t) => pick(val(t, 'ia-nw-link')));
    ctx.on('click', '[data-ia-nw-pick]', (e, t) => pick(val(t, 'ia-nw-pick')));
    ctx.on('click', '[data-ia-nw-type]', (e, t) => { S.type = val(t, 'ia-nw-type'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-nw-dec]', (e, t) => { if (link(S.sel) && link(S.sel).status === 'proposed') { S.dec[S.sel] = val(t, 'ia-nw-dec'); S.done = false; } K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-nw-gate]', () => { if (!pending().length) S.done = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 03 GEOGRAPHIC AND TEMPORAL PATTERNS */
  const patterns = K.demo((el, ctx) => {
    const k = C(), P = k.patterns, list = k.incidents, V = P.view, W = k.period.weeks;
    const S = { week: W, layer: 'density', cell: null, areas: {}, windows: {}, measures: {}, done: false };
    const visible = () => list.filter(i => i.week <= S.week);
    const bandOf = i => P.bands.find(b => hour(i.time) >= b.from && hour(i.time) < b.to);
    const inCell = i => { const [b, d] = S.cell.split('|'); return bandOf(i).id === b && `d${i.day}` === d; };
    const peak = i => P.peak.days.includes(i.day) && hour(i.time) >= P.peak.from && hour(i.time) < P.peak.to;
    const chosen = (items, st) => items.filter(o => st[o.id]);
    const ready = () => chosen(P.areas, S.areas).length > 0 && chosen(P.windows, S.windows).length > 0 && chosen(P.measures, S.measures).length > 0;
    const countText = () => fill(U('ptShown'), { n: visible().length, t: list.length, w: S.week });

    function mapHTML() {
      const vis = visible();
      const dens = S.layer === 'density' ? `<defs><radialGradient id="ia-dens-g"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".4"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient></defs>${vis.map(i => `<circle class="ia-dens" cx="${i.x}" cy="${i.y}" r="62" fill="url(#ia-dens-g)"/>`).join('')}` : '';
      const areas = P.areas.map((a, n) => `<g class="ia-area${S.areas[a.id] ? ' on' : ''}"><title>${E(`A${n + 1} · ${L(a.name)}`)}</title><circle cx="${a.x}" cy="${a.y}" r="${a.r}"/><text x="${(a.x + a.r * 0.74 + 2).toFixed(1)}" y="${(a.y - a.r * 0.74 - 2).toFixed(1)}">${E(iso(`A${n + 1}`))}</text></g>`).join('');
      const pins = vis.map(i => {
        const now = i.week === S.week, cls = S.cell ? (inCell(i) ? ' hit' : ' off') : '';
        return `<g class="ia-pin s-${i.status}${cls}${now ? ' new' : ''}" transform="translate(${i.x} ${i.y})"><title>${E(`${i.id} · ${when(i)} · ${L(k.premises[i.premises])} · ${L(k.statuses[i.status])}`)}</title>${now ? '<circle class="ia-pin-r" r="12"/>' : ''}<circle r="8.5"/><text y="3.2">${E(iso(short(i.id)))}</text></g>`;
      }).join('');
      const u = 1000 / K.world().metresPerUnit, sx = V.x + V.w - u - 18, sy = V.y + V.h - 12;
      const scale = `<g class="km-scale" transform="translate(${sx.toFixed(1)} ${sy})"><path d="M0 0 H${u.toFixed(1)} M0 -5 V5 M${u.toFixed(1)} -5 V5"/><text x="${(u / 2).toFixed(1)}" y="-8">${E(iso('1 km'))}</text></g>`;
      return K.map({ under: dens, over: areas + pins + scale, label: U('ptMap'), cls: 'ia-pt-map' }).replace(/viewBox="[^"]*"/, `viewBox="${V.x} ${V.y} ${V.w} ${V.h}"`);
    }
    function weeksHTML() {
      const cats = Array.from({ length: W }, (_, w) => ({ id: `w${w + 1}`, label: String(w + 1) }));
      const count = (w, s) => (w <= S.week ? list.filter(i => i.week === w && i.sector === s).length : 0);
      return K.columns({ cats, series: ['C', 'D'].map((s, j) => ({ id: s, label: K.sector(s), cls: j ? 'c3' : 'c1', values: cats.map((_, w) => count(w + 1, s)) })), max: 4, h: 150, w: 520, key: 'ia-pt-col', sel: `w${S.week}` });
    }
    function heatHTML() {
      const vis = visible();
      return K.heat({ rows: P.bands, cols: k.weekdays.map((d, i) => ({ id: `d${i}`, label: d })), max: 4, key: 'ia-pt-cell', sel: S.cell, caption: U('ptHeat'),
        value: (r, c) => vis.filter(i => bandOf(i).id === r.id && `d${i.day}` === c.id).length });
    }
    function indications() {
      const vis = visible(), t = vis.length;
      if (t < 3) return `<p class="dm-muted ia-small">${E(U('ptTooFew'))}</p>`;
      const d = vis.filter(i => i.sector === 'D').length, p = vis.filter(peak).length;
      return `<ul class="kt-list ia-ind">
        <li><b>${icon('map')}${E(U('ptClusterT'))}</b><p>${E(fill(U('ptCluster'), { n: d, t }))}</p></li>
        <li><b>${icon('clock')}${E(U('ptPeakT'))}</b><p>${E(fill(U('ptPeak'), { n: p, t }))}</p></li>
        <li class="warn"><b>${icon('alert')}${E(U('ptUncertainT'))}</b><p>${E(fill(U('ptUncertain'), { t, p: Math.round(100 / t) }))}</p></li></ul>`;
    }
    function decisions() {
      const grp = (title, items, key, st) => `<p class="dm-sub">${E(title)}</p>${acts(items.map(o => ({ key, val: o.id, label: o.label, on: !!st[o.id] })), true)}`;
      return grp(U('ptAreas'), P.areas.map((a, n) => ({ id: a.id, label: `A${n + 1} · ${L(a.name)}` })), 'ia-pt-area', S.areas)
        + grp(U('ptWindows'), P.windows.map(w => ({ id: w.id, label: L(w.name) })), 'ia-pt-win', S.windows)
        + grp(U('ptMeasures'), P.measures.map(m => ({ id: m.id, label: L(m.name) })), 'ia-pt-measure', S.measures);
    }
    function doneText() {
      const names = (items, st) => chosen(items, st).map(o => L(o.name)).join(', ');
      return fill(U('ptGateDone'), { a: names(P.areas, S.areas), w: names(P.windows, S.windows), m: names(P.measures, S.measures) });
    }
    const pl = K.player(el, ctx, { key: 'ia-pt-wk', min: 1, max: W, step: 1, interval: 650, label: U('ptWeek'),
      get: () => S.week, set: v => { S.week = v; update(); }, out: v => fill(U('ptWeekOut'), { n: v }) });
    const render = () => {
      el.innerHTML = `<div class="dm ia-pt">
        <div class="dm-main">
          ${head('map', U('ptTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">${seg('ia-pt-layer', [{ id: 'pins', label: U('ptPins') }, { id: 'density', label: U('ptDensity') }], S.layer, U('ptLayers'))}
            <span class="ia-count" data-ia-pt-count>${E(countText())}</span></div>
          <div class="dm-plan ia-pt-mapwrap" dir="ltr"><div class="ia-pt-mapin" data-ia-pt-map>${mapHTML()}</div></div>
          ${pl.html()}
          ${legend([['ia-lg p-incendiary', L(k.statuses.incendiary)], ['ia-lg p-undetermined', L(k.statuses.undetermined)], ['ia-lg p-open', L(k.statuses.open)], ['ia-lg area', U('lgArea')], ['ia-lg area-on', U('lgAreaOn')]])}
          <div class="dm-row">
            ${box(U('ptWeekly'), ['synthetic'], `<div class="ia-cols" data-ia-pt-cols>${weeksHTML()}</div>${legend([['ia-lg sc-c', K.sector('C')], ['ia-lg sc-d', K.sector('D')]])}<p class="dm-muted ia-small">${E(U('ptWeeklyHelp'))}</p>`)}
            ${box(U('ptHeat'), ['indication'], `<div data-ia-pt-heat>${heatHTML()}</div><p class="dm-muted ia-small">${E(U('ptHeatHelp'))}</p>`)}
          </div>
        </div>
        <aside class="dm-side">
          ${box(U('ptIndications'), ['indication'], `<div data-ia-pt-ind>${indications()}</div>`)}
          ${box(U('ptDecide'), ['decision'], decisions())}
          ${note(U('ptDisplacement'), 'alert')}
          ${note(U('ptOverPolicing'), 'scale')}
          ${gate({ key: 'ia-pt-gate', label: U('ptGate'), ready: ready(), wait: U('ptGateWait'), done: S.done, doneText: doneText() })}
        </aside>
      </div>`;
    };
    /* light update while the week player runs: map, charts and indications only */
    function update() {
      if (!el.querySelector('[data-ia-pt-map]')) return render();
      K.patch(el, '[data-ia-pt-map]', mapHTML()); K.patch(el, '[data-ia-pt-cols]', weeksHTML()); K.patch(el, '[data-ia-pt-heat]', heatHTML());
      K.patch(el, '[data-ia-pt-ind]', indications()); K.patch(el, '[data-ia-pt-count]', E(countText()));
    }
    ctx.on('click', '[data-ia-pt-layer]', (e, t) => { S.layer = val(t, 'ia-pt-layer'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-pt-col]', (e, t) => { pl.stop(); S.week = +val(t, 'ia-pt-col').slice(1); K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-pt-cell]', (e, t) => { const c = val(t, 'ia-pt-cell'); S.cell = S.cell === c ? null : c; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-pt-area]', (e, t) => { const id = val(t, 'ia-pt-area'); S.areas[id] = !S.areas[id]; S.done = false; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-pt-win]', (e, t) => { const id = val(t, 'ia-pt-win'); S.windows[id] = !S.windows[id]; S.done = false; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-pt-measure]', (e, t) => { const id = val(t, 'ia-pt-measure'); S.measures[id] = !S.measures[id]; S.done = false; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-pt-gate]', () => { if (ready()) S.done = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 04 CRIMINAL INTELLIGENCE INTEGRATION */
  /* the handling check, with no DOM and no state: may a report with handling code `code` go to a
     recipient at a level (the `full` report or a `sanitised` summary), or be put to a use (level
     `use`)? Decided by the case's rules table alone (cases/sr-0310.js, intel.handling): `share`
     gives the most each recipient may receive, `uses` the permitted uses. `agreed` lists the
     recipients and uses the report's authority has agreed to: only the visitor's explicit,
     simulated response ever puts one there. */
  const RANK = { sanitised: 1, full: 2 };
  function check(rules, code, act, agreed = []) {
    const H = rules && rules[code];
    if (!H || !act) return { ok: false, why: 'code' };
    if (act.level === 'use') {
      if ((H.uses || []).includes(act.to)) return { ok: true, basis: 'code' };
      return agreed.includes(act.to) ? { ok: true, basis: 'consent' } : { ok: false, why: 'use' };
    }
    if (!RANK[act.level]) return { ok: false, why: 'level' };
    const top = (H.share || {})[act.to] || null;
    if (top && RANK[top] >= RANK[act.level]) return { ok: true, basis: 'code' };
    if (agreed.includes(act.to)) return { ok: true, basis: 'consent' };
    return { ok: false, why: top ? 'level' : 'recipient', top };
  }
  /* the compliant routes offered when an action is refused, from the same table: a sanitised summary
     where the code permits one for that recipient, the recipients of the full report not yet reached
     (the permitted group), and a request to the report's authority unless one is already recorded */
  function routes(rules, code, act, shared = {}, asked = {}) {
    const H = rules && rules[code], out = [];
    if (!H || !act) return out;
    if (act.level !== 'use') {
      const s = { to: act.to, level: 'sanitised' };
      if (check(rules, code, s).ok && !shared[act.to]) out.push({ route: 'sanitised', acts: [s] });
      const group = Object.keys(H.share || {}).filter(id => H.share[id] === 'full' && (shared[id] || {}).level !== 'full');
      if (group.length) out.push({ route: 'group', acts: group.map(id => ({ to: id, level: 'full' })) });
    }
    if (!asked[act.to]) out.push({ route: 'request', acts: [{ to: act.to, level: act.level }] });
    return out;
  }

  const intel = K.demo((el, ctx) => {
    const k = C(), N = k.intel, reps = N.reports, M = N.matches;
    const S = { rep: reps[0].id, m: null, match: {}, src: {}, info: {}, dis: {}, none: {}, req: {}, block: {}, log: [], t: 0, done: false };
    const rep = id => byId(reps, id);
    const matchesOf = r => M.filter(m => m.report === r);
    const accepted = r => matchesOf(r).filter(m => S.match[m.id] === 'accept');
    /* what has gone out: only what the handling check permitted, as { level, basis } per recipient or use */
    const disOf = r => S.dis[r] || {};
    /* requests to the report's authority: 'requested', then 'agreed' or 'declined' only by a simulated response */
    const reqOf = r => S.req[r] || {};
    const agreed = r => Object.keys(reqOf(r)).filter(x => reqOf(r)[x] === 'agreed');
    const hasDis = r => !!S.none[r] || Object.keys(disOf(r)).length > 0 || Object.keys(reqOf(r)).length > 0;
    const graded = r => !!(S.src[r] && S.info[r]);
    const included = () => reps.filter(r => accepted(r.id).length > 0);
    const readyRep = r => graded(r) && hasDis(r);
    const undecided = () => M.filter(m => !S.match[m.id]);
    const incomplete = () => included().filter(r => !readyRep(r.id));
    const ready = () => !undecided().length && !incomplete().length && included().length > 0;
    const targetLabel = id => { const n = byId(k.network.nodes, id); return n && n.label ? L(n.label) : id; };
    const toName = id => L((byId(N.recipients, id) || byId(N.uses, id) || { name: id }).name);
    const levelName = lv => (N.levels[lv] ? L(N.levels[lv]) : U('inLvUse'));
    const authority = r => N.authorities[r.authority];
    /* the audit, for the session only: every permitted, blocked or requested dissemination */
    const log = (r, to, level, out) => { S.t += 17; S.log.push({ t: hms(secs(N.session) + S.t), rep: r, to, level, code: rep(r).handling, out }); };
    const OUT = { permitted: ['inOutPermitted', 'ok'], blocked: ['inOutBlocked', 'stop'], requested: ['inOutRequested', 'warn'], agreed: ['inOutAgreed', 'ai'], declined: ['inOutDeclined', ''] };

    function board() {
      return `<div class="ia-scroll"><table class="ia-board">
        <thead><tr><th scope="col">${E(U('inReport'))}</th>${N.targets.map(c => `<th scope="col">${E(c)}</th>`).join('')}</tr></thead>
        <tbody>${reps.map(r => {
          const T = N.types[r.type], g = graded(r.id) ? S.src[r.id] + S.info[r.id] : '';
          return `<tr class="${S.rep === r.id ? 'sel' : ''}"><th scope="row"><button class="ia-rep-b" data-ia-in-rep="${r.id}" aria-pressed="${S.rep === r.id}">${icon(T.icon)}<b>${E(r.id)}</b><small>${E(L(T.name))}</small>${g ? `<span class="ia-grade-b">${E(g)}</span>` : ''}</button></th>${N.targets.map(c => {
            const m = M.find(x => x.report === r.id && x.target === c); if (!m) return '<td></td>';
            const d = S.match[m.id], aria = `${r.id}, ${targetLabel(c)}: ${d === 'accept' ? U('inAccepted') : d === 'reject' ? U('inRejected') : fill(U('inStrength'), { v: q(num(m.strength * 100) + '%') })}`;
            return `<td><button class="ia-mcell ${d ? `d-${d}` : 'sug'}${S.m === m.id ? ' sel' : ''}" data-ia-in-rep="${r.id}" data-ia-in-m="${m.id}" aria-label="${E(aria)}"><span>${d === 'accept' ? '✓' : d === 'reject' ? '✕' : `${num(m.strength * 100)}%`}</span></button></td>`;
          }).join('')}</tr>`;
        }).join('')}</tbody></table></div>`;
    }
    /* one row per recipient and per use: what has gone out, any request, and the action to try */
    function disRow(r, x, level) {
      const cur = disOf(r.id)[x.id], st = reqOf(r.id)[x.id], A = authority(r), who = L(A.name);
      const done = cur && (level === 'use' || cur.level === 'full');
      const status = (cur ? pill(level === 'use' ? U('inStUse') : cur.level === 'full' ? U('inStFull') : U('inStSanitised'), 'human') : '')
        + (cur && cur.basis === 'consent' ? `<small class="ia-dis-c">${E(fill(U('inByConsent'), { who }))}</small>` : '')
        + (st === 'requested' ? pill(fill(U('inStRequested'), { who }), 'warn') : st === 'agreed' ? pill(fill(U('inStAgreed'), { who }), 'ok') : st === 'declined' ? pill(fill(U('inStDeclined'), { who }), 'stop') : '');
      const label = level === 'use' ? U('inUseBtn') : cur ? U('inShareFull') : U('inShare');
      const btn = done ? '' : `<button class="btn btn-ghost btn-sm ia-dis-b" data-ia-in-act="${level}" data-id="${E(x.id)}">${icon(level === 'use' ? 'doc' : 'arrow')} ${E(label)}</button>`;
      const role = L(A.role), sim = st !== 'requested' ? '' : `<div class="ia-sim"><p><b>${E(fill(U('inSimulate'), { role }))}</b>${pill(U('inSimulated'), 'warn')}</p><small>${E(fill(U('inSimNote'), { role }))}</small>
        ${acts([{ key: 'ia-in-act', val: 'agree', id: x.id, label: U('inSimAgree'), icon: 'check' }, { key: 'ia-in-act', val: 'decline', id: x.id, label: U('inSimDecline'), icon: 'close' }], true)}</div>`;
      return `<li class="ia-dis-r${cur ? ' on' : ''}"><span class="ia-dis-n">${icon(level === 'use' ? 'doc' : 'users')}<b>${E(L(x.name))}</b></span><span class="ia-dis-s">${status}</span>${btn}${sim}</li>`;
    }
    /* the inline notice when the handling check refuses an action: the code, the restriction, who can
       authorise a change, and the compliant routes from the same rules table */
    function blockedHTML(r) {
      const b = S.block[r.id]; if (!b) return '';
      const to = toName(b.to), A = authority(r), who = L(A.name);
      const why = b.c.why === 'use' ? fill(U('inBlkUse'), { code: r.handling, to }) : b.c.why === 'level' ? fill(U('inBlkLevel'), { code: r.handling, to }) : fill(U('inBlkRecipient'), { code: r.handling, to });
      const R = routes(N.handling, r.handling, b, disOf(r.id), reqOf(r.id));
      const btn = x => (x.route === 'request' ? { key: 'ia-in-act', val: 'request', id: b.to, label: fill(U('inRouteRequest'), { who }), icon: 'user' }
        : x.route === 'sanitised' ? { key: 'ia-in-act', val: 'sanitised', id: b.to, label: fill(U('inRouteSanitised'), { to }), icon: 'shield' }
          : { key: 'ia-in-act', val: 'group', label: fill(U('inRouteGroup'), { list: x.acts.map(a => toName(a.to)).join(U('listSep')) }), icon: 'users' });
      const preview = R.some(x => x.route === 'sanitised') && r.sanitised ? `<p class="ia-sanit"><small>${E(U('inSanitisedT'))}</small><span>${E(L(r.sanitised))}</span></p>` : '';
      return `<div class="mx-warn w-stop ia-block" tabindex="-1" data-ia-in-blocked>${icon('lock')}<div class="ia-block-in">
        <p class="ia-block-h"><b>${E(fill(U('inBlockedT'), { code: r.handling }))}</b></p>
        <p>${E(why)}</p><p>${E(fill(U('inBlkWho'), { who, from: L(r.from) }))}</p>
        ${R.length ? `<p class="ia-routes-h">${E(U('inRoutes'))}</p>${acts(R.map(btn), true)}${preview}` : ''}</div></div>`;
    }
    function disHTML(r) {
      const H = N.handling[r.handling], any = Object.keys(disOf(r.id)).length > 0;
      return `<div class="ia-sec ia-dec ia-dis"><p class="dm-sub ia-dsub"><span>${E(U('inDissem'))}</span>${kind('decision')}</p>
        <p class="ia-code">${icon('lock')}<span><b class="mono">${E(r.handling)}</b>${E(L(H.rule))}</span></p>
        <ul class="ia-dis-l">${N.recipients.map(x => disRow(r, x, 'full')).join('')}${N.uses.map(x => disRow(r, x, 'use')).join('')}</ul>
        ${blockedHTML(r)}
        ${any ? '' : acts([{ key: 'ia-in-act', val: 'none', label: U('inNoDissemBtn'), on: !!S.none[r.id], icon: 'close' }], true)}
        ${S.none[r.id] && !any ? dec(U('inNoneRec')) : ''}</div>`;
    }
    function detail() {
      const r = rep(S.rep), T = N.types[r.type], H = N.handling[r.handling];
      const ms = matchesOf(r.id).map(m => {
        const d = S.match[m.id];
        return `<li class="${S.m === m.id ? 'sel' : ''}${d ? ' done' : ''}"><b>${icon('link')}<span>${E(targetLabel(m.target))}</span>${pill(fill(U('inStrength'), { v: q(num(m.strength * 100) + '%') }), 'ai')}</b><p>${E(L(m.reason))}</p>
          ${acts([{ key: 'ia-in-match', val: 'accept', id: m.id, label: U('inAccept'), on: d === 'accept', icon: 'check' }, { key: 'ia-in-match', val: 'reject', id: m.id, label: U('inReject'), on: d === 'reject', icon: 'close' }], true)}
          ${d ? dec(d === 'accept' ? U('inAccepted') : U('inRejected')) : ''}</li>`;
      }).join('');
      const grade = (key, grades, cur, title) => `<div class="ia-gr"><span>${E(title)}</span>${seg(key, grades.map(x => ({ id: x.id, label: x.id })), cur, title)}<small>${cur ? E(L(byId(grades, cur).name)) : '·'}</small></div>`;
      const decidedHere = matchesOf(r.id).every(m => S.match[m.id]);
      return `<article class="ia-rep">
        <header class="ia-rep-h"><span class="ia-rep-ic">${icon(T.icon)}</span><div><b>${E(r.id)} · ${E(L(T.name))}</b><small>${E(fill(U('inReceived'), { d: fmtDate(r.received), from: L(r.from) }))}</small></div>${pill(`${r.handling} · ${L(H.name)}`)}</header>
        <p class="ia-rep-t">${E(L(r.text))}</p>
        <div class="ia-sec"><p class="dm-sub ia-dsub"><span>${E(U('inMatches'))}</span>${kind('indication')}</p><ul class="kt-list ia-ml">${ms}</ul></div>
        <div class="ia-sec ia-dec"><p class="dm-sub ia-dsub"><span>${E(U('inGrading'))}</span>${kind('decision')}</p>${grade('ia-in-src', N.sourceGrades, S.src[r.id], U('inSource'))}${grade('ia-in-info', N.infoGrades, S.info[r.id], U('inInfo'))}<p class="dm-muted ia-small">${E(U('inIllustrative'))}</p></div>
        ${disHTML(r)}
        ${decidedHere && !accepted(r.id).length ? note(U('inNotIncluded')) : ''}
      </article>`;
    }
    function auditHTML() {
      const n = o => S.log.filter(x => x.out === o).length;
      const rows = S.log.slice().reverse().map(x => `<tr class="o-${x.out}"><td class="mono">${x.t}</td><td class="mono">${E(x.rep)}<small class="ia-aud-m">${x.t} · ${E(x.code)}</small></td><td>${E(toName(x.to))}<small>${E(levelName(x.level))}</small></td><td class="mono">${E(x.code)}</td><td>${pill(U(OUT[x.out][0]), OUT[x.out][1])}</td></tr>`).join('');
      return `<p class="ia-aud-n">${E(fill(U('inAuditN'), { p: n('permitted'), b: n('blocked'), q: n('requested') }))}</p>
        ${S.log.length ? `<div class="ia-scroll"><table class="kt-table ia-aud"><caption class="sr-only">${E(U('inAudit'))}</caption><thead><tr><th scope="col">${E(U('inColTime'))}</th><th scope="col">${E(U('inColReport'))}</th><th scope="col">${E(U('inColTo'))}</th><th scope="col">${E(U('inColCode'))}</th><th scope="col">${E(U('inColOutcome'))}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="dm-muted ia-small">${E(U('inAuditNone'))}</p>`}
        ${note(U('inAuditSession'), 'lock')}`;
    }
    function scheme() {
      const dl = items => `<dl class="ia-scheme">${items.map(x => `<div><dt>${E(x.id)}</dt><dd>${E(L(x.name))}${x.rule ? `<small>${E(L(x.rule))}</small>` : ''}</dd></div>`).join('')}</dl>`;
      const cols = [...N.recipients.map(x => ({ x, use: false })), ...N.uses.map(x => ({ x, use: true }))];
      const LV = { full: 'inRuleFull', sanitised: 'inRuleSanitised', yes: 'inRuleYes', no: 'inRuleNo' };
      const cell = (H, c) => { const v = c.use ? ((H.uses || []).includes(c.x.id) ? 'yes' : 'no') : (H.share || {})[c.x.id] || 'no'; return `<td class="l-${v}">${E(U(LV[v]))}</td>`; };
      const rules = `<div class="ia-scroll"><table class="ia-rules"><caption class="sr-only">${E(U('inRules'))}</caption>
        <thead><tr><th scope="col">${E(U('inColCode'))}</th>${cols.map(c => `<th scope="col"><span aria-hidden="true">${E(L(c.x.short))}</span><span class="sr-only">${E(L(c.x.name))}</span></th>`).join('')}</tr></thead>
        <tbody>${Object.keys(N.handling).map(id => `<tr><th scope="row">${E(id)}</th>${cols.map(c => cell(N.handling[id], c)).join('')}</tr>`).join('')}</tbody></table></div>`;
      return `<p class="dm-sub">${E(U('inSource'))}</p>${dl(N.sourceGrades)}<p class="dm-sub">${E(U('inInfo'))}</p>${dl(N.infoGrades)}
        <p class="dm-sub">${E(U('inHandlingCodes'))}</p>${dl(Object.keys(N.handling).map(id => ({ id, name: N.handling[id].name, rule: N.handling[id].rule })))}
        <p class="dm-sub">${E(U('inRules'))}</p>${rules}${note(U('inRulesNote'), 'lock')}${note(U('inIllustrative'))}`;
    }
    /* the recipients cell of the summary: only what the analyst disseminated within the code, and the requests still pending */
    function sentTo(r) {
      const d = disOf(r.id), A = authority(r), who = L(A.name);
      const out = Object.keys(d).map(to => {
        const x = d[to], name = x.level === 'sanitised' ? fill(U('inSumSanitised'), { to: toName(to) }) : toName(to);
        return E(x.basis === 'consent' ? `${name} ${fill(U('inSumConsent'), { who })}` : name);
      });
      const pend = Object.keys(reqOf(r.id)).filter(to => reqOf(r.id)[to] === 'requested');
      return (out.length ? out.join(E(U('listSep'))) : E(U('inNoDissem'))) + (pend.length ? `<small class="ia-flag">${E(fill(U('inSumPending'), { who, list: pend.map(toName).join(U('listSep')) }))}</small>` : '');
    }
    function summary() {
      const out = M.filter(m => S.match[m.id] === 'reject'), n = o => S.log.filter(x => x.out === o).length;
      return `<div class="ia-sum"><p class="ia-sum-h"><b>${E(fill(U('inSumHead'), { ref: k.ref }))}</b><small>${E(L(k.title))}</small></p>
        <div class="ia-scroll"><table class="kt-table ia-sum-t"><thead><tr><th scope="col">${E(U('inColReport'))}</th><th scope="col">${E(U('inColGrade'))}</th><th scope="col">${E(U('inColHandling'))}</th><th scope="col">${E(U('inColLinked'))}</th><th scope="col">${E(U('inColRecipients'))}</th></tr></thead>
        <tbody>${included().map(r => `<tr><th scope="row" class="mono">${E(r.id)}<small>${E(L(N.types[r.type].name))}</small></th><td class="mono">${E(S.src[r.id] + S.info[r.id])}</td><td class="mono">${E(r.handling)}</td><td class="mono">${accepted(r.id).map(m => E(m.target)).join(', ')}</td>
            <td>${sentTo(r)}</td></tr>`).join('')}</tbody></table></div>
        <p class="dm-muted ia-small">${E(out.length ? fill(U('inExcluded'), { list: out.map(m => q(`${m.report} (${m.target})`)).join(', ') }) : U('inNoneExcluded'))}</p>
        <p class="dm-muted ia-small">${E(fill(U('inSumAudit'), { p: n('permitted'), b: n('blocked'), q: n('requested') }))}</p>
        ${note(U('inTemplate'), 'doc')}</div>`;
    }
    const render = () => {
      const a = M.length - undecided().length, inc2 = included();
      el.innerHTML = `<div class="dm ia-in">
        <div class="dm-main">
          ${head('shield', U('inTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools"><span class="ia-count">${E(fill(U('inProgress'), { a, b: M.length, c: inc2.filter(r => readyRep(r.id)).length, d: inc2.length }))}</span></div>
          <section class="dm-box ia-boardbox"><h6><span>${E(U('inBoard'))}</span><span class="dm-kinds">${kind('indication')}</span></h6>${board()}
            ${legend([['ia-lg m-sug', U('lgMatch')], ['ia-lg m-accept', U('inAccepted')], ['ia-lg m-reject', U('inRejected')]])}</section>
          ${detail()}
        </div>
        <aside class="dm-side">
          ${box(U('inAudit'), [], auditHTML(), 'ia-audbox')}
          ${box(U('inScheme'), [], scheme())}
          ${gate({ key: 'ia-in-gate', label: U('inGate'), ready: ready(), wait: fill(U('inGateWait'), { m: undecided().length, r: incomplete().length }), done: S.done, doneText: fill(U('inGateDone'), { n: inc2.length }) })}
          ${S.done ? box(U('inSummary'), ['decision'], summary(), 'ia-sumbox') : ''}
        </aside>
      </div>`;
    };
    ctx.on('click', '[data-ia-in-rep]', (e, t) => { S.rep = val(t, 'ia-in-rep'); S.m = val(t, 'ia-in-m'); K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-in-match]', (e, t) => { S.match[val(t, 'id')] = val(t, 'ia-in-match'); S.done = false; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-in-src]', (e, t) => { S.src[S.rep] = val(t, 'ia-in-src'); S.done = false; K.keepFocus(el, render); });
    ctx.on('click', '[data-ia-in-info]', (e, t) => { S.info[S.rep] = val(t, 'ia-in-info'); S.done = false; K.keepFocus(el, render); });
    /* dissemination: every attempt goes through the handling check against the case's rules table. Only
       a permitted result is recorded; a refusal shows the notice; a request stays pending until the
       visitor, acting as the originator, simulates a response. Every attempt is in the audit. */
    ctx.on('click', '[data-ia-in-act]', (e, t) => {
      const r = S.rep, R = rep(r), a = val(t, 'ia-in-act'), to = val(t, 'id'), level = byId(N.uses, to) ? 'use' : 'full';
      let refused = false;
      if (a === 'none') { S.none[r] = !S.none[r]; S.block[r] = null; }
      else if (a === 'request') { if (!reqOf(r)[to]) { S.req[r] = { ...reqOf(r), [to]: 'requested' }; log(r, to, level, 'requested'); S.block[r] = null; } }
      else if (a === 'agree' || a === 'decline') { if (reqOf(r)[to] === 'requested') { S.req[r] = { ...reqOf(r), [to]: a === 'agree' ? 'agreed' : 'declined' }; log(r, to, level, a === 'agree' ? 'agreed' : 'declined'); } }
      else {
        const g = a === 'group' ? routes(N.handling, R.handling, S.block[r], disOf(r), reqOf(r)).find(x => x.route === 'group') : null;
        for (const x of a === 'group' ? (g ? g.acts : []) : [{ to, level: a }]) {
          const c = check(N.handling, R.handling, x, agreed(r));
          log(r, x.to, x.level, c.ok ? 'permitted' : 'blocked');
          if (c.ok) { S.dis[r] = { ...disOf(r), [x.to]: { level: x.level, basis: c.basis } }; S.none[r] = false; S.block[r] = null; } else { S.block[r] = { ...x, c }; refused = true; }
        }
      }
      S.done = false; K.keepFocus(el, render);
      if (refused) { const n = el.querySelector('[data-ia-in-blocked]'); if (n) n.focus(); }
    });
    ctx.on('click', '[data-ia-in-gate]', () => { if (ready()) S.done = true; K.keepFocus(el, render); });
    render();
  });
  /* the handling check and its routes, without the DOM, for the test suite */
  intel.check = check;
  intel.routes = routes;

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['arson-intelligence'] = { linkage, network, patterns, intel };
})();
