'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 06, PREVENTION & RISK

   Four live demonstrations, one per use case, on the synthetic inspection programme RP-2027
   (cases/rp-2027.js) in the synthetic district (cases/district.js). Built on the shared kit
   (demos/kit.js); strings come from content/prevention-risk.js.
     riskmap      predictive risk: 44 premises on the district map coloured by score band, a
                  threshold and occupancy filters, the risk factors behind the selected score, data
                  confidence, calibration and a fairness note; the planner sets the programme
                  focus (bands and occupancy types in scope) with a rationale
     profile      building risk profile: attributes, protection systems, inspection history,
                  risk factor contributions and the age of every record; the inspector confirms or
                  corrects flagged records and may set a different risk category, with a
                  mandatory reason that is logged next to the model's indication
     inspections  inspection prioritisation: a suggested week within capacity, ordered by score
                  and due date with reasons; the planner adds or removes premises with a reason,
                  checks show high-risk coverage, statutory dues and the spread across sectors,
                  and the planner approves the week
     history      incident patterns: three years of incidents by month or sector and cause, the
                  yearly trend, the profile of any cell, three flagged patterns, and the planner's
                  campaign themes and target areas with their baseline

   Every analytic output is labelled as an indication; every choice is a person's and is
   labelled as a decision. Nothing is stored: decisions last for the session on screen only.

   Decision record (kit recordLock), in all four: once the planner or the inspector records (a
   profile: per building), the decision controls lock while the indications stay visible. Only a
   supervising role from the content (reopen.roles), with a reason, can reopen them, starting from
   the recorded values; the change record keeps every version and lists what changed.
   API: FAIN_DEMOS['prevention-risk'][name].mount(element) returns { destroy }.
   ===================================================================== */
(function () {
  const ID = 'prevention-risk';
  const K = window.FAIN_KIT, U = K.strings(ID), C = () => K.caseOf(ID);
  const { L, E, fill, icon, head, seg, acts, dec, note, box, gate, legend, pill, val } = K;

  /* ------------------------------------------------------------------ shared helpers */
  const MIN_WHY = 15;
  const SECTORS = () => K.world().zones.map(z => z.id).sort();
  const bld = id => C().buildings.find(b => b.id === id);
  const occName = id => L(C().occupancies.find(o => o.id === id).name);
  const bandOf = s => C().model.bands.reduce((r, b) => (s >= b.min ? b : r), C().model.bands[0]);
  const bandName = id => L(C().model.bands.find(b => b.id === id).name);
  const recName = id => L(C().recordTypes.find(r => r.id === id).name);
  const driverName = id => L(C().model.drivers.find(d => d.id === id).name);
  const confOf = n => (n >= C().confidenceRule.low ? 'low' : n >= C().confidenceRule.medium ? 'medium' : 'high');
  const monthsTo = ym => { const [y, m] = ym.split('-').map(Number), [ay, am] = C().asAt.split('-').map(Number); return (ay * 12 + am) - (y * 12 + m); };
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  const q = s => '⁦' + s + '⁩'; // keeps a number and its unit together inside Arabic text
  const scoreChip = (s, sm = false) => { const b = bandOf(s); return `<span class="pv-score b-${b.id}${sm ? ' sm' : ''}"><b>${s}</b><small>${E(L(b.name))}</small></span>`; };
  const confPill = c => pill(L(C().values.confidence[c]), c === 'low' ? 'warn' : c === 'high' ? 'ok' : '');
  const duePill = b => pill(L(C().values.dueStatus[b.dueStatus]), (b.dueStatus === 'overdue' ? 'stop' : b.dueStatus === 'soon' ? 'warn' : '') + ' pv-pill');
  const textField = (key, value, label, hint) => `<label class="mx-field"><span>${E(label)}</span><textarea data-${key} rows="3" placeholder="${E(hint)}">${E(value)}</textarea></label>`;
  /* a building on the district map: coloured by band, dashed ring for low data confidence */
  function pinHTML(b, o = {}) {
    const z = K.world().zones.find(x => x.id === b.sector), k = o.big ? 1.5 : 1;
    const left = b.x > z.x + z.w - 52 * k, lab = `${b.id}, ${occName(b.occ)}, ${fill(U('scoreOf'), { s: b.score })}`;
    return `<g class="pv-pin b-${bandOf(b.score).id}${o.dim ? ' dim' : ''}${o.sel ? ' sel' : ''}${o.big ? ' big' : ''}${o.cls ? ' ' + o.cls : ''}"${o.key ? ` data-${o.key}="${E(b.id)}" role="button" tabindex="0" aria-label="${E(lab)}"` : ''} transform="translate(${b.x} ${b.y})">
      <title>${E(lab)}</title>${o.key ? `<circle class="pv-hit" r="${16 * k}"/>` : ''}${o.ring ? `<circle class="pv-ring ${o.ring}" r="${15 * k}"/>` : ''}${b.confidence === 'low' ? `<circle class="pv-conf" r="${11.5 * k}"/>` : ''}<circle class="pv-dot" r="${(o.sel ? 8.5 : 7) * k}"/>
      ${o.label ? `<text class="pv-pl" x="${(left ? -13 : 13) * k}" y="${4.5 * k}"${left ? ' text-anchor="end"' : ''}>${E(K.iso(b.id))}</text>` : ''}</g>`;
  }
  /* the drivers behind a score, largest first; corrected drivers are marked */
  const driverBars = (drivers, delta = {}) => K.bars(C().model.drivers.filter(d => drivers[d.id] > 0 || delta[d.id]).sort((a, b) => drivers[b.id] - drivers[a.id])
    .map(d => ({ id: d.id, label: d.name, value: drivers[d.id], cls: delta[d.id] ? 'ai' : '' })), { max: 20, fmt: v => q('+' + v) });
  const bandLegend = () => C().model.bands.map((b, i, a) => [`pv-lg b-${b.id}`, `${L(b.name)} (${fill(U('rangeOf'), { a: b.min, b: i < a.length - 1 ? a[i + 1].min - 1 : 100 })})`]);
  /* the decision record of a demonstration (kit recordLock): once recorded, its decision controls lock;
     only a supervising role from the content can reopen them, with a reason, and every version is kept */
  function lock(el, ctx, demo, o) {
    const c = K.content(ID), opt = x => ({ id: x.id, label: x.name });
    return K.recordLock(el, ctx, Object.assign({ key: `pv-${demo}-lk`, cls: 'pv-lk', t: c.ui,
      roles: c.reopen.roles.filter(r => r.demos.includes(demo)).map(opt), reasons: c.reopen.reasons.map(opt) }, o));
  }
  /* free text in the change record: shortened for reading (the full text is what is compared) */
  const clip = s => { const t = String(s || '').trim().replace(/\s+/g, ' '); return t ? (t.length > 72 ? t.slice(0, 70).trimEnd() + '…' : t) : U('lkNone'); };

  /* ================================================================== 1. PREDICTIVE RISK MAP */
  const riskmap = K.demo((el, ctx) => {
    const k = C(), B = k.buildings;
    const S = { occ: 'all', thr: 50, sel: 'D-207', bands: new Set(), always: new Set(), why: '' };
    const shown = b => S.occ === 'all' || b.occ === S.occ;
    const lit = b => shown(b) && b.score >= S.thr;
    const inScope = b => S.bands.has(bandOf(b.score).id) || S.always.has(b.occ);
    const canRecord = () => S.bands.size + S.always.size > 0 && S.why.trim().length >= MIN_WHY;
    /* the focus as chosen now: bands highest first, types in catalogue order */
    const focusNow = () => ({ bands: k.model.bands.map(b => b.id).filter(id => S.bands.has(id)).reverse(), types: k.occupancies.map(o => o.id).filter(id => S.always.has(id)), n: B.filter(inScope).length });
    const listOr = (ids, name) => ids.map(name).join(U('sep')) || U('none');
    /* recording the programme focus locks the bands, types and rationale until reopened */
    const R = lock(el, ctx, 'riskmap', {
      controls: '[data-pv-band], [data-pv-always], [data-pv-why], [data-pv-rec]', role: () => U('lkByPlanner'), onChange: render,
      items: () => { const f = focusNow(); return [{ id: 'bands', label: U('fcBands'), value: listOr(f.bands, bandName) }, { id: 'types', label: U('fcTypes'), value: listOr(f.types, occName) }, { id: 'why', label: U('rationale'), value: clip(S.why), key: S.why.trim() }]; },
      summary: () => { const f = focusNow(); return fill(U('rmSum'), { bands: listOr(f.bands, bandName), types: listOr(f.types, occName), n: f.n }); }
    });
    const stat = (label, v, sub = '') => `<div class="kt-stat"><small>${E(label)}</small><b>${E(v)}</b>${sub ? `<span>${E(sub)}</span>` : ''}</div>`;

    const mapHTML = () => K.map({ label: U('rmMap'), over: B.map(b => pinHTML(b, { key: 'pv-b', dim: !lit(b), sel: S.sel === b.id, ring: inScope(b) ? 'scope' : '', label: lit(b) || S.sel === b.id })).join('') });
    function statsHTML() {
      const vis = B.filter(shown), up = vis.filter(lit);
      return stat(fill(U('stAbove'), { t: S.thr }), up.length, fill(U('stOf'), { n: vis.length }))
        + stat(U('stVhigh'), up.filter(b => bandOf(b.score).id === 'vhigh').length, U('stVhighSub'))
        + stat(U('stLowConf'), up.filter(b => b.confidence === 'low').length, U('stLowConfSub'))
        + stat(U('stHidden'), vis.filter(b => !lit(b) && b.confidence === 'low').length, U('stHiddenSub'));
    }
    function selHTML() {
      const b = bld(S.sel); if (!b) return `<p class="dm-muted">${E(U('selPick'))}</p>`;
      const stale = b.records.filter(r => r.stale);
      return `<div class="pv-sel-top"><div><b class="pv-id">${E(b.id)}</b><span>${E(occName(b.occ))} · ${E(K.sector(b.sector))}</span></div>${scoreChip(b.score)}</div>
        <p class="dm-sub">${E(U('drivers'))}</p>${driverBars(b.drivers)}
        <p class="pv-sum">${E(fill(U('sumLine'), { base: k.model.base, d: b.score - k.model.base, s: b.score }))}</p>
        <div class="pv-kv"><span>${E(U('dataConf'))}</span>${confPill(b.confidence)}</div>
        ${stale.length ? `<p class="pv-stale">${icon('clock')}<span>${E(fill(U('staleList'), { list: stale.map(r => recName(r.id)).join(U('sep')) }))}</span></p>` : ''}
        <div class="pv-kv"><span>${E(U('dueLabel'))}</span><span><span class="pv-mono">${E(b.due)}</span> ${duePill(b)}</span></div>`;
    }
    function calHTML() {
      const cal = k.model.calibration;
      return `<div class="pv-scroll"><table class="kt-table pv-cal"><thead><tr><th scope="col">${E(U('calBand'))}</th><th scope="col">${E(U('calPredicted'))}</th><th scope="col">${E(U('calObserved'))}</th><th scope="col">${E(U('calPremises'))}</th></tr></thead>
        <tbody>${cal.rows.map(r => `<tr><th scope="row"><span class="pv-dotkey b-${r.band}"></span>${E(bandName(r.band))}</th><td class="mono">${r.predicted}%</td><td class="mono">${r.observed}%${r.observed - r.predicted >= 2 ? ` ${pill(U('calUnder'), 'warn')}` : ''}</td><td class="mono">${r.n}</td></tr>`).join('')}</tbody></table></div>
        <p class="pv-flag">${icon('aispark')}<span>${E(L(cal.flag))}</span></p>
        <p class="pv-small">${E(L(cal.note))} ${E(L(k.model.card))}</p>`;
    }
    function fairHTML() {
      const low = B.filter(b => b.confidence === 'low'), under = low.filter(b => b.score < 50);
      const age = Math.round(low.reduce((a, b) => a + Math.max(...b.records.filter(r => r.stale).map(r => r.months)), 0) / low.length);
      return `<p class="pv-text">${E(U('fairText'))}</p>
        <p class="pv-flag">${icon('aispark')}<span>${E(fill(U('fairInd'), { n: low.length, k: under.length, m: age }))}</span></p>
        ${note(U('fairNote'), 'alert')}`;
    }
    function focusHTML() {
      const inn = B.filter(inScope), lowN = inn.filter(b => b.confidence === 'low').length;
      return `<div class="pv-dec-body">
        <p class="dm-sub">${E(U('fcBands'))}</p>
        ${acts(k.model.bands.slice().reverse().map(b => ({ key: 'pv-band', val: b.id, label: L(b.name), on: S.bands.has(b.id) })), true)}
        <p class="dm-sub">${E(U('fcTypes'))}</p>
        <div class="pv-chips">${k.occupancies.map(o => `<button class="pv-chip h${S.always.has(o.id) ? ' on' : ''}" data-pv-always="${E(o.id)}" aria-pressed="${S.always.has(o.id)}">${E(L(o.name))}</button>`).join('')}</div>
        <p class="pv-count">${E(fill(U('fcCount'), { n: inn.length, t: B.length, k: lowN }))}</p>
        ${textField('pv-why', S.why, U('rationale'), U('fcWhyHint'))}
        <button class="btn btn-primary" data-pv-rec ${canRecord() && !R.locked() ? '' : 'disabled'}>${icon('badge')} ${E(U('fcRecord'))}</button>
        <small class="dm-muted pv-hint"${canRecord() || R.locked() ? ' hidden' : ''}>${E(U('fcNeed'))}</small>
        ${R.locked() ? (f => dec(fill(U('fcDone'), { bands: listOr(f.bands, bandName), types: listOr(f.types, occName), n: f.n })))(focusNow()) : ''}
      </div>`;
    }
    function render() {
      el.innerHTML = `<div class="dm pv pv-rm">
        <div class="dm-main">
          ${head('map', U('rmTitle'), ['synthetic', 'indication'])}
          <div class="pv-chips" role="group" aria-label="${E(U('occFilter'))}">${[{ id: 'all', name: U('allTypes') }, ...k.occupancies].map(o => `<button class="pv-chip${S.occ === o.id ? ' on' : ''}" data-pv-occ="${E(o.id)}" aria-pressed="${S.occ === o.id}">${E(L(o.name))}</button>`).join('')}</div>
          <div class="pv-thr" dir="ltr"><span class="dm-sub">${E(U('thrLabel'))}</span><input type="range" min="0" max="90" step="5" value="${S.thr}" data-pv-thr aria-label="${E(U('thrLabel'))}"><output class="kt-out" data-pv-thr-out>≥ ${S.thr}</output></div>
          <div class="dm-plan pv-map">${mapHTML()}</div>
          ${legend([...bandLegend(), ['pv-lg-conf', U('lgConf')], ['pv-lg-scope', U('lgScope')], ['pv-lg-dim', U('lgDim')]])}
          <div class="kt-stats pv-stats">${statsHTML()}</div>
          <div class="dm-row">
            ${box(U('calTitle'), ['indication'], calHTML())}
            ${box(U('fairTitle'), ['indication'], fairHTML())}
          </div>
        </div>
        <aside class="dm-side">
          ${box(U('selTitle'), ['indication'], selHTML())}
          ${box(U('fcTitle'), ['decision'], focusHTML(), 'mx-dec')}
          ${R.html()}
        </aside>
      </div>`;
      R.apply();
    }
    ctx.on('click', '[data-pv-occ]', (e, t) => { S.occ = val(t, 'pv-occ'); K.keepFocus(el, render); });
    ctx.on('input', '[data-pv-thr]', (e, t) => {
      S.thr = +t.value; K.patch(el, '.pv-map', mapHTML()); K.patch(el, '.pv-stats', statsHTML());
      const o = el.querySelector('[data-pv-thr-out]'); if (o) o.textContent = '≥ ' + S.thr;
    });
    ctx.on('click', '[data-pv-b]', (e, t) => { S.sel = val(t, 'pv-b'); K.keepFocus(el, render); });
    ctx.on('keydown', '[data-pv-b]', (e, t) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); S.sel = val(t, 'pv-b'); K.keepFocus(el, render); });
    /* the planner's programme focus: set only by the planner's own clicks */
    ctx.on('click', '[data-pv-band]', (e, t) => { if (R.locked()) return; const id = val(t, 'pv-band'); if (S.bands.has(id)) S.bands.delete(id); else S.bands.add(id); K.keepFocus(el, render); });
    ctx.on('click', '[data-pv-always]', (e, t) => { if (R.locked()) return; const id = val(t, 'pv-always'); if (S.always.has(id)) S.always.delete(id); else S.always.add(id); K.keepFocus(el, render); });
    ctx.on('input', '[data-pv-why]', (e, t) => {
      if (R.locked()) return;
      S.why = t.value;
      const b = el.querySelector('[data-pv-rec]'); if (b) b.disabled = !canRecord();
      const h = el.querySelector('.pv-rm .pv-hint'); if (h) h.hidden = canRecord();
    });
    ctx.on('click', '[data-pv-rec]', () => {
      if (R.locked()) return;
      if (!canRecord()) return;
      R.record();
      render();
    });
    render();
  });

  /* ================================================================== 2. BUILDING RISK PROFILE */
  const profile = K.demo((el, ctx) => {
    const k = C(), V = k.values;
    const S = { id: k.profileIds[0], by: {} };
    const st = () => (S.by[S.id] = S.by[S.id] || { q: {}, pick: null, why: '', cat: null, catBand: null, log: [] });
    const bOf = () => bld(S.id);
    const checks = () => k.profiles[S.id].checks;
    const corrected = s => checks().filter(c => s.q[c.id] === 'correct');
    const attrs = s => Object.assign({}, bOf(), ...corrected(s).map(c => c.change));
    const changedKeys = s => new Set(corrected(s).flatMap(c => Object.keys(c.change)));
    const deltaOf = s => { const d = {}; for (const c of corrected(s)) if (c.effect) d[c.effect.driver] = (d[c.effect.driver] || 0) + c.effect.delta; return d; };
    const driversNow = s => { const d = { ...bOf().drivers }, x = deltaOf(s); for (const id of Object.keys(x)) d[id] += x[id]; return d; };
    const scoreNow = s => k.model.base + Object.values(driversNow(s)).reduce((a, v) => a + v, 0);
    const recordsNow = s => bOf().records.map(r => {
      const c = checks().find(x => x.record === r.id), a = c && s.q[c.id];
      if (a === 'confirm') return { ...r, date: k.asAt.slice(0, 7), months: 0, stale: false, state: 'verified' };
      if (a === 'correct') return { ...r, date: c.dated, months: monthsTo(c.dated), stale: false, state: 'corrected' };
      if (a === 'visit') return { ...r, state: 'visit' };
      return { ...r, state: r.stale ? 'stale' : 'current' };
    });
    const allAnswered = s => checks().every(c => s.q[c.id]);
    const ready = s => allAnswered(s) && s.cat && s.catBand === bandOf(scoreNow(s)).id;
    const canCat = s => s.pick && (s.pick === bandOf(scoreNow(s)).id || s.why.trim().length >= MIN_WHY);
    const Q_LABEL = { confirm: 'qConfirm', correct: 'qCorrect', visit: 'qVisit' };
    /* signing off a profile locks its responses and category; each building keeps its own record */
    const R = lock(el, ctx, 'profile', {
      scope: () => S.id, controls: '[data-pv-q], [data-pv-cat], [data-pv-catwhy], [data-pv-catrec], [data-pv-sign]', role: () => U('lkByInspector'), onChange: render,
      items: () => {
        const s = st(), last = s.log.filter(x => x.kind === 'cat').pop();
        return [...checks().map(c => ({ id: c.id, label: `${c.id} ${L(c.field)}`, value: s.q[c.id] ? U(Q_LABEL[s.q[c.id]]) : U('lkNone') })),
          { id: 'cat', label: U('catSet'), value: s.cat ? bandName(s.cat) : U('catNone') },
          { id: 'why', label: U('lkCatReason'), value: last && last.why ? clip(last.why) : U('none'), key: last ? last.why : '' }];
      },
      summary: () => { const s = st(); return fill(U('pfSum'), { n: checks().length, c: bandName(s.cat), m: bandName(s.catBand) }); }
    });

    const row = (label, value, tag = '') => `<div class="pv-kv"><span>${E(label)}</span><span>${value}${tag}</span></div>`;
    const corr = (s, key) => (changedKeys(s).has(key) ? ' ' + pill(U('corrected'), 'human') : '');
    function attrsHTML(s) {
      const a = attrs(s);
      return row(U('aOcc'), E(occName(a.occ))) + row(U('aStoreys'), `<span class="pv-mono">${a.storeys}</span>`) + row(U('aBuilt'), `<span class="pv-mono">${a.built}</span>`)
        + row(U('aNight'), E(L(V.night[a.night])), corr(s, 'night')) + row(U('aHazmat'), E(U(a.hazmat ? 'yes' : 'no')))
        + row(U('aDefects'), `<span class="pv-mono">${a.defects}</span>`, corr(s, 'defects')) + row(U('aIncidents'), `<span class="pv-mono">${a.inc5}</span>`, corr(s, 'inc5'))
        + row(U('aComplaints'), `<span class="pv-mono">${a.complaints}</span>`, corr(s, 'complaints'));
    }
    function systemsHTML(s) {
      const a = attrs(s), tone = { ok: 'ok', impaired: 'stop', unknown: 'warn' }[a.sys], b = bOf();
      return row(U('aSprinklers'), E(L(V.spr[a.spr]))) + row(U('aDetection'), E(L(V.det[a.det])), corr(s, 'det'))
        + row(U('aStatus'), pill(L(V.sys[a.sys]), tone), corr(s, 'sys'))
        + row(U('aLast'), `<span class="pv-mono">${E(b.lastInsp)}</span> ${pill(L(V.outcome[b.outcome]), b.outcome === 'major' ? 'stop' : b.outcome === 'minor' ? 'warn' : 'ok')}`)
        + row(U('dueLabel'), `<span class="pv-mono">${E(b.due)}</span> ${duePill(b)}`);
    }
    function driversHTML(s) {
      const b = bOf(), d = driversNow(s), x = deltaOf(s), sc = scoreNow(s);
      const changes = Object.entries(x).filter(([, v]) => v).map(([id, v]) => `${driverName(id)} ${q(signed(v))}`).join(U('sep'));
      return driverBars(d, x) + `<p class="pv-sum">${E(fill(U('sumLine'), { base: k.model.base, d: sc - k.model.base, s: sc }))}</p>`
        + (sc !== b.score ? `<p class="pv-flag">${icon('aispark')}<span>${E(fill(U('rescored'), { a: b.score, b: sc, list: changes }))}</span></p>` : '');
    }
    function historyHTML() {
      return `<div class="pv-scroll"><table class="kt-table"><thead><tr><th scope="col">${E(U('hDate'))}</th><th scope="col">${E(U('hType'))}</th><th scope="col">${E(U('hOutcome'))}</th><th scope="col">${E(U('hNote'))}</th></tr></thead>
        <tbody>${k.profiles[S.id].history.map(h => `<tr><td class="mono">${E(h.date)}</td><td>${E(L(V.inspType[h.type]))}</td><td>${pill(L(V.outcome[h.outcome]), h.outcome === 'major' ? 'stop' : h.outcome === 'minor' ? 'warn' : 'ok')}</td><td class="pv-note">${E(L(h.note))}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function freshHTML(s) {
      const recs = recordsNow(s), tone = { stale: 'warn', current: 'ok', verified: 'human', corrected: 'human', visit: 'warn' };
      return `<div class="pv-scroll"><table class="kt-table"><thead><tr><th scope="col">${E(U('fRecord'))}</th><th scope="col">${E(U('fDated'))}</th><th scope="col">${E(U('fAge'))}</th><th scope="col">${E(U('fState'))}</th></tr></thead>
        <tbody>${recs.map(r => `<tr class="${r.stale ? 'pv-stale-row' : ''}"><th scope="row">${E(recName(r.id))}</th><td class="mono">${E(r.date)}</td><td class="mono">${r.months}</td><td>${pill(U(`st_${r.state}`), tone[r.state])}</td></tr>`).join('')}</tbody></table></div>
        <div class="pv-kv"><span>${E(U('dataConf'))}</span>${confPill(confOf(recs.filter(r => r.stale).length))}</div>`;
    }
    function checksHTML(s) {
      return `<ul class="kt-list">${checks().map(c => {
        const a = s.q[c.id];
        const res = a ? dec(fill(U(`q_${a}`), { e: c.effect ? `${driverName(c.effect.driver)} ${q(signed(c.effect.delta))}` : U('noEffect') })) : '';
        return `<li class="${a ? 'done' : ''}"><b><span class="kt-id warn">${E(c.id)}</span>${E(L(c.field))} <small>${E(recName(c.record))}</small></b>
          <p><span class="pv-k">${E(U('qRecorded'))}</span>${E(L(c.recorded))}</p>
          <p class="pv-why">${icon('aispark')}<span>${E(L(c.why))}</span></p>
          <p><span class="pv-k">${E(U('qOffered'))}</span>${E(L(c.corrected))}</p>
          ${acts([{ key: 'pv-q', val: 'confirm', id: c.id, label: U('qConfirm'), on: a === 'confirm' }, { key: 'pv-q', val: 'correct', id: c.id, label: U('qCorrect'), on: a === 'correct' }, { key: 'pv-q', val: 'visit', id: c.id, label: U('qVisit'), on: a === 'visit' }], true)}${res}</li>`;
      }).join('')}</ul>`;
    }
    function catHTML(s) {
      const band = bandOf(scoreNow(s)).id, over = s.pick && s.pick !== band;
      return `<div class="pv-dec-body">
        <div class="pv-kv"><span>${E(U('catModel'))}</span><span>${scoreChip(scoreNow(s), true)}</span></div>
        <p class="dm-sub">${E(U('catPick'))}</p>
        ${seg('pv-cat', k.model.bands.map(b => ({ id: b.id, label: b.name })), s.pick || '', U('catPick'))}
        ${over ? textField('pv-catwhy', s.why, U('catWhy'), U('catWhyHint')) + note(U('catOverrideNote'), 'alert') : ''}
        <button class="btn btn-primary" data-pv-catrec ${canCat(s) ? '' : 'disabled'}>${icon('badge')} ${E(U('catRecord'))}</button>
        <small class="dm-muted pv-hint"${canCat(s) ? ' hidden' : ''}>${E(U(s.pick ? 'catNeedWhy' : 'catNeedPick'))}</small>
        ${s.cat ? dec(fill(U(s.cat === s.catBand ? 'catSame' : 'catOver'), { c: bandName(s.cat), m: bandName(s.catBand) })) : ''}
        ${s.cat && s.catBand !== band ? `<p class="mx-warn w-warn">${icon('alert')}<span>${E(U('catStale'))}</span></p>` : ''}
      </div>`;
    }
    function logText(x) {
      if (x.kind === 'q') { const c = checks().find(y => y.id === x.q); return fill(U(`log_${x.a}`), { q: `${c.id} ${L(c.field)}` }); }
      if (x.kind === 'cat') return x.cat === x.model ? fill(U('logCat'), { c: bandName(x.cat) }) : fill(U('logOverride'), { c: bandName(x.cat), m: bandName(x.model), s: x.score, why: x.why });
      return fill(U('logSign'), { v: x.v });
    }
    const logHTML = s => (s.log.length ? `<ol class="pv-log">${s.log.map(x => `<li class="${x.kind === 'cat' && x.cat !== x.model ? 'over' : ''}">${E(logText(x))}</li>`).join('')}</ol>` : `<p class="dm-muted">${E(U('logEmpty'))}</p>`);
    function render() {
      const s = st(), b = bOf(), sc = scoreNow(s);
      el.innerHTML = `<div class="dm pv pv-pf">
        <div class="dm-main">
          ${head('building', U('pfTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">${seg('pv-pf', k.profileIds.map(id => ({ id, label: `${id} · ${occName(bld(id).occ)}` })), S.id, U('pfChoose'))}</div>
          <div class="pv-pf-head">
            <div class="pv-pf-id"><b class="pv-id">${E(b.id)}</b><span>${E(occName(b.occ))} · ${E(K.sector(b.sector))}</span></div>
            <div class="pv-pf-score"><small>${E(U('modelInd'))}</small>${scoreChip(sc)}${sc !== b.score ? `<em>${E(fill(U('wasScore'), { s: b.score }))}</em>` : ''}</div>
            <div class="pv-pf-cat"><small>${E(U('catSet'))}</small>${s.cat ? `<span class="pv-cat b-${s.cat}">${E(bandName(s.cat))}</span>` : `<span class="dm-muted">${E(U('catNone'))}</span>`}</div>
          </div>
          <div class="dm-row">${box(U('pfAttrs'), ['synthetic'], attrsHTML(s))}${box(U('pfSystems'), ['synthetic'], systemsHTML(s))}</div>
          ${box(U('pfDrivers'), ['indication'], driversHTML(s))}
          <div class="dm-row">${box(U('pfHistory'), ['synthetic'], historyHTML())}${box(U('pfFresh'), ['indication'], freshHTML(s))}</div>
        </div>
        <aside class="dm-side">
          ${box(U('pfChecks'), ['indication'], checksHTML(s))}
          ${box(U('catTitle'), ['decision'], catHTML(s), 'mx-dec')}
          ${box(U('pfLog'), ['decision'], logHTML(s))}
          ${gate({ key: 'pv-sign', label: U('pfSign'), ready: ready(s), wait: U('pfSignWait'), done: R.locked(), doneText: fill(U('pfDone'), { id: b.id, n: checks().length, c: s.cat ? bandName(s.cat) : '', m: bandName(s.catBand || bandOf(sc).id) }) })}
          ${R.html()}
        </aside>
      </div>`;
      R.apply();
    }
    ctx.on('click', '[data-pv-pf]', (e, t) => { S.id = val(t, 'pv-pf'); K.keepFocus(el, render); });
    /* the inspector's responses, category and sign-off: set only by the inspector's own clicks */
    ctx.on('click', '[data-pv-q]', (e, t) => {
      if (R.locked()) return;
      const s = st(), id = val(t, 'id'), a = val(t, 'pv-q');
      s.q[id] = a; s.log.push({ kind: 'q', q: id, a });
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-pv-cat]', (e, t) => { if (R.locked()) return; const s = st(); s.pick = val(t, 'pv-cat'); s.cat = null; K.keepFocus(el, render); });
    ctx.on('input', '[data-pv-catwhy]', (e, t) => {
      if (R.locked()) return;
      const s = st(); s.why = t.value;
      const b = el.querySelector('[data-pv-catrec]'); if (b) b.disabled = !canCat(s);
      const h = el.querySelector('.pv-pf .pv-dec-body .pv-hint'); if (h) h.hidden = canCat(s);
    });
    ctx.on('click', '[data-pv-catrec]', () => {
      if (R.locked()) return;
      const s = st(); if (!canCat(s)) return;
      const model = bandOf(scoreNow(s)).id;
      s.cat = s.pick; s.catBand = model;
      s.log.push({ kind: 'cat', cat: s.pick, model, score: scoreNow(s), why: s.pick === model ? '' : s.why.trim() });
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-pv-sign]', () => { if (R.locked()) return; const s = st(); if (!ready(s)) return; const v = R.record().v; s.log.push({ kind: 'sign', v }); render(); });
    render();
  });

  /* ================================================================== 3. INSPECTION PRIORITISATION */
  const inspections = K.demo((el, ctx) => {
    const k = C(), I = k.inspections, B = k.buildings;
    const S = { cap: I.capacity, ch: {} };
    const ranked = () => [...B].sort((a, b) => b.priority - a.priority || a.dueDays - b.dueDays);
    const suggestion = () => ranked().slice(0, S.cap).map(b => b.id);
    /* a change counts while it still differs from the suggestion at the current capacity */
    const effective = () => { const sg = new Set(suggestion()); return Object.entries(S.ch).filter(([id, c]) => (c.type === 'remove' ? sg.has(id) : !sg.has(id))); };
    const draft = () => { const ch = Object.fromEntries(effective()); return [...suggestion().filter(id => !ch[id]), ...Object.keys(ch).filter(id => ch[id].type === 'add')]; };
    const unreasoned = () => effective().filter(([, c]) => !c.reason).length;
    const ready = () => { const n = draft().length; return n > 0 && n <= S.cap && !unreasoned(); };
    const reasonName = c => L((c.type === 'remove' ? I.removeReasons : I.addReasons).find(r => r.id === c.reason).name);
    const openChecks = () => checks(draft()).filter(c => !c.ok).length;
    /* approving the week locks the capacity, every change and its reason until reopened */
    const R = lock(el, ctx, 'inspections', {
      controls: '[data-pv-cap], [data-pv-rm], [data-pv-add], [data-pv-reason], [data-pv-undo], [data-pv-approve]', role: () => U('lkByPlanner'), onChange: render,
      absent: () => U('lkNotInWeek'),
      items: () => {
        const ch = Object.fromEntries(effective()), dr = draft();
        const value = id => (ch[id] ? `${U(ch[id].type === 'remove' ? 'inRemoved' : 'inAdded')} (${ch[id].reason ? reasonName(ch[id]) : U('inNeedReason')})` : U('lkInWeek'));
        return [{ id: 'cap', label: U('inCap'), value: String(S.cap) }, ...[...new Set([...dr, ...Object.keys(ch)])].map(id => ({ id, label: id, value: value(id) }))];
      },
      summary: () => fill(U('inSum'), { n: draft().length, c: effective().length, k: openChecks() })
    });

    function reasonsOf(b) {
      const r = [fill(U('rsScore'), { s: b.score, b: bandName(bandOf(b.score).id) })];
      if (b.dueStatus === 'overdue') r.push(fill(U('rsOverdue'), { d: q(b.due) }));
      else if (b.dueStatus === 'soon') r.push(fill(U('rsSoon'), { d: q(b.due) }));
      if (b.outcome === 'major') r.push(U('rsMajor'));
      if (b.confidence === 'low') r.push(U('rsLowConf'));
      return r.slice(0, 3);
    }
    function rowHTML(b, i, ch) {
      const c = ch[b.id], removed = c && c.type === 'remove', added = c && c.type === 'add';
      const action = c ? `${pill(U(removed ? 'inRemoved' : 'inAdded'), 'human')}${c.reason ? `<span class="pv-reason">${E(reasonName(c))}</span>` : `<span class="pv-need">${E(U('inNeedReason'))}</span>`}<button class="btn btn-ghost btn-sm" data-pv-undo="${E(b.id)}">${icon('reset')} ${E(U('inUndo'))}</button>`
        : `<button class="btn btn-ghost btn-sm" data-pv-rm="${E(b.id)}">${icon('close')} ${E(U('inRemove'))}</button>`;
      const why = c && !c.reason ? `<tr class="pv-why-row"><td colspan="6"><span class="dm-sub">${E(U(removed ? 'inWhyRemove' : 'inWhyAdd'))}</span>${acts((removed ? I.removeReasons : I.addReasons).map(r => ({ key: 'pv-reason', val: r.id, id: b.id, label: L(r.name) })), true)}</td></tr>` : '';
      return `<tr class="${removed ? 'pv-removed' : ''}${added ? ' pv-added' : ''}"><td class="mono">${removed ? '·' : i}</td>
        <th scope="row"><b class="pv-id">${E(b.id)}</b><small>${E(occName(b.occ))} · ${E(K.sector(b.sector))}</small></th>
        <td>${scoreChip(b.score, true)}</td>
        <td class="pv-due"><span class="pv-mono">${E(b.due)}</span>${duePill(b)}</td>
        <td><ul class="pv-rs">${(added ? [] : reasonsOf(b)).map(r => `<li>${E(r)}</li>`).join('')}${added ? `<li class="h">${E(U('inByPlanner'))}</li>` : ''}</ul></td>
        <td class="pv-act">${action}</td></tr>${why}`;
    }
    function tableHTML() {
      const ch = Object.fromEntries(effective()), sg = suggestion(), adds = Object.keys(ch).filter(id => ch[id].type === 'add');
      let n = 0;
      const rows = [...sg, ...adds].map(id => { const b = bld(id); if (!(ch[id] && ch[id].type === 'remove')) n += 1; return rowHTML(b, n, ch); }).join('');
      return `<div class="pv-scroll"><table class="kt-table pv-week"><thead><tr><th scope="col">#</th><th scope="col">${E(U('inBuilding'))}</th><th scope="col">${E(U('inScore'))}</th><th scope="col">${E(U('inDue'))}</th><th scope="col">${E(U('inReasons'))}</th><th scope="col"><span class="sr-only">${E(U('inAction'))}</span></th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    function poolHTML() {
      const ch = Object.fromEntries(effective()), shown = new Set([...suggestion(), ...Object.keys(ch)]);
      return `<ul class="pv-pool">${ranked().filter(b => !shown.has(b.id)).map(b => `<li><span class="pv-pool-id"><b class="pv-id">${E(b.id)}</b><small>${E(occName(b.occ))} · ${E(K.sector(b.sector))}</small></span>
        ${scoreChip(b.score, true)}<span class="pv-pool-tags">${duePill(b)}${b.confidence === 'low' ? pill(U('lowConfShort'), 'warn') : ''}</span>
        <button class="btn btn-ghost btn-sm" data-pv-add="${E(b.id)}">${E(U('inAdd'))}</button></li>`).join('')}</ul>`;
    }
    function checks(dr) {
      const inW = new Set(dr), has = b => inW.has(b.id), of = id => B.filter(b => bandOf(b.score).id === id);
      const vh = of('vhigh'), hi = of('high'), od = B.filter(b => b.dueStatus === 'overdue');
      const per = Object.fromEntries(SECTORS().map(z => [z, dr.filter(id => bld(id).sector === z).length]));
      const gaps = SECTORS().filter(z => !per[z] && B.some(b => b.sector === z && b.confidence === 'low' && b.score >= 30));
      const miss = od.filter(b => !has(b)).sort((a, b) => b.priority - a.priority);
      return [
        { id: 'risk', ok: vh.every(has), title: fill(U('ckRisk'), { n: vh.filter(has).length, t: vh.length }),
          text: fill(U('ckRiskHigh'), { n: hi.filter(has).length, t: hi.length }) + (vh.every(has) ? '' : ' ' + fill(U('ckRiskMiss'), { list: vh.filter(b => !has(b)).map(b => b.id).join(U('sep')) })) },
        { id: 'due', ok: !miss.length, title: fill(U('ckDue'), { n: od.length - miss.length, t: od.length }),
          text: miss.length ? fill(U('ckDueMiss'), { list: miss.slice(0, 5).map(b => b.id).join(U('sep')), more: miss.length > 5 ? fill(U('ckMore'), { n: miss.length - 5 }) : '' }) : U('ckDueOk') },
        { id: 'spread', ok: !gaps.length, title: fill(U('ckSpread'), { n: SECTORS().filter(z => per[z]).length, t: SECTORS().length }),
          text: gaps.length ? fill(U('ckSpreadMiss'), { list: gaps.map(K.sector).join(U('sep')) }) : U('ckSpreadOk'), per, gaps }
      ];
    }
    function checksHTML(dr) {
      const cs = checks(dr), sp = cs[2];
      return `<ul class="kt-list pv-checks">${cs.map(c => `<li><b>${pill(U(c.ok ? 'ckOk' : 'ckWarn'), c.ok ? 'ok' : 'warn')}<span>${E(c.title)}</span></b><p>${E(c.text)}</p></li>`).join('')}</ul>
        <p class="dm-sub">${E(U('ckPerSector'))}</p>
        ${K.bars(SECTORS().map(z => ({ id: z, label: K.sector(z), value: sp.per[z], cls: sp.gaps.includes(z) ? 'warn' : sp.per[z] ? 'ok' : '' })), { max: Math.max(4, ...Object.values(sp.per)) })}`;
    }
    const miniMap = dr => { const inW = new Set(dr); return K.map({ label: U('inMap'), over: B.map(b => pinHTML(b, { dim: !inW.has(b.id), ring: inW.has(b.id) ? 'week' : '', big: true })).join('') }); };
    function render() {
      const dr = draft(), n = dr.length, over = n > S.cap, cs = checks(dr), open = cs.filter(c => !c.ok).length;
      const wait = !n ? U('inWaitEmpty') : over ? fill(U('inWaitOver'), { n, c: S.cap, x: n - S.cap }) : U('inWaitReason');
      el.innerHTML = `<div class="dm pv pv-in">
        <div class="dm-main">
          ${head('list', fill(U('inTitle'), { w: L(I.week.name) }), ['synthetic', 'indication'])}
          <div class="dm-tools">
            <div class="pv-cap"><span class="dm-sub">${E(U('inCap'))}</span>${seg('pv-cap', I.capacities.map(c => ({ id: String(c), label: String(c) })), String(S.cap), U('inCap'))}</div>
            <div class="pv-load${over ? ' over' : ''}"><b>${n} / ${S.cap}</b><span>${E(U('inLoad'))}</span></div>
          </div>
          ${box(U('inSuggested'), ['indication'], `${tableHTML()}${note(L(I.rule))}`)}
          ${box(fill(U('inPool'), { n: B.length - suggestion().length - effective().filter(([, c]) => c.type === 'add').length }), ['synthetic'], poolHTML(), 'pv-poolbox')}
        </div>
        <aside class="dm-side">
          ${box(U('ckTitle'), ['indication'], checksHTML(dr))}
          ${box(U('inMap'), ['synthetic'], `<div class="dm-plan pv-mini">${miniMap(dr)}</div>${legend([['pv-lg-week', U('lgWeek')], ['pv-lg-conf', U('lgConf')]])}`)}
          ${gate({ key: 'pv-approve', label: U('inGate'), ready: ready(), wait, done: R.locked(), doneText: fill(U('inDone'), { w: L(I.week.name), n, c: effective().length, k: open }) })}
          ${R.locked() ? '' : `<p class="pv-small">${E(fill(U('inOpenChecks'), { n: open }))}</p>`}
          ${R.html()}
        </aside>
      </div>`;
      R.apply();
    }
    /* the planner's capacity, changes, reasons and approval: set only by the planner's own clicks, refused once approved */
    ctx.on('click', '[data-pv-cap]', (e, t) => { if (R.locked()) return; S.cap = +val(t, 'pv-cap'); K.keepFocus(el, render); });
    ctx.on('click', '[data-pv-rm]', (e, t) => { if (R.locked()) return; S.ch[val(t, 'pv-rm')] = { type: 'remove', reason: null }; render(); });
    ctx.on('click', '[data-pv-add]', (e, t) => { if (R.locked()) return; S.ch[val(t, 'pv-add')] = { type: 'add', reason: null }; render(); });
    ctx.on('click', '[data-pv-reason]', (e, t) => { if (R.locked()) return; const c = S.ch[val(t, 'id')]; if (c) c.reason = val(t, 'pv-reason'); render(); });
    ctx.on('click', '[data-pv-undo]', (e, t) => { if (R.locked()) return; delete S.ch[val(t, 'pv-undo')]; render(); });
    ctx.on('click', '[data-pv-approve]', () => {
      if (R.locked()) return;
      if (!ready()) return;
      R.record();
      render();
    });
    render();
  });

  /* ================================================================== 4. HISTORICAL INCIDENT PATTERNS */
  const history = K.demo((el, ctx) => {
    const k = C(), H = k.history;
    const S = { mode: 'month', period: 'all', sel: 'electrical|7', hl: null, themes: {} };
    const causeName = id => L(H.causes.find(c => c.id === id).name);
    const recs = () => (S.period === 'all' ? H.incidents : H.incidents.filter(r => H.months[r.m].p === S.period));
    const colOf = (r, mode = S.mode) => (mode === 'month' ? String(H.months[r.m].mo) : r.s);
    const cols = (mode = S.mode) => (mode === 'month' ? H.monthNames.map((n, i) => ({ id: String(i), label: n })) : SECTORS().map(z => ({ id: z, label: { en: z, ar: z } })));
    const colLabel = id => (S.mode === 'month' ? L(H.monthNames[+id]) : K.sector(id));
    const periodName = () => (S.period === 'all' ? U('hiAllYears') : L(H.periods.find(p => p.id === S.period).name));
    const chosen = () => Object.keys(S.themes);
    const ready = () => chosen().length > 0 && chosen().length <= H.maxThemes && chosen().every(id => S.themes[id].length > 0);
    const baseline = t => Math.round(H.incidents.filter(r => r.c === t.cause && S.themes[t.id].includes(r.s)).length / H.periods.length);
    const themeName = id => L(H.themes.find(t => t.id === id).name);
    const plan = () => ({ n: chosen().length, a: new Set(chosen().flatMap(id => S.themes[id])).size, list: chosen().map(themeName).join(U('sepList')) });
    /* recording the campaign plan locks the themes and their target sectors until reopened */
    const R = lock(el, ctx, 'history', {
      controls: '[data-pv-theme], [data-pv-area], [data-pv-camp]', role: () => U('lkByPlanner'), onChange: render,
      absent: () => U('lkNotChosen'),
      items: () => chosen().map(id => ({ id, label: themeName(id), value: S.themes[id].join(U('sep')) || U('none') })),
      summary: () => fill(U('hiSum'), plan())
    });

    function heatHTML() {
      const cnt = {};
      for (const r of recs()) { const key = r.c + '|' + colOf(r); cnt[key] = (cnt[key] || 0) + 1; }
      return K.heat({ rows: H.causes.map(c => ({ id: c.id, label: c.name })), cols: cols(), value: (r, c) => cnt[r.id + '|' + c.id] || 0, key: 'pv-cell', sel: S.sel, caption: U('hiHeat') });
    }
    function trendHTML() {
      const cause = S.sel.split('|')[0], order = [cause, ...H.causes.map(c => c.id).filter(id => id !== cause)];
      const per = id => H.periods.map(p => H.incidents.filter(r => r.c === id && H.months[r.m].p === p.id).length);
      const series = order.map(id => ({ id, label: H.causes.find(c => c.id === id).name, cls: `pv-k-${id}${id === cause ? '' : ' pv-fade'}`, values: per(id) }));
      const v = per(cause), ch = Math.round((v[2] - v[0]) / v[0] * 100);
      return K.columns({ cats: H.periods.map(p => ({ id: p.id, label: { en: p.short, ar: p.short } })), series, h: 170, w: 640 })
        + `<p class="pv-trend">${E(fill(U('trendLine'), { c: causeName(cause), a: v[0], b: v[1], d: v[2], p: q((ch > 0 ? '+' : '') + ch + '%') }))}</p>`;
    }
    function cellHTML() {
      const [cause, col] = S.sel.split('|'), all = recs().filter(r => r.c === cause), xs = all.filter(r => colOf(r) === col);
      const where = S.mode === 'month' ? xs : all, max = Math.max(1, ...SECTORS().map(z => where.filter(r => r.s === z).length));
      const zoneN = z => where.filter(r => r.s === z.id).length;
      const mini = K.map({ roads: false, label: U('hiWhere'),
        zoneStyle: z => `fill:rgba(255,138,61,${(0.05 + 0.75 * zoneN(z) / max).toFixed(3)})`,
        over: K.world().zones.map(z => `<text class="pv-zn${S.mode === 'sector' && z.id === col ? ' on' : ''}" x="${z.x + z.w / 2}" y="${z.y + z.h / 2 + 12}">${zoneN(z)}</text>${S.mode === 'sector' && z.id === col ? `<rect class="pv-zsel" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"/>` : ''}`).join('') });
      const settings = H.settings.map(s => ({ id: s.id, label: s.name, value: xs.filter(r => r.o === s.id).length })).filter(s => s.value).sort((a, b) => b.value - a.value).slice(0, 4);
      return `<div class="pv-cell-top"><b>${E(causeName(cause))} · ${E(colLabel(col))}</b><span>${E(periodName())}</span></div>
        <div class="kt-stats">${S.period === 'all' ? H.periods.map(p => `<div class="kt-stat"><small>${E(p.short)}</small><b>${xs.filter(r => H.months[r.m].p === p.id).length}</b></div>`).join('') : ''}<div class="kt-stat"><small>${E(U('hiTotal'))}</small><b>${xs.length}</b></div></div>
        <p class="dm-sub">${E(U('hiWhen'))}</p>${K.bars(H.hours.map(h => ({ id: h.id, label: h.name, value: xs.filter(r => r.h === h.id).length })), {})}
        <p class="dm-sub">${E(U('hiSetting'))}</p>${settings.length ? K.bars(settings, {}) : `<p class="dm-muted">${E(U('hiNone'))}</p>`}
        <p class="dm-sub">${E(S.mode === 'month' ? U('hiWhere') : fill(U('hiWhereAll'), { c: causeName(cause) }))}</p><div class="dm-plan pv-mini">${mini}</div>`;
    }
    function patternsHTML() {
      return `<ul class="kt-list">${H.patterns.map(p => `<li class="${S.hl === p.id ? 'sel' : ''}"><b><span class="kt-id ai">${icon('aispark')}</span>${E(L(p.title))}</b><p>${E(L(p.text))}</p>
        <div class="dm-acts"><button class="btn btn-ghost btn-sm" data-pv-pat="${E(p.id)}">${icon('search')} ${E(U('patShow'))}</button></div></li>`).join('')}</ul>${note(U('patNote'), 'alert')}`;
    }
    function campHTML() {
      const n = chosen().length;
      return `<p class="dm-muted">${E(fill(U('campHelp'), { n: H.maxThemes }))}</p>
        <ul class="pv-themes">${H.themes.map(t => {
          const on = !!S.themes[t.id], full = !on && n >= H.maxThemes;
          return `<li class="${on ? 'on' : ''}"><button class="pv-theme" data-pv-theme="${E(t.id)}" aria-pressed="${on}"${full ? ' disabled' : ''}><i aria-hidden="true">${on ? icon('check') : ''}</i><span>${E(L(t.name))}</span></button>
            ${on ? `<div class="pv-areas"><span class="dm-sub">${E(U('campAreas'))}</span><div class="pv-chips">${SECTORS().map(z => `<button class="pv-chip h sq${S.themes[t.id].includes(z) ? ' on' : ''}" data-pv-area="${z}" data-id="${E(t.id)}" aria-pressed="${S.themes[t.id].includes(z)}" aria-label="${E(K.sector(z))}">${z}</button>`).join('')}</div>
              ${S.themes[t.id].length ? `<p class="pv-base">${E(fill(U('campBase'), { n: baseline(t), c: causeName(t.cause), list: S.themes[t.id].join(U('sep')) }))}</p>` : ''}</div>` : ''}</li>`;
        }).join('')}</ul>
        <p class="pv-count">${E(fill(U('campCount'), { n, m: H.maxThemes }))}</p>`;
    }
    function render() {
      el.innerHTML = `<div class="dm pv pv-hi">
        <div class="dm-main">
          ${head('pulse', U('hiTitle'), ['synthetic', 'indication'])}
          <div class="dm-tools">
            ${seg('pv-mode', [{ id: 'month', label: U('hiByMonth') }, { id: 'sector', label: U('hiBySector') }], S.mode, U('hiView'))}
            ${seg('pv-per', [{ id: 'all', label: U('hiAll') }, ...H.periods.map(p => ({ id: p.id, label: { en: p.short, ar: p.short } }))], S.period, U('hiPeriod'))}
          </div>
          <div class="pv-heat" dir="ltr">${heatHTML()}</div>
          <p class="pv-small">${E(fill(U('hiHelp'), { p: periodName(), n: recs().length }))}</p>
          ${box(U('hiTrend'), ['synthetic'], `<div class="pv-cols">${trendHTML()}</div>${legend(H.causes.map(c => [`pv-lg pv-k-${c.id}`, L(c.name)]))}`)}
          ${box(U('patTitle'), ['indication'], patternsHTML())}
        </div>
        <aside class="dm-side">
          ${box(U('hiCell'), ['synthetic'], cellHTML())}
          ${box(U('campTitle'), ['decision'], campHTML(), 'mx-dec')}
          ${gate({ key: 'pv-camp', label: U('campGate'), ready: ready(), wait: U('campWait'), done: R.locked(), doneText: fill(U('campDone'), plan()) })}
          ${R.html()}
        </aside>
      </div>`;
      R.apply();
      const p = S.hl && H.patterns.find(x => x.id === S.hl);
      if (p && p.focus.mode === S.mode) p.focus.cols.forEach(c => { const b = el.querySelector(`[data-pv-cell="${p.focus.row}|${c}"]`); if (b) b.classList.add('pv-hl'); });
    }
    ctx.on('click', '[data-pv-mode]', (e, t) => {
      const mode = val(t, 'pv-mode'), cause = S.sel.split('|')[0], cnt = {};
      for (const r of recs()) if (r.c === cause) { const c = colOf(r, mode); cnt[c] = (cnt[c] || 0) + 1; }
      S.mode = mode; S.sel = cause + '|' + cols(mode).reduce((a, c) => ((cnt[c.id] || 0) > (cnt[a] || 0) ? c.id : a), cols(mode)[0].id); S.hl = null;
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-pv-per]', (e, t) => { S.period = val(t, 'pv-per'); K.keepFocus(el, render); });
    ctx.on('click', '[data-pv-cell]', (e, t) => { S.sel = val(t, 'pv-cell'); K.keepFocus(el, render); });
    ctx.on('click', '[data-pv-pat]', (e, t) => { const p = H.patterns.find(x => x.id === val(t, 'pv-pat')); S.mode = p.focus.mode; S.sel = p.focus.row + '|' + p.focus.cols[0]; S.hl = p.id; K.keepFocus(el, render); });
    /* the planner's campaign themes and target areas: set only by the planner's own clicks */
    ctx.on('click', '[data-pv-theme]', (e, t) => { if (R.locked()) return; const id = val(t, 'pv-theme'); if (S.themes[id]) delete S.themes[id]; else if (chosen().length < H.maxThemes) S.themes[id] = []; K.keepFocus(el, render); });
    ctx.on('click', '[data-pv-area]', (e, t) => {
      if (R.locked()) return;
      const id = val(t, 'id'), z = val(t, 'pv-area'), a = S.themes[id]; if (!a) return;
      S.themes[id] = a.includes(z) ? a.filter(x => x !== z) : [...a, z].sort(); K.keepFocus(el, render);
    });
    ctx.on('click', '[data-pv-camp]', () => {
      if (R.locked()) return;
      if (!ready()) return;
      R.record();
      render();
    });
    render();
  });

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['prevention-risk'] = { riskmap, profile, inspections, history };
})();
