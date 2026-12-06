'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 05, INSURANCE & FINANCIAL FRAUD

   Four live demonstrations, one per use case, on the synthetic training case CL-7730
   (cases/cl-7730.js), built on the shared kit (demos/kit.js). Styles: demos/insurance-fraud.css.
     triage      suspicious claims: a queue of ten fire claims with explainable flags (why each was
                 raised and from which data); the claims handler decides per claim to proceed,
                 request information or refer. No automatic decline or referral; the flag count is
                 an indication only, and the queue is not ranked by it
     motive      financial motive analysis: 24 months of revenue, borrowing and overdue amounts with
                 dated events; the investigator marks each event relevant, explained or not relevant
                 and records the innocent explanation considered
     indicators  fraud risk indicators: eleven indicators in four groups, statuses set by the
                 investigator, illustrative weights and an indicative total; the referral decision
                 opens only once every indicator has a status, and needs a rationale
     entities    connections between entities and historical incidents: a link chart of companies,
                 persons, addresses, phones, policies, claims and incidents; the analyst confirms or
                 rejects each proposed link, and only confirmed links connect history to the case

   Every analytic output is labelled as an indication; every choice is the handler's, the
   investigator's or the analyst's and is labelled as a decision. Decisions are set only in the
   user's own event handlers. Nothing is stored and nothing is sent: state lives for the session
   on screen only.

   Decision record (kit recordLock), in all four: once the person records, the decision controls
   lock (the indications stay visible). Only a supervising role from the content (reopen.roles),
   with a reason, can reopen them, starting from the recorded values; the change record keeps
   every version and lists what changed.
   ===================================================================== */
(function () {
  const K = window.FAIN_KIT, U = K.strings('insurance-fraud'), C = () => K.caseOf('insurance-fraud');
  const { L, E, iso, fill, icon, kind, head, seg, acts, dec, note, box, gate, legend, pill, num, val } = K;
  /* keeps a Latin fragment such as "3 / 6" in one left-to-right run inside Arabic text */
  const ltr = s => '\u2066' + s + '\u2069';
  /* record references are plain codes, or bilingual where they read as a phrase */
  const txt = v => (typeof v === 'string' ? v : L(v));
  const NODE_ICON = { company: 'building', person: 'user', address: 'pin', phone: 'pulse', policy: 'doc', claim: 'ledger', incident: 'flame' };
  const field = (label, ctl) => `<label class="fr-field"><span>${E(label)}</span>${ctl}</label>`;
  const warn = (text, tone = 'warn') => `<p class="fr-warn w-${tone}">${icon('alert')}<span>${E(text)}</span></p>`;
  /* Enter or Space on a focusable SVG mark or row acts as a click */
  const keys = (el, ctx) => ctx.on('keydown', '[role="button"]', (e, t) => { if ((e.key === 'Enter' || e.key === ' ') && t.tagName !== 'BUTTON') { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  /* the decision record of a demonstration (kit recordLock): once recorded, its decision controls lock;
     only a supervising role from the content can reopen them, with a reason, and every version is kept */
  function lock(el, ctx, demo, o) {
    const c = K.content('insurance-fraud'), opt = x => ({ id: x.id, label: x.name });
    return K.recordLock(el, ctx, Object.assign({ key: `fr-${demo}-lk`, cls: 'fr-lk', t: c.ui,
      roles: c.reopen.roles.filter(r => r.demos.includes(demo)).map(opt), reasons: c.reopen.reasons.map(opt) }, o));
  }
  /* free text in the change record: shortened for reading (the full text is what is compared) */
  const clip = s => { const t = String(s || '').trim().replace(/\s+/g, ' '); return t ? (t.length > 72 ? t.slice(0, 70).trimEnd() + '…' : t) : U('lkNone'); };

  /* ================================================================== 01 SUSPICIOUS CLAIMS TRIAGE */
  const triage = K.demo((el, ctx) => {
    const Q = () => C().claims;
    const S = { sel: 'CL-7730', filter: 'all', dec: {} };
    const claim = id => Q().queue.find(c => c.id === id);
    const ft = id => Q().flagTypes.find(f => f.id === id);
    const opt = id => Q().options.find(o => o.id === id);
    const shown = () => Q().queue.filter(c => S.filter === 'all' || (S.filter === 'flagged' ? c.flags.length > 0 : !S.dec[c.id]));
    const decided = () => Q().queue.filter(c => S.dec[c.id]).length;
    const ready = () => decided() === Q().queue.length;
    const count = id => Q().queue.filter(c => S.dec[c.id] === id).length;
    /* closing the session records the triage; the claim decisions then stay locked until reopened */
    const R = lock(el, ctx, 'triage', {
      controls: '[data-fr-tri], [data-fr-tri-gate]', role: () => U('lkByHandler'), onChange: render,
      items: () => Q().queue.map(c => ({ id: c.id, label: c.id, value: S.dec[c.id] ? L(opt(S.dec[c.id]).text) : U('awaiting') })),
      summary: () => fill(U('triSum'), { p: count('proceed'), i: count('info'), r: count('refer') })
    });

    const flagCells = c => `<span class="fr-fl" aria-hidden="true">${Q().flagTypes.map(f => { const on = c.flags.some(x => x.f === f.id); return `<i class="${on ? 'on' : ''}" title="${E(f.id + ' · ' + L(f.name))}">${on ? E(f.id) : ''}</i>`; }).join('')}</span><b class="fr-fn">${c.flags.length}</b><span class="sr-only">${E(c.flags.map(x => L(ft(x.f).name)).join(', '))}</span>`;
    const row = c => `<tr class="${S.sel === c.id ? 'sel' : ''}${c.focus ? ' focus' : ''}" data-fr-row="${E(c.id)}">
      <th scope="row"><button class="fr-rowbtn" data-fr-claim="${E(c.id)}" aria-pressed="${S.sel === c.id}"><b>${E(c.id)}</b><small>${E(L(c.holder))}</small></button></th>
      <td class="fr-loss">${E(L(c.type))}</td>
      <td class="fr-mono fr-amt"><span class="fr-cur">AED </span>${E(num(c.amount))}</td>
      <td class="fr-flc">${flagCells(c)}</td>
      <td>${S.dec[c.id] ? pill(L(opt(S.dec[c.id]).text), 'human') : `<span class="fr-await">${E(U('awaiting'))}</span>`}</td></tr>`;

    function sideHTML() {
      const c = claim(S.sel), d = S.dec[c.id];
      const facts = `<dl class="fr-facts">
        <div><dt>${E(U('holderL'))}</dt><dd>${E(L(c.holder))}</dd></div>
        <div><dt>${E(U('amountL'))}</dt><dd class="fr-mono">AED ${E(num(c.amount))}</dd></div>
        <div><dt>${E(U('lossL'))}</dt><dd class="fr-mono">${E(c.loss)}</dd></div>
        <div><dt>${E(U('notifiedL'))}</dt><dd class="fr-mono">${E(c.notified)}</dd></div>
        <div><dt>${E(U('locationL'))}</dt><dd>${E(fill(U('sectorL'), { id: c.sector }))} <small class="fr-ni">${E(U('notInput'))}</small></dd></div>
        <div><dt>${E(U('tradeL'))}</dt><dd>${E(L(c.trade))} <small class="fr-ni">${E(U('notInput'))}</small></dd></div>
      </dl><p class="fr-type">${E(L(c.type))}</p><p class="dm-muted">${E(L(c.note))}</p>`;
      const flags = c.flags.length ? `<ul class="kt-list fr-flags">${c.flags.map(x => `<li><b><span class="kt-id warn">${E(x.f)}</span>${E(L(ft(x.f).name))}</b>
          <p><span class="sr-only">${E(U('whyRaised'))}: </span>${E(L(x.why))}</p>
          <p class="fr-data"><small class="fr-k">${E(U('dataUsed'))}</small> ${E(L(x.data))}</p></li>`).join('')}</ul>`
        : `<p class="dm-muted">${E(U('noFlags'))}</p>`;
      const choice = acts(Q().options.map(o => ({ key: 'fr-tri', val: o.id, label: L(o.text), on: d === o.id, disabled: R.locked(), icon: o.id === 'refer' ? 'shield' : o.id === 'info' ? 'doc' : 'check' })), true);
      const after = d ? dec(fill(U('triChosen'), { d: L(opt(d).text) })) + note(U(d === 'refer' ? 'referNote' : d === 'info' ? 'infoNote' : 'proceedNote')) : '';
      return box(`${c.id} · ${L(c.holder)}`, ['synthetic'], facts)
        + box(U('flagsTitle'), ['indication'], flags + `<p class="fr-notused"><small>${E(U('notUsed'))}</small>${Q().notUsed.map(n => `<span>${E(L(n))}</span>`).join('')}</p>`)
        + box(U('handlerDecision'), ['decision'], choice + after, 'fr-decbox')
        + gate({ key: 'fr-tri-gate', label: U('triGate'), ready: ready(), wait: fill(U('triGateWait'), { n: Q().queue.length - decided() }), done: R.locked(), doneText: fill(U('triGateDone'), { p: count('proceed'), i: count('info'), r: count('refer') }) })
        + R.html();
    }
    function render() {
      const q = Q(), list = shown();
      el.innerHTML = `<div class="dm fr-tri">
        <div class="dm-main">
          ${head('list', U('triTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">
            ${seg('fr-filter', [{ id: 'all', label: U('fAll') }, { id: 'flagged', label: U('fFlagged') }, { id: 'open', label: U('fOpen') }], S.filter, U('filterLabel'))}
            <p class="fr-stats"><span>${E(U('statClaims'))} <b>${q.queue.length}</b></span><span>${E(U('statFlagged'))} <b>${q.queue.filter(c => c.flags.length).length}</b></span><span>${E(U('statDecided'))} <b>${decided()}</b></span></p>
          </div>
          <div class="fr-scroll"><table class="kt-table fr-q">
            <thead><tr><th scope="col">${E(U('colClaim'))}</th><th scope="col">${E(U('colLoss'))}</th><th scope="col" class="fr-amt">${E(U('colAmount'))} (AED)</th><th scope="col">${E(U('colFlags'))} ${kind('indication')}</th><th scope="col">${E(U('colDecision'))}</th></tr></thead>
            <tbody>${list.map(row).join('')}</tbody>
          </table></div>
          ${note(U('queueOrder'))}
          <section class="fr-key"><h6>${E(U('flagRules'))}</h6><ul>${q.flagTypes.map(f => `<li><span class="kt-id">${E(f.id)}</span><span><b>${E(L(f.name))}</b><small>${E(L(f.rule))}</small></span></li>`).join('')}</ul></section>
          ${note(U('fairness'), 'users')}
          ${note(U('customer'), 'shield')}
        </div>
        <aside class="dm-side">${sideHTML()}</aside>
      </div>`;
      R.apply();
    }
    ctx.on('click', '[data-fr-row]', (e, t) => { if (e.target.closest('button')) return; S.sel = val(t, 'fr-row'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-claim]', (e, t) => { S.sel = val(t, 'fr-claim'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-filter]', (e, t) => { S.filter = val(t, 'fr-filter'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-tri]', (e, t) => { if (R.locked()) return; S.dec[S.sel] = val(t, 'fr-tri'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-tri-gate]', () => { if (ready() && !R.locked()) R.record(); render(); });
    render();
  });

  /* ================================================================== 02 FINANCIAL MOTIVE ANALYSIS */
  const motive = K.demo((el, ctx) => {
    const F = () => C().finance;
    const S = { sel: 'sum', show: { revenue: true, debt: true, overdue: true }, mark: {}, why: {} };
    const ev = id => F().events.find(x => x.id === id);
    const nOf = id => F().events.findIndex(x => x.id === id) + 1;
    const markText = id => L(F().marks.find(m => m.id === id).text);
    const needs = x => (S.mark[x.id] === 'relevant' || S.mark[x.id] === 'explained') && (S.why[x.id] || '').trim().length < 10;
    const open = () => F().events.filter(x => !S.mark[x.id]).length;
    const missing = () => F().events.filter(needs).length;
    const ready = () => open() === 0 && missing() === 0;
    const count = id => F().events.filter(x => S.mark[x.id] === id).length;
    /* recording the financial context locks every mark and explanation until reopened */
    const R = lock(el, ctx, 'motive', {
      controls: '[data-fr-mark], [data-fr-why], [data-fr-mot-gate]', role: () => U('lkByInvestigator'), onChange: render,
      items: () => F().events.flatMap((x, k) => [
        { id: x.id, label: `${k + 1}. ${L(x.title)}`, value: S.mark[x.id] ? markText(S.mark[x.id]) : U('unmarked') },
        { id: x.id + '-why', label: `${k + 1}. ${U('explainL')}`, value: clip(S.why[x.id]), key: (S.why[x.id] || '').trim() }]),
      summary: () => fill(U('motSum'), { r: count('relevant'), e: count('explained'), x: count('none') })
    });

    /* the chart: 1000 × 330, time runs left to right in both languages */
    const W = 1000, H = 330, P = { l: 58, r: 18, t: 70, b: 30 }, MAX = 1300, n = 24;
    const iw = W - P.l - P.r, ih = H - P.t - P.b, bw = iw / n;
    const X = i => P.l + bw * (i + 0.5), Y = v => P.t + ih - v / MAX * ih;
    function chart() {
      const f = F(), ser = id => f.series.find(s => s.id === id), e = ev(S.sel);
      const pts = vs => vs.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      const tip = (i, s, v) => `<title>${E(L(f.months[i].label) + ' · ' + L(s.name) + ': ' + num(v) + 'k')}</title>`;
      let s = `<rect class="fr-lane" x="${P.l}" y="12" width="${iw}" height="40" rx="8"/>`;
      s += [0, 400, 800, 1200].map(v => `<line class="kt-grid" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="kt-tick" x="${P.l - 8}" y="${Y(v) + 3.5}" text-anchor="end">${num(v)}</text>`).join('');
      s += `<text class="fr-unit" x="${P.l}" y="${P.t - 6}">${E(iso(U('unitK')))}</text>`;
      if (e) s += `<rect class="fr-hl" x="${X(e.month) - bw / 2}" y="12" width="${bw}" height="${Y(0) - 12}" rx="4"/>`;
      if (S.show.revenue) { const r = ser('revenue'); s += r.values.map((v, i) => `<rect class="fr-rev${i === n - 1 ? ' part' : ''}" x="${X(i) - bw * 0.3}" y="${Y(v)}" width="${bw * 0.6}" height="${Y(0) - Y(v)}" rx="2">${tip(i, r, v)}</rect>`).join(''); }
      if (S.show.overdue) { const o = ser('overdue'); s += `<path class="fr-over" d="M${X(0)} ${Y(0)} ${o.values.map((v, i) => `L${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')} L${X(n - 1)} ${Y(0)} Z"/><polyline class="fr-over-l" points="${pts(o.values)}"/>` + o.values.map((v, i) => (v ? `<circle class="fr-over-d" cx="${X(i)}" cy="${Y(v)}" r="2.6">${tip(i, o, v)}</circle>` : '')).join(''); }
      if (S.show.debt) { const d = ser('debt'); s += `<polyline class="fr-debt" points="${pts(d.values)}"/>` + d.values.map((v, i) => `<circle class="fr-debt-d" cx="${X(i)}" cy="${Y(v)}" r="2.8">${tip(i, d, v)}</circle>`).join(''); }
      s += f.months.map((m, i) => (i % 3 === 0 ? `<line class="fr-xt" x1="${X(i)}" x2="${X(i)}" y1="${Y(0)}" y2="${Y(0) + 4}"/><text class="fr-xl" x="${X(i)}" y="${H - 9}" text-anchor="middle">${E(iso(L(m.label)))}</text>` : '')).join('');
      const ax = X(f.anchor.month);
      s += `<line class="fr-fire" x1="${ax}" x2="${ax}" y1="20" y2="${Y(0)}"/><g class="fr-fire-m" transform="translate(${ax} 32)"><title>${E(L(f.anchor.title))}</title><circle r="11"/>${K.svgIcon('flame', -7, -7, 14)}</g>`;
      if (e) s += `<line class="fr-guide" x1="${X(e.month)}" x2="${X(e.month)}" y1="44" y2="${Y(0)}"/>`;
      s += f.events.map((x, k) => `<g class="fr-ev m-${S.mark[x.id] || 'open'}${S.sel === x.id ? ' sel' : ''}" data-fr-ev="${x.id}" role="button" tabindex="0" transform="translate(${X(x.month)} 32)" aria-label="${E(`${k + 1}. ${L(x.date)}: ${L(x.title)}`)}"><circle r="10.5"/><text y="4">${k + 1}</text></g>`).join('');
      return `<svg class="fr-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(U('motTitle'))}">${s}</svg>`;
    }
    const gateHTML = () => gate({ key: 'fr-mot-gate', label: U('motGate'), ready: ready(), wait: [open() ? fill(U('motGateWaitMark'), { n: open() }) : '', missing() ? fill(U('motGateWaitWhy'), { m: missing() }) : ''].filter(Boolean).join(' · '), done: R.locked(), doneText: fill(U('motGateDone'), { r: count('relevant'), e: count('explained'), x: count('none') }) });
    function sideHTML() {
      const x = ev(S.sel), m = S.mark[x.id];
      return box(`${nOf(x.id)} · ${L(x.date)}`, ['synthetic'], `<p class="fr-ev-t">${E(L(x.title))}</p>
          <dl class="fr-facts one"><div><dt>${E(U('sourceL'))}</dt><dd>${E(L(x.source))}</dd></div><div><dt>${E(U('recordL'))}</dt><dd${typeof x.record === 'string' ? ' class="fr-mono"' : ''}>${E(txt(x.record))}</dd></div></dl>`)
        + box(U('suggested'), ['indication'], `<p class="fr-p">${E(L(x.relevance))}</p><p class="dm-sub">${E(U('innocentCheck'))}</p><ul class="fr-inn">${x.innocent.map(i => `<li>${E(L(i))}</li>`).join('')}</ul>`)
        + box(U('assessTitle'), ['decision'], acts(F().marks.map(o => ({ key: 'fr-mark', val: o.id, label: L(o.text), on: m === o.id, disabled: R.locked() })), true)
          + field(U('explainL'), `<textarea data-fr-why="${x.id}" dir="auto" rows="3" placeholder="${E(U('explainHint'))}"${R.locked() ? ' disabled' : ''}>${E(S.why[x.id] || '')}</textarea>`)
          + `<p class="fr-need" ${needs(x) ? '' : 'hidden'}>${icon('alert')}<span>${E(U('needExplain'))}</span></p>`
          + (m ? dec(fill(U('markedAs'), { m: markText(m) })) : ''), 'fr-decbox')
        + `<div class="fr-gatewrap">${gateHTML()}</div>`
        + R.html();
    }
    function render() {
      const f = F();
      el.innerHTML = `<div class="dm fr-mot">
        <div class="dm-main">
          ${head('ledger', U('motTitle'), ['synthetic', 'indication'])}
          <p class="fr-caution">${icon('alert')}<span>${E(U('motCaution'))}</span></p>
          <div class="dm-tools">
            <div class="dm-seg" role="group" aria-label="${E(U('seriesLabel'))}">${f.series.map(s => `<button data-fr-ser="${s.id}" aria-pressed="${S.show[s.id]}" class="${S.show[s.id] ? 'on' : ''}">${E(L(s.name))}</button>`).join('')}</div>
            ${legend([['fr-lg-open', U('unmarked')], ...f.marks.map(m => ['fr-lg-' + m.id, L(m.text)])])}
          </div>
          <div class="fr-chart" dir="ltr">${chart()}</div>
          ${legend([['fr-lg-rev', L(f.series[0].name)], ['fr-lg-debt', L(f.series[1].name)], ['fr-lg-over', L(f.series[2].name)], ['fr-lg-fire', U('fireMark') + ': ' + L(f.anchor.date)]])}
          <h6 class="fr-h6">${E(U('eventsTitle'))}</h6>
          <ol class="fr-evs">${f.events.map((x, k) => `<li><button class="m-${S.mark[x.id] || 'open'}${S.sel === x.id ? ' sel' : ''}" data-fr-evb="${x.id}" aria-pressed="${S.sel === x.id}"><b>${k + 1}</b><span><small>${E(L(x.date))}</small>${E(L(x.title))}</span></button></li>`).join('')}</ol>
          ${note(U('anchorNote'), 'flame')}
        </div>
        <aside class="dm-side">${sideHTML()}</aside>
      </div>`;
      R.apply();
    }
    keys(el, ctx);
    ctx.on('click', '[data-fr-ev]', (e, t) => { S.sel = val(t, 'fr-ev'); render(); const g = el.querySelector(`[data-fr-ev="${S.sel}"]`); if (g) g.focus({ preventScroll: true }); });
    ctx.on('click', '[data-fr-evb]', (e, t) => { S.sel = val(t, 'fr-evb'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-ser]', (e, t) => { const k = val(t, 'fr-ser'); S.show[k] = !S.show[k]; K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-mark]', (e, t) => { if (R.locked()) return; S.mark[S.sel] = val(t, 'fr-mark'); K.keepFocus(el, render); });
    ctx.on('input', '[data-fr-why]', (e, t) => { if (R.locked()) return; S.why[val(t, 'fr-why')] = t.value; const nd = el.querySelector('.fr-need'); if (nd) nd.hidden = !needs(ev(S.sel)); K.patch(el, '.fr-gatewrap', gateHTML()); });
    ctx.on('click', '[data-fr-mot-gate]', () => { if (ready() && !R.locked()) R.record(); render(); });
    render();
  });

  /* ================================================================== 03 FRAUD RISK INDICATORS */
  const indicators = K.demo((el, ctx) => {
    const I = () => C().indicators;
    const S = { sel: 'sum-raised', st: {}, inn: {}, ref: '', why: '' };
    const items = () => I().items;
    const item = id => items().find(x => x.id === id);
    const w = st => items().filter(x => S.st[x.id] === st).reduce((a, x) => a + x.weight, 0);
    const maxW = () => items().reduce((a, x) => a + x.weight, 0);
    const unset = () => items().filter(x => !S.st[x.id]);
    const ready = () => unset().length === 0;
    const canRecord = () => ready() && !!S.ref && S.why.trim().length >= 20;
    const stText = id => L(I().statuses.find(s => s.id === id).text);
    const refText = id => L(I().referral.find(r => r.id === id).text);
    const short = xs => xs.map(x => L(x.title)).join('; ');
    const nSt = st => items().filter(x => S.st[x.id] === st).length;
    /* a recorded referral decision locks the indicators it rests on, as well as the decision itself */
    const R = lock(el, ctx, 'indicators', {
      controls: '[data-fr-st], [data-fr-inn], [data-fr-ref], [data-fr-rwhy], [data-fr-rec]', role: () => U('lkByInvestigator'), onChange: render,
      items: () => [...items().flatMap(x => [
        { id: x.id, label: L(x.title), value: S.st[x.id] ? stText(S.st[x.id]) : U('notSet') },
        { id: x.id + '-inn', label: `${L(x.title)} · ${U('colInnocent')}`, value: U(S.inn[x.id] ? 'considered' : 'lkNotConsidered') }]),
        { id: 'ref', label: U('refTitle'), value: S.ref ? refText(S.ref) : U('notSet') },
        { id: 'why', label: U('rationale'), value: clip(S.why), key: S.why.trim() }],
      summary: () => fill(U('indSum'), { d: refText(S.ref), p: nSt('present'), u: nSt('unknown') })
    });

    function tableHTML() {
      return `<div class="fr-scroll"><table class="kt-table fr-ind-t">
        <thead><tr><th scope="col">${E(U('colIndicator'))}</th><th scope="col" class="fr-wc">${E(U('colWeight'))}</th><th scope="col">${E(U('colStatus'))}</th><th scope="col">${E(U('colInnocent'))}</th></tr></thead>
        ${I().groups.map(g => { const gi = items().filter(x => x.group === g.id), gp = gi.filter(x => S.st[x.id] === 'present').reduce((a, x) => a + x.weight, 0), gm = gi.reduce((a, x) => a + x.weight, 0);
          return `<tbody><tr class="fr-grp"><th colspan="4" scope="colgroup"><span>${E(L(g.name))}</span><small>${ltr(gp + ' / ' + gm)}</small></th></tr>
          ${gi.map(x => `<tr class="${S.sel === x.id ? 'sel' : ''} st-${S.st[x.id] || 'none'}">
            <th scope="row"><button class="fr-ind-n" data-fr-isel="${x.id}" aria-pressed="${S.sel === x.id}">${E(L(x.title))}</button></th>
            <td class="fr-wc"><span class="fr-w" title="${E(U('illustrative'))}">${x.weight}</span></td>
            <td><div class="dm-seg fr-st" role="group" aria-label="${E(U('colStatus') + ': ' + L(x.title))}">${I().statuses.map(s => `<button data-fr-st="${x.id}|${s.id}" aria-pressed="${S.st[x.id] === s.id}" class="${S.st[x.id] === s.id ? 'on s-' + s.id : ''}">${E(L(s.text))}</button>`).join('')}</div></td>
            <td><label class="fr-chk"><input type="checkbox" data-fr-inn="${x.id}"${S.inn[x.id] ? ' checked' : ''}><span>${E(U('considered'))}</span></label></td></tr>`).join('')}</tbody>`; }).join('')}
      </table></div>`;
    }
    function detailHTML() {
      const x = item(S.sel);
      return `<section class="dm-box fr-ind-d"><h6><span>${E(L(x.title))}</span><span class="dm-kinds">${kind('indication')}</span></h6>
        <div class="fr-ind-dg"><div><p class="dm-sub">${E(U('recordsShow'))}</p><p class="fr-p">${E(L(x.records))}</p></div>
        <div><p class="dm-sub">${E(U('possibleInnocent'))}</p><p class="fr-p">${E(L(x.innocent))}</p></div></div>
        <p class="fr-src">${E(U('sourceL'))}: ${E(txt(x.sources))} · ${E(U('colWeight'))} ${x.weight} (${E(U('illustrative'))})</p></section>`;
    }
    function totalHTML() {
      const p = w('present'), u = w('unknown'), a = w('absent'), M = maxW(), z = M - p - u - a;
      const seg2 = (cls, v) => (v ? `<i class="${cls}" style="width:${(v / M * 100).toFixed(2)}%"></i>` : '');
      const groups = I().groups.map(g => { const gi = items().filter(x => x.group === g.id); return { id: g.id, label: g.name, value: gi.filter(x => S.st[x.id] === 'present').reduce((acc, x) => acc + x.weight, 0), mark: gi.reduce((acc, x) => acc + x.weight, 0), cls: 'warn' }; });
      return `<p class="fr-total"><b>${p}</b><span>${E(fill(U('totalOf'), { t: M }))}</span></p>
        <p class="fr-total-s">${E(fill(U('unknownPts'), { u, n: unset().length }))} ${pill(U('illustrative'), 'ai')}</p>
        <div class="fr-stack" aria-hidden="true">${seg2('s-present', p)}${seg2('s-unknown', u)}${seg2('s-absent', a)}${seg2('s-none', z)}</div>
        ${legend([['fr-sl-present', stText('present')], ['fr-sl-unknown', stText('unknown')], ['fr-sl-absent', stText('absent')], ['fr-sl-none', U('notSet')]])}
        <p class="dm-sub">${E(U('byGroup'))}</p>${K.bars(groups, { max: Math.max(...groups.map(g => g.mark)), fmt: v => String(v) })}
        ${note(U('totalNote'))}`;
    }
    function decisionHTML() {
      const ws = [];
      const unc = items().filter(x => S.st[x.id] === 'present' && !S.inn[x.id]);
      if (unc.length) ws.push(warn(fill(U('warnUnconsidered'), { list: short(unc) })));
      const unk = items().filter(x => S.st[x.id] === 'unknown');
      if (unk.length) ws.push(warn(fill(U('warnUnknown'), { list: short(unk) }), 'info'));
      if (S.ref === 'refer' && S.st.cause !== 'present') ws.push(warn(U('warnCause'), 'stop'));
      return `<div class="fr-dec-body${ready() ? '' : ' locked'}">
        ${ready() ? '' : `<p class="fr-lock">${icon('lock')}<span>${E(fill(U('refWait'), { n: unset().length }))}</span></p>`}
        <p class="dm-sub">${E(U('refOption'))}</p>
        ${acts(I().referral.map(r => ({ key: 'fr-ref', val: r.id, label: L(r.text), on: S.ref === r.id, disabled: !ready() })), true)}
        ${ws.join('')}
        ${field(U('rationale'), `<textarea data-fr-rwhy dir="auto" rows="3" placeholder="${E(U('rationaleHint'))}"${ready() ? '' : ' disabled'}>${E(S.why)}</textarea>`)}
        <button class="btn btn-primary" data-fr-rec ${canRecord() && !R.locked() ? '' : 'disabled'}>${icon('badge')} ${E(U('record'))}</button>
        <small class="dm-muted fr-rneed" ${canRecord() || R.locked() ? 'hidden' : ''}>${E(U('recordNeed'))}</small>
        ${R.locked() ? dec(fill(U('recorded'), { d: refText(S.ref), p: nSt('present'), u: nSt('unknown') })) : ''}
        ${note(U('noSystemRef'))}${note(U('refSeparate'), 'badge')}
      </div>`;
    }
    function render() {
      el.innerHTML = `<div class="dm fr-ind">
        <div class="dm-main">
          ${head('target', U('indTitle'), ['synthetic', 'indication'])}
          <p class="dm-muted">${E(U('indHelp'))}</p>
          ${tableHTML()}
          ${detailHTML()}
        </div>
        <aside class="dm-side">
          ${box(U('totalTitle'), ['indication'], totalHTML())}
          ${box(U('refTitle'), ['decision'], decisionHTML(), 'fr-decbox')}
          ${R.html()}
        </aside>
      </div>`;
      R.apply();
    }
    const refresh = () => { const b = el.querySelector('[data-fr-rec]'); if (b) b.disabled = !canRecord(); const h = el.querySelector('.fr-rneed'); if (h) h.hidden = canRecord(); };
    ctx.on('click', '[data-fr-isel]', (e, t) => { S.sel = val(t, 'fr-isel'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-st]', (e, t) => { if (R.locked()) return; const [id, st] = val(t, 'fr-st').split('|'); S.st[id] = st; S.sel = id; K.keepFocus(el, render); });
    ctx.on('change', '[data-fr-inn]', (e, t) => { if (R.locked()) return; const id = val(t, 'fr-inn'); S.inn[id] = t.checked; S.sel = id; K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-ref]', (e, t) => { if (R.locked() || !ready()) return; S.ref = val(t, 'fr-ref'); K.keepFocus(el, render); });
    ctx.on('input', '[data-fr-rwhy]', (e, t) => { if (R.locked()) return; S.why = t.value; refresh(); });
    ctx.on('click', '[data-fr-rec]', () => { if (canRecord() && !R.locked()) R.record(); render(); });
    render();
  });

  /* ================================================================== 04 ENTITIES AND HISTORICAL INCIDENTS */
  const entities = K.demo((el, ctx) => {
    const N = () => C().network;
    const S = { sel: 'L1', view: 'all', link: {} };
    const node = id => N().nodes.find(x => x.id === id);
    const link = id => N().links.find(x => x.id === id);
    const proposed = () => N().links.filter(l => l.status === 'proposed');
    const stOf = l => (l.status === 'context' ? 'context' : S.link[l.id] === 'yes' ? 'confirmed' : S.link[l.id] === 'no' ? 'rejected' : 'proposed');
    const ok = l => stOf(l) === 'context' || stOf(l) === 'confirmed';
    const left = () => proposed().filter(l => !S.link[l.id]).length;
    const ready = () => left() === 0;
    const count = v => proposed().filter(l => S.link[l.id] === v).length;
    const histState = h => (h.paths.some(p => p.every(id => ok(link(id)))) ? 'connected' : h.paths.some(p => p.every(id => stOf(link(id)) !== 'rejected')) ? 'pending' : 'not');
    const via = h => (h.paths.find(p => p.every(id => ok(link(id)))) || h.paths.find(p => p.every(id => stOf(link(id)) !== 'rejected')) || h.paths[0]);
    /* nodes reachable from the policyholder through case-file and confirmed links */
    function reach() {
      const seen = new Set(['k1']), q = ['k1'], use = N().links.filter(ok);
      while (q.length) { const c = q.shift(); for (const l of use) { const o = l.a === c ? l.b : l.b === c ? l.a : null; if (o && !seen.has(o)) { seen.add(o); q.push(o); } } }
      return seen;
    }
    const pair = l => `${L(node(l.a).label)} ↔ ${L(node(l.b).label)}`;
    const HSTATE = { connected: ['ok', 'hConnected'], pending: ['ai', 'hPending'], not: ['', 'hNot'] };
    /* recording the network review locks every link decision until reopened */
    const R = lock(el, ctx, 'entities', {
      controls: '[data-fr-link], [data-fr-ent-gate]', role: () => U('lkByAnalyst'), onChange: render,
      items: () => proposed().map(l => ({ id: l.id, label: `${l.id} · ${pair(l)}`, value: U(S.link[l.id] === 'yes' ? 'legendConfirmed' : S.link[l.id] === 'no' ? 'legendRejected' : 'pending') })),
      summary: () => fill(U('entSum'), { c: count('yes'), r: count('no') })
    });

    function netHTML() {
      const nw = N(), on = reach(), conf = S.view === 'confirmed';
      const links = nw.links.filter(l => !conf || ok(l)).map(l => ({ id: l.id, a: l.a, b: l.b, status: stOf(l), strength: l.status === 'context' ? 0.35 : l.level === 'partial' ? 0.15 : 0.55, tag: l.status === 'proposed' ? l.id : null }));
      /* labels marked up in the case (up) sit above their node, clear of the links that arrive from below */
      const nodes = nw.nodes.map(x => ({ id: x.id, type: x.type, x: x.x, y: x.y, up: !!x.up, label: x.label, icon: NODE_ICON[x.type], ring: x.id === 'k1' || x.id === 'c0', dim: conf && !on.has(x.id) }));
      return K.network({ nodes, links, sel: S.sel, key: 'fr-nw', w: nw.box.w, h: nw.box.h, label: U('netLabel') });
    }
    function timeHTML() {
      const x0 = 2022, x1 = 2027, W = 1000, X = d => { const [y, m] = d.split('-').map(Number); return 40 + ((y + (m - 0.5) / 12) - x0) / (x1 - x0) * (W - 80); };
      let s = `<line class="fr-th-axis" x1="40" x2="${W - 40}" y1="34" y2="34"/>`;
      for (let y = x0; y <= x1; y++) s += `<line class="fr-th-tick" x1="${X(y + '-01') - (W - 80) / 120}" x2="${X(y + '-01') - (W - 80) / 120}" y1="28" y2="40"/>${y < x1 ? `<text class="kt-tick" x="${X(y + '-07')}" y="58" text-anchor="middle">${E(iso(String(y)))}</text>` : ''}`;
      s += N().history.map(h => `<g class="fr-th-m h-${histState(h)}${S.sel === h.node ? ' sel' : ''}" data-fr-hist="${h.id}" role="button" tabindex="0" transform="translate(${X(h.date).toFixed(1)} 34)" aria-label="${E(h.date + ': ' + L(h.title))}"><circle r="8"/>${K.svgIcon(h.kind === 'claim' ? 'ledger' : h.kind === 'registry' ? 'list' : 'flame', -5, -5, 10)}</g>`).join('');
      return `<svg class="fr-th" viewBox="0 0 ${W} 66" role="img" aria-label="${E(U('timeLabel'))}">${s}</svg>`;
    }
    function historyHTML() {
      return `<section class="dm-box fr-hist"><h6><span>${E(U('historyTitle'))}</span><span class="dm-kinds">${kind('indication')}</span></h6>
        <div class="fr-th-wrap" dir="ltr">${timeHTML()}</div>
        <ul class="kt-list">${N().history.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map(h => { const st = histState(h), [tone, key] = HSTATE[st], p = via(h);
          return `<li class="h-${st}${S.sel === h.node ? ' sel' : ''}"><b><span class="fr-mono fr-hd">${E(h.date)}</span>${pill(L(N().kinds[h.kind]))}<button class="fr-hbtn" data-fr-hist="${h.id}">${E(L(h.title))}</button></b>
            <p>${E(L(h.outcome))}</p><p class="fr-hmeta">${pill(U(key), tone)}${p.length ? `<small>${E(U('viaL'))} ${p.map(id => E(id)).join(' · ')}</small>` : `<small>${E(U('fromFile'))}</small>`}</p></li>`; }).join('')}</ul>
      </section>`;
    }
    function selHTML() {
      const l = link(S.sel);
      if (l) {
        const st = stOf(l);
        if (l.status === 'context') return box(pair(l), ['synthetic'], `<p class="fr-p">${E(L(l.rel))}</p><p class="dm-muted">${E(U('fromFile'))}</p>`);
        return box(`${l.id} · ${pair(l)}`, ['indication'], `<dl class="fr-facts one">
            <div><dt>${E(U('relL'))}</dt><dd>${E(L(l.rel))}</dd></div>
            <div><dt>${E(U('basisL'))}</dt><dd>${E(L(l.basis))}</dd></div>
            <div><dt>${E(U('matchL'))}</dt><dd>${pill(U(l.level), l.level === 'partial' ? 'warn' : 'ok')} ${E(L(l.match))}</dd></div></dl>
          <div class="fr-ldec">${kind('decision')}${acts([{ key: 'fr-link', val: 'yes', id: l.id, label: U('confirm'), on: S.link[l.id] === 'yes', disabled: R.locked(), icon: 'check' }, { key: 'fr-link', val: 'no', id: l.id, label: U('reject'), on: S.link[l.id] === 'no', disabled: R.locked(), icon: 'close' }], true)}
          ${st === 'confirmed' ? dec(U('confirmedBy')) : st === 'rejected' ? dec(U('rejectedBy')) : ''}</div>
          ${note(U('linkMeaning'))}`, 'fr-decbox');
      }
      const x = node(S.sel), touch = N().links.filter(k => k.a === x.id || k.b === x.id);
      return box(L(x.label), ['synthetic'], `<p class="fr-p">${pill(L(N().types[x.type]))} ${E(L(x.detail))}</p>
        <p class="dm-sub">${E(U('connectedVia'))}</p><ul class="fr-touch">${touch.map(k => `<li><button data-fr-lsel="${k.id}">${k.status === 'proposed' ? `<b class="fr-mono">${k.id}</b>` : ''}<span>${E(L(k.rel))}</span>${pill(k.status === 'context' ? U('fromFile') : U(stOf(k) === 'confirmed' ? 'legendConfirmed' : stOf(k) === 'rejected' ? 'legendRejected' : 'pending'), stOf(k) === 'confirmed' ? 'human' : stOf(k) === 'proposed' ? 'ai' : '')}</button></li>`).join('')}</ul>`);
    }
    function listHTML() {
      return `<ul class="fr-links">${proposed().map(l => { const st = stOf(l); return `<li class="${S.sel === l.id ? 'sel' : ''} s-${st}"><button data-fr-lsel="${l.id}" aria-pressed="${S.sel === l.id}"><b class="fr-mono">${l.id}</b><span>${E(L(l.rel))}${l.level === 'partial' ? ` <em>${E(U('partial'))}</em>` : ''}</span>${pill(U(st === 'confirmed' ? 'legendConfirmed' : st === 'rejected' ? 'legendRejected' : 'pending'), st === 'confirmed' ? 'human' : st === 'proposed' ? 'ai' : '')}</button></li>`; }).join('')}</ul>`;
    }
    function render() {
      const nw = N();
      el.innerHTML = `<div class="dm fr-ent">
        <div class="dm-main">
          ${head('network', U('entTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">
            ${seg('fr-view', [{ id: 'all', label: U('viewAll') }, { id: 'confirmed', label: U('viewConfirmed') }], S.view, U('viewLabel'))}
            <div class="kt-meter fr-meter"><span>${E(U('reviewed'))}</span><b>${ltr((proposed().length - left()) + ' / ' + proposed().length)}</b><i><em style="width:${((proposed().length - left()) / proposed().length * 100).toFixed(1)}%"></em></i></div>
          </div>
          <div class="dm-plan fr-net" dir="ltr">${netHTML()}</div>
          ${legend([...Object.keys(NODE_ICON).map(t => ['fr-nt t-' + t, L(nw.types[t])])])}
          ${legend([['fr-lk s-context', U('legendFile')], ['fr-lk s-proposed', U('legendProposed')], ['fr-lk s-confirmed', U('legendConfirmed')], ['fr-lk s-rejected', U('legendRejected')]])}
          ${historyHTML()}
        </div>
        <aside class="dm-side">
          ${selHTML()}
          ${box(U('linksTitle'), ['indication'], listHTML() + note(U('sharedNote'), 'users') + note(U('gatewayNote'), 'shield'))}
          ${gate({ key: 'fr-ent-gate', label: U('entGate'), ready: ready(), wait: fill(U('entGateWait'), { n: left() }), done: R.locked(), doneText: fill(U('entGateDone'), { c: count('yes'), r: count('no') }) })}
          ${R.html()}
        </aside>
      </div>`;
      R.apply();
    }
    keys(el, ctx);
    ctx.on('click', '[data-fr-nw-node]', (e, t) => { S.sel = val(t, 'fr-nw-node'); render(); const g = el.querySelector(`[data-fr-nw-node="${S.sel}"]`); if (g) g.focus({ preventScroll: true }); });
    ctx.on('click', '[data-fr-nw-link]', (e, t) => { S.sel = val(t, 'fr-nw-link'); render(); });
    ctx.on('click', '[data-fr-lsel]', (e, t) => { S.sel = val(t, 'fr-lsel'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-hist]', (e, t) => { const h = N().history.find(x => x.id === val(t, 'fr-hist')); S.sel = h.node; K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-view]', (e, t) => { S.view = val(t, 'fr-view'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-link]', (e, t) => { if (R.locked()) return; S.link[val(t, 'id')] = val(t, 'fr-link'); K.keepFocus(el, render); });
    ctx.on('click', '[data-fr-ent-gate]', () => { if (ready() && !R.locked()) R.record(); render(); });
    render();
  });

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['insurance-fraud'] = { triage, motive, indicators, entities };
})();
