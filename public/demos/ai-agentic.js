'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DEMONSTRATIONS FOR DOMAIN 07, AI & AGENTIC INVESTIGATION

   Six live demonstrations, one per use case, on the synthetic case file CF-0147
   (cases/fc-0147-file.js), the file of domain 02's synthetic case FC-0147. No AI model runs:
   what an assistant would do is scripted for this showcase and labelled illustrative.
     planner    investigation assistant as a proposed task plan: each step's tool, data scope and
                risk; the investigator approves, narrows or declines each step; approved steps
                run deterministically with scripted results; a stop control halts everything and
                withdraws approvals not yet used; an audit log lists every proposal, decision, run
     review     case file review: a completeness checklist against the case file standard and inconsistencies
                between documents (quoting both), each answered by the investigator, then the
                gate that confirms the file is ready for supervisor review
     custody    chain-of-custody verification: every exhibit on one timeline, fixed checks
                (continuity, time with a person or courier, seal, hash, signature) and the
                investigator's decision on each flag; the log is never changed, notes are appended
     knowledge  the knowledge source register a future assistant would be bound to: versions,
                owners, review dates and status, the knowledge manager's decisions, eligibility
                and the citation rule. No question box, no answers, no retrieval. Published
                standards appear by name and title only; every internal document, and every place
                one is cited, carries the label "Illustrative reference · pending validation"
     report     automated report generation with human approval: sections filled by a fixed template from
                recorded decisions, every sentence with provenance chips; the determination
                stays blank until the investigator records it; sign-off needs every section approved
     statements generative AI for interview and statement summaries: a scripted AI-prepared summary of the
                occupant's interview, every sentence citing its transcript lines; the investigator
                reviews each sentence against the highlighted lines and accepts, edits (scripted
                wording) or rejects it; sentences the lines do not support, or that drop a hedge, are
                flagged as indications, not findings; signing waits for every sentence; the signed
                record is labelled "AI-assisted summary, reviewed by the investigator" and keeps the
                original AI-prepared text and the transcript; the Arabic machine translation awaits a
                qualified translator's review. Nothing is generated live

   Every check or scripted output is labelled an indication; every choice is the investigator's
   (or the knowledge manager's) and is labelled a decision. Decisions are written only inside
   user event handlers, into S.dec. Nothing is stored: state lasts for the session on screen.

   API: FAIN_DEMOS['ai-agentic'][name].mount(element) returns { destroy } (demos/kit.js).
   ===================================================================== */
(function () {
  const K = window.FAIN_KIT, U = K.strings('ai-agentic'), C = () => K.caseOf('ai-agentic');
  const { L, E, fill, icon, kind, head, seg, acts, dec, note, box, gate, legend, pill } = K;

  /* ------------------------------------------------------------------ shared helpers */
  const q = s => '⁦' + s + '⁩'; // keeps a code, a date or a number with its unit in order inside Arabic text
  const pad = n => String(n).padStart(2, '0');
  const secs = t => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + (s || 0); };
  const hms = n => [Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60].map(pad).join(':');
  const tmin = t => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10), +t.slice(11, 13), +t.slice(14, 16)) / 60000;
  /* in Arabic a filled template slot keeps the sentence direction, so mixed values read right to left */
  const rtl = () => (window.I18N && window.I18N.lang) === 'ar';
  const dm = t => q(`${t.slice(8, 10)}/${t.slice(5, 7)}\u00a0${t.slice(11, 16)}`);
  const dur = m => fill(U('hoursMin'), { h: Math.floor(m / 60), m: m % 60 });
  const party = id => C().parties.find(p => p.id === id);
  const pname = id => { const p = party(id); return p ? L(p.name) : id; };
  const doc = id => C().docs.find(d => d.id === id);
  const exh = id => C().exhibits.find(x => x.id === id);
  const refOf = s => (s.ref ? ((window.FAIN_REFERENCES || { items: [] }).items.find(r => r.id === s.ref) || null) : null);
  const ksCode = s => (s.ref ? (refOf(s) || { code: s.ref }).code : s.code);
  const ksTitle = s => (s.ref ? (refOf(s) || { title: '' }).title : s.title);
  const ks = id => C().knowledge.sources.find(s => s.id === id);
  /* a published standard is cited by its name alone; an internal document by its code and version */
  const ksName = s => (s.ref ? ksCode(s) : ksCode(s) + ' ' + s.version);
  /* internal documents are illustrative: the entry and every citation of it carry this label */
  const ill = s => (s && s.illustrative ? `<span class="ag-ill">${icon('info')}${E(U('illLabel'))}</span>` : '');
  const illFor = s => (s && s.illustrative ? `<p class="ag-ill-for"><span><b class="mono" dir="ltr">${E(ksName(s))}</b><span>${E(L(ksTitle(s)))}</span></span>${ill(s)}</p>` : '');
  const pv = p => Object.fromEntries(Object.entries(p).map(([a, b]) => [a, b && typeof b === 'object' ? L(b) : b]));
  const field = (label, ctl) => `<label class="mx-field ag-field"><span>${E(label)}</span>${ctl}</label>`;
  const hint = (text, hidden = false) => `<small class="ag-need"${hidden ? ' hidden' : ''}>${E(text)}</small>`;
  const onKey = (ctx, sel, fn) => ctx.on('keydown', sel, (e, t) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e, t); } });

  /* ================================================================== 01 INVESTIGATION ASSISTANT: THE PROPOSED PLAN */
  const planner = K.demo((el, ctx) => {
    const P = C().plan, steps = P.steps;
    const fresh = () => ({ dec: {}, scope: {}, run: {}, gone: {}, log: [], t: secs(P.start), running: false, finished: false, stopped: false, cur: null, queue: [], timer: 0 });
    let S = fresh();
    const add = (who, k, p = {}, dt = 7) => { S.t += dt; S.log.push({ t: S.t, who, k, p }); };
    const seed = () => { add('a', 'lgPlan', { n: steps.length }, 0); steps.forEach(s => add('a', 'lgProposed', { id: s.id, t: s.title }, 1)); };
    seed();
    const step = id => steps.find(s => s.id === id);
    const scopeOf = s => S.scope[s.id] || s.proposed;
    const scopeLabel = s => { const o = s.scopes.find(x => x.id === scopeOf(s)); return o ? o.label : ''; };
    const locked = () => S.running || S.finished || S.stopped;
    const decided = () => steps.filter(s => S.dec[s.id]).length;
    const status = s => S.run[s.id] || (S.dec[s.id] === 'approve' ? 'approved' : S.dec[s.id] === 'decline' ? 'declined' : 'proposed');
    const ST = { proposed: ['stProposed', ''], approved: ['stApproved', 'human'], declined: ['stDeclined', ''], running: ['stRunning', 'ai'], done: ['stDone', 'ok'], skipped: ['stSkipped', ''], halted: ['stHalted', 'stop'] };
    const RISK = { low: 'ok', medium: 'warn', high: 'stop' };
    const ran = () => steps.filter(s => S.run[s.id] === 'done');
    const ready = () => (S.finished || S.stopped) && ran().every(s => S.dec['r:' + s.id]);

    const track = () => `<ol class="ag-track">${steps.map(s => {
      const st = status(s), mark = st === 'done' ? icon('check') : st === 'declined' || st === 'skipped' ? icon('close') : st === 'halted' ? icon('pause') : E(s.id);
      return `<li class="st-${st} r-${s.risk}${S.cur === s.id ? ' cur' : ''}"><span class="ag-track-dot" title="${E(s.id + ' · ' + L(s.title))}">${mark}</span><small>${E(U(ST[st][0]))}</small></li>`;
    }).join('')}</ol>`;
    function scopeSeg(s) {
      const off = locked() || !!S.dec[s.id];
      return `<div class="dm-seg ag-seg" role="group" aria-label="${E(U('plScope'))}">${s.scopes.map(o => {
        const on = S.scope[s.id] ? S.scope[s.id] === o.id : s.proposed === o.id;
        return `<button data-ag-pl-scope="${o.id}" data-id="${s.id}" aria-pressed="${on}" class="${on ? 'on' : ''}"${off ? ' disabled' : ''}>${E(L(o.label))}${s.proposed === o.id ? `<small>${E(U('plProposedScope'))}</small>` : ''}</button>`;
      }).join('')}</div>`;
    }
    function decisionHTML(s) {
      const d = S.dec[s.id];
      const txt = d === 'approve' ? fill(U('plApproved'), { s: L(scopeLabel(s)) }) : d === 'decline' ? U('plDeclined') : '';
      if (locked()) return S.gone[s.id] ? note(U('plWithdrawn'), 'pause') : txt ? dec(txt) : '';
      const need = s.risk === 'high' && !S.scope[s.id];
      return acts([
        { key: 'ag-pl', val: 'approve', id: s.id, label: U('plApprove'), icon: 'check', on: d === 'approve', disabled: need },
        { key: 'ag-pl', val: 'decline', id: s.id, label: U('plDecline'), icon: 'close', on: d === 'decline' }
      ]) + (need ? `<p class="ag-hint">${icon('lock')}<span>${E(U('plScopePick'))}</span></p>` : '') + (txt ? dec(txt) : '');
    }
    function resultHTML(s) {
      const st = S.run[s.id];
      if (st === 'running') return `<div class="ag-result run"><span class="ag-bar"><i></i></span></div>`;
      if (st !== 'done') return '';
      const r = S.dec['r:' + s.id];
      return `<div class="ag-result"><p class="ag-result-h"><b>${E(U('plResult'))}</b><span class="dm-kinds">${kind('illustrative')}${kind('indication')}</span></p>
        <p>${E(L(s.result[scopeOf(s)]))}</p>
        ${S.dec.closed ? '' : acts([{ key: 'ag-pl-res', val: 'record', id: s.id, label: U('plRecord'), icon: 'doc', on: r === 'record' }, { key: 'ag-pl-res', val: 'aside', id: s.id, label: U('plAside'), on: r === 'aside' }])}
        ${r ? dec(U(r === 'record' ? 'plRecorded' : 'plSetAside')) : ''}</div>`;
    }
    const stepHTML = s => {
      const st = status(s);
      return `<li class="ag-step st-${st} r-${s.risk}${S.cur === s.id ? ' cur' : ''}">
        <div class="ag-step-head"><span class="kt-id${s.risk === 'high' ? ' hot' : ''}">${s.id}</span><b>${E(L(s.title))}</b><span class="ag-pills">${pill(L(P.risks[s.risk]), RISK[s.risk])}${pill(U(ST[st][0]), ST[st][1])}</span></div>
        <p class="ag-why">${E(L(s.why))}</p>
        <dl class="ag-meta"><div><dt>${E(U('plTool'))}</dt><dd>${icon('cpu')}<span>${E(L(s.tool))}${s.cites ? `<span class="ag-ill-b">${ill(ks(s.cites))}</span>` : ''}</span></dd></div><div><dt>${E(U('plScope'))}</dt><dd>${scopeSeg(s)}</dd></div></dl>
        ${s.risk === 'high' ? `<div class="ag-lock">${icon('lock')}<p><b>${E(U('plHighWhy'))}</b>${E(U('plHighText'))}</p></div>` : ''}
        ${decisionHTML(s)}${resultHTML(s)}</li>`;
    };
    const logBox = () => `<section class="dm-box ag-logbox"><h6><span>${E(U('plLog'))}</span><small>${E(U('plLogClock'))} ${hms(S.t)}</small></h6>
      <ol class="ag-log">${S.log.slice().reverse().map(x => `<li class="w-${x.who}"><time>${hms(x.t)}</time><span><small>${E(U(x.who === 'a' ? 'actAssistant' : 'actInvestigator'))}</small>${E(fill(U(x.k), pv(x.p)))}</span></li>`).join('')}</ol></section>`;
    const scopeBox = () => {
      const ap = steps.filter(s => S.dec[s.id] === 'approve');
      return box(U('plScopeBox'), ['decision'], (ap.length ? `<ul class="ag-scopes">${ap.map(s => `<li><span class="kt-id">${s.id}</span><span>${E(L(scopeLabel(s)))}</span>${pill(L(P.risks[s.risk]), RISK[s.risk])}</li>`).join('')}</ul>` : `<p class="dm-muted">${E(U('plScopeNone'))}</p>`) + note(U('plLeast'), 'shield'));
    };

    function render() {
      const n = decided(), all = n === steps.length;
      const recN = ran().filter(s => S.dec['r:' + s.id] === 'record').length, decN = steps.filter(s => S.dec[s.id] === 'decline').length;
      el.innerHTML = `<div class="dm ag ag-pl">
        <div class="dm-main">
          ${head('agent', U('plTitle'), ['synthetic', 'illustrative', 'indication'])}
          <p class="ag-phase">${icon('route')}<span>${E(L(P.phase))}</span></p>
          <div class="dm-tools">
            <div class="ag-btns">
              <button class="btn btn-primary btn-sm" data-ag-pl-run ${!locked() && all ? '' : 'disabled'}>${icon('play')} ${E(U('plRun'))}</button>
              <button class="btn btn-ghost btn-sm ag-stop" data-ag-pl-stop ${S.stopped || S.finished || S.dec.closed ? 'disabled' : ''}><i class="ag-sq" aria-hidden="true"></i> ${E(U('plStop'))}</button>
              <button class="btn btn-ghost btn-sm" data-ag-pl-reset ${S.running ? 'disabled' : ''}>${icon('reset')} ${E(U('plReset'))}</button>
            </div>
            <span class="ag-count">${E(fill(U('plDecided'), { n, t: steps.length }))}</span>
          </div>
          ${!locked() && !all ? `<p class="ag-hint">${icon('info')}<span>${E(U('plRunWait'))}</span></p>` : ''}
          ${S.stopped ? `<p class="ag-stopped">${icon('pause')}<span>${E(U('plStopped'))}</span></p>` : ''}
          ${track()}
          <ol class="ag-steps">${steps.map(stepHTML).join('')}</ol>
        </div>
        <aside class="dm-side">
          ${scopeBox()}
          ${logBox()}
          ${gate({ key: 'ag-pl-gate', label: U('plGate'), ready: ready(), wait: U('plGateWait'), done: !!S.dec.closed, doneText: fill(U('plGateDone'), { ran: ran().length, rec: recN, dec: decN }) })}
        </aside>
      </div>`;
    }
    /* the deterministic run: approved steps only, in order; it never writes a decision */
    function tick() {
      if (S.cur) { S.run[S.cur] = 'done'; add('a', 'lgRan', { id: S.cur }, 20); S.cur = null; return K.keepFocus(el, render); }
      const id = S.queue.shift();
      if (!id) { ctx.stop(S.timer); S.timer = 0; S.running = false; S.finished = true; add('a', 'lgRunEnd', {}, 2); return K.keepFocus(el, render); }
      if (S.dec[id] === 'approve') { S.run[id] = 'running'; S.cur = id; }
      else { S.run[id] = 'skipped'; add('a', 'lgSkip', { id }, 1); }
      K.keepFocus(el, render);
    }
    ctx.on('click', '[data-ag-pl-scope]', (e, t) => {
      const s = step(t.dataset.id); if (!s || locked() || S.dec[s.id]) return;
      S.scope[s.id] = t.dataset.agPlScope; add('i', 'lgScope', { id: s.id, s: scopeLabel(s) });
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-pl]', (e, t) => {
      const s = step(t.dataset.id), v = t.dataset.agPl; if (!s || locked()) return;
      if (v === 'approve' && s.risk === 'high' && !S.scope[s.id]) return;
      if (S.dec[s.id] === v) { delete S.dec[s.id]; add('i', 'lgUndo', { id: s.id }); }
      else { S.dec[s.id] = v; add('i', v === 'approve' ? 'lgApprove' : 'lgDecline', { id: s.id, s: scopeLabel(s) }); }
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-pl-run]', () => {
      if (locked() || decided() < steps.length) return;
      S.running = true; S.queue = steps.map(s => s.id);
      add('a', 'lgRunStart', { n: steps.filter(s => S.dec[s.id] === 'approve').length });
      S.timer = ctx.every(K.reduced() ? 250 : 700, tick);
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-pl-stop]', () => {
      if (S.stopped || S.finished || S.dec.closed) return;
      if (S.timer) ctx.stop(S.timer);
      let n = 0;
      steps.forEach(s => {
        if (S.run[s.id] === 'done' || S.run[s.id] === 'skipped' || S.dec[s.id] === 'decline') return;
        if (S.dec[s.id] === 'approve') { delete S.dec[s.id]; S.gone[s.id] = true; n++; }
        S.run[s.id] = 'halted';
      });
      S.timer = 0; S.running = false; S.stopped = true; S.cur = null; S.queue = [];
      add('i', 'lgStop', { n });
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-pl-reset]', () => { if (S.running) return; S = fresh(); seed(); K.keepFocus(el, render); });
    ctx.on('click', '[data-ag-pl-res]', (e, t) => {
      const s = step(t.dataset.id); if (!s || S.dec.closed || S.run[s.id] !== 'done') return;
      S.dec['r:' + s.id] = t.dataset.agPlRes; add('i', t.dataset.agPlRes === 'record' ? 'lgRecord' : 'lgAside', { id: s.id });
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-pl-gate]', () => { if (!ready() || S.dec.closed) return; S.dec.closed = true; add('i', 'lgClose'); K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 02 INTELLIGENT CASE FILE REVIEW */
  const review = K.demo((el, ctx) => {
    const k = C(), R = k.review, PROC = ks(R.procedure);
    const S = { dec: {}, pick: {}, draft: {} };
    const statusOf = it => (!it.docs.length ? 'missing' : it.docs.some(id => doc(id).gaps.length) ? 'incomplete' : 'present');
    const gaps = R.checklist.filter(it => statusOf(it) !== 'present');
    const count = st => R.checklist.filter(it => statusOf(it) === st).length;
    const STP = { present: ['rvPresent', 'ok'], incomplete: ['rvIncomplete', 'warn'], missing: ['rvMissing', 'stop'] };
    const flag = id => R.flags.find(f => f.id === id);
    const ready = () => gaps.every(it => S.dec[it.id]) && R.flags.every(f => S.dec[f.id]);
    const okWhy = id => (S.draft[id] || '').trim().length >= 10;
    const tasks = () => [...gaps.filter(it => S.dec[it.id] && S.dec[it.id].v === 'task').map(it => ({ from: it.id, text: it.task })),
      ...R.flags.filter(f => S.dec[f.id] && S.dec[f.id].v === 'task').map(f => ({ from: f.id, text: f.task }))];
    const n = v => R.flags.filter(f => S.dec[f.id] && S.dec[f.id].v === v).length;

    const rowHTML = it => {
      const st = statusOf(it), d = S.dec[it.id], gapText = it.docs.flatMap(id => doc(id).gaps);
      return `<li class="ag-ck-row s-${st}">
        <span class="kt-id">${it.id}</span>
        <div class="ag-ck-item">
          <p class="ag-ck-t"><b>${E(L(it.item))}</b><small>${E(q('§' + it.clause))}</small></p>
          <p class="ag-docs">${it.docs.length ? it.docs.map(id => `<span class="ag-doc" title="${E(L(doc(id).title))}">${id}</span>`).join('') : `<span class="ag-doc none">${E(U('rvNoDoc'))}</span>`}</p>
          ${gapText.map(g => `<p class="ag-gap">${icon('alert')}<span>${E(L(g))}</span></p>`).join('')}
          ${st === 'present' ? '' : (S.dec.gate ? '' : acts([{ key: 'ag-rv-ck', val: 'task', id: it.id, label: U('rvTask'), icon: 'list', on: !!d && d.v === 'task' }, { key: 'ag-rv-ck', val: 'note', id: it.id, label: U('rvOutstanding'), on: !!d && d.v === 'note' }], true)) + (d ? dec(U(d.v === 'task' ? 'rvTasked' : 'rvNoted')) : '')}
        </div>
        ${pill(U(STP[st][0]), STP[st][1])}
      </li>`;
    };
    const flagHTML = f => {
      const d = S.dec[f.id], p = S.pick[f.id], cur = p || (d && d.v), [A, B] = f.docs.map(doc);
      const done = d ? (d.v === 'task' ? U('rvAccepted') : d.v === 'explained' ? fill(U('rvExplained'), { why: d.why }) : U('rvDismissed')) : '';
      const writing = p === 'explained' && !(d && d.v === 'explained') && !S.dec.gate;
      return `<li class="ag-flag${d ? ' done' : ''}">
        <b>${E(L(f.title))}</b>
        <p class="ag-cmp-l">${icon('link')}<small>${E(U('rvCompares'))}</small><span class="ag-doc">${f.docs[0]}</span><span class="ag-doc">${f.docs[1]}</span></p>
        <div class="ag-cmp">${[[A, f.a], [B, f.b]].map(([dd, side]) => `<div><small>${dd.id} · ${E(L(dd.title))}</small><span class="ag-q">${E(L(side.quote))}</span><b>${E(side.value)}</b></div>`).join('')}</div>
        <p>${E(L(f.text))}</p>
        ${S.dec.gate ? '' : acts([
          { key: 'ag-rv-fl', val: 'task', id: f.id, label: U('rvAccept'), icon: 'list', on: cur === 'task' },
          { key: 'ag-rv-fl', val: 'explained', id: f.id, label: U('rvExplain'), icon: 'doc', on: cur === 'explained' },
          { key: 'ag-rv-fl', val: 'dismiss', id: f.id, label: U('rvDismiss'), icon: 'close', on: cur === 'dismiss' }], true)}
        ${writing ? `<div class="ag-write">${field(U('rvReason'), `<textarea rows="2" data-ag-rv-why="${f.id}" placeholder="${E(U('rvReasonHint'))}">${E(S.draft[f.id] || '')}</textarea>`)}
          <button class="btn btn-primary btn-sm" data-ag-rv-rec="${f.id}" ${okWhy(f.id) ? '' : 'disabled'}>${icon('badge')} ${E(U('rvRecordReason'))}</button>${hint(U('rvReasonNeed'), okWhy(f.id))}</div>` : ''}
        ${done ? dec(done) : ''}
      </li>`;
    };
    function render() {
      const T = tasks(), pres = count('present');
      el.innerHTML = `<div class="dm ag ag-rv">
        <div class="dm-main">
          ${head('search', fill(U('rvTitle'), { sop: q(ksName(PROC)) }), ['synthetic', 'illustrative', 'indication'])}
          ${illFor(PROC)}
          <div class="ag-rv-top">
            <div class="kt-stats">
              <div class="kt-stat up"><small>${E(U('rvPresent'))}</small><b>${pres}</b></div>
              <div class="kt-stat ag-st-warn"><small>${E(U('rvIncomplete'))}</small><b>${count('incomplete')}</b></div>
              <div class="kt-stat down"><small>${E(U('rvMissing'))}</small><b>${count('missing')}</b></div>
            </div>
            ${K.meter(U('rvMeter'), Math.round(pres / R.checklist.length * 100))}
          </div>
          <ol class="ag-ck">${R.checklist.map(rowHTML).join('')}</ol>
          ${note(U('rvCheckNote'), 'alert')}
        </div>
        <aside class="dm-side">
          ${box(U('rvFlags'), ['indication'], `<ul class="ag-flags">${R.flags.map(flagHTML).join('')}</ul>`)}
          ${box(U('rvTasks'), ['decision'], T.length ? `<ol class="ag-tasks">${T.map((x, i) => `<li><span class="kt-id">${'TK-' + pad(i + 1)}</span><span>${E(L(x.text))}</span><small>${x.from}</small></li>`).join('')}</ol>` : `<p class="dm-muted">${E(U('rvNoTasks'))}</p>`)}
          ${gate({ key: 'ag-rv-gate', label: U('rvGate'), ready: ready(), wait: U('rvGateWait'), done: !!S.dec.gate, doneText: fill(U('rvGateDone'), { t: T.length, o: gaps.filter(it => S.dec[it.id] && S.dec[it.id].v === 'note').length, x: n('explained'), d: n('dismiss') }) })}
        </aside>
      </div>`;
    }
    ctx.on('click', '[data-ag-rv-ck]', (e, t) => {
      const id = t.dataset.id; if (S.dec.gate || !gaps.some(it => it.id === id)) return;
      S.dec[id] = { v: t.dataset.agRvCk }; K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-rv-fl]', (e, t) => {
      const f = flag(t.dataset.id), v = t.dataset.agRvFl; if (!f || S.dec.gate) return;
      S.pick[f.id] = v;
      if (v !== 'explained') S.dec[f.id] = { v };
      K.keepFocus(el, render);
      if (v === 'explained') { const ta = el.querySelector(`[data-ag-rv-why="${f.id}"]`); if (ta) ta.focus({ preventScroll: true }); }
    });
    ctx.on('input', '[data-ag-rv-why]', (e, t) => {
      const id = t.dataset.agRvWhy; S.draft[id] = t.value;
      const b = el.querySelector(`[data-ag-rv-rec="${id}"]`); if (b) { b.disabled = !okWhy(id); const h = b.nextElementSibling; if (h) h.hidden = okWhy(id); }
    });
    ctx.on('click', '[data-ag-rv-rec]', (e, t) => {
      const id = t.dataset.agRvRec; if (S.dec.gate || !okWhy(id)) return;
      S.dec[id] = { v: 'explained', why: S.draft[id].trim() }; K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-rv-gate]', () => { if (!ready() || S.dec.gate) return; S.dec.gate = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 03 CHAIN-OF-CUSTODY VERIFICATION SUPPORT */
  const custody = K.demo((el, ctx) => {
    const k = C(), R = k.custodyRules, LOG = k.custody, SOP = ks(R.sop);
    const S = { dec: {}, pick: {}, draft: {}, notes: [], h: R.sopGap, sel: 'EX-02', t: secs('10:00:00') };
    const T0 = tmin(R.window[0]), T1 = tmin(R.window[1]), X0 = 150, X1 = 984, LH = 30, TOP = 30;
    const x = m => X0 + (m - T0) / (T1 - T0) * (X1 - X0);
    const lanes = k.exhibits.flatMap(ex => [{ id: ex.id, ex: ex.id, copy: null }, ...LOG.filter(e => e.ex === ex.id && e.copy).map(e => ({ id: ex.id + '-' + e.copy, ex: ex.id, copy: e.copy }))]);
    const H = TOP + lanes.length * LH + 6;
    const tyOf = id => (party(id) || {}).type;
    const WHY = { continuity: 'whyCont', gap: 'whyGap', seal: 'whySeal', hash: 'whyHash', sign: 'whySign' };
    const ICO = { continuity: 'link', gap: 'clock', seal: 'lock', hash: 'shield', sign: 'doc' };
    const DEC = { resolve: 'cuResolved', escalate: 'cuEscalated', limit: 'cuLimited' };

    /* the fixed checks, run over the log as recorded */
    function flags() {
      const out = [];
      for (const ex of k.exhibits) {
        const all = LOG.filter(e => e.ex === ex.id), chain = all.filter(e => !e.copy);
        chain.forEach((e, i) => {
          const prev = chain[i - 1]; if (!prev) return;
          if (prev.to !== e.from) out.push({ id: 'continuity:' + e.id, type: 'continuity', e, txt: fill(U('flagCont'), { id: e.id, ex: ex.id, from: pname(e.from), prev: pname(prev.to) }) });
          const held = tmin(e.at) - tmin(prev.at);
          if (['person', 'courier'].includes(tyOf(prev.to)) && held > S.h * 60) out.push({ id: 'gap:' + e.id, type: 'gap', e, txt: fill(U('flagGap'), { ex: ex.id, who: pname(prev.to), dur: q(dur(held)), h: S.h, a: dm(prev.at), b: dm(e.at) }) });
        });
        all.forEach(e => {
          if (ex.seal && e.seal !== ex.seal) out.push({ id: 'seal:' + e.id, type: 'seal', e, txt: fill(U('flagSeal'), { ex: ex.id, got: e.seal, id: e.id, want: ex.seal }) });
          if (ex.hash && e.hash !== ex.hash) out.push({ id: 'hash:' + e.id, type: 'hash', e, txt: fill(U('flagHash'), { ex: ex.id, copy: e.copy || e.id, got: q(e.hash), want: q(ex.hash) }) });
          if (!e.signed) out.push({ id: 'sign:' + e.id, type: 'sign', e, txt: fill(U('flagSign'), { id: e.id, ex: ex.id, from: pname(e.from), to: pname(e.to) }) });
        });
      }
      return out.sort((a, b) => tmin(a.e.at) - tmin(b.e.at));
    }
    const entryOf = fid => fid.split(':')[1];
    const okNote = id => (S.draft[id] || '').trim().length >= 10;
    const noteText = nt => (nt.text != null ? nt.text : U(nt.k));

    function svg(F) {
      const flagged = new Set(F.map(f => f.e.id));
      let ticks = '';
      for (let m = Math.ceil(T0 / 720) * 720; m <= T1; m += 720) {
        const d = new Date(m * 60000), day = d.getUTCHours() === 0;
        ticks += `<line class="ag-cl-grid${day ? ' day' : ''}" x1="${x(m).toFixed(1)}" y1="${TOP - 4}" x2="${x(m).toFixed(1)}" y2="${H - 4}"/><text class="ag-cl-tick" x="${x(m).toFixed(1)}" y="${TOP - 11}">${day ? pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) : '12:00'}</text>`;
      }
      const rows = lanes.map((ln, i) => {
        const y = TOP + i * LH, cy = y + LH / 2, ents = LOG.filter(e => e.ex === ln.ex && (ln.copy ? e.copy === ln.copy : !e.copy));
        const segs = ents.map((e, j) => {
          const a = tmin(e.at), b = j < ents.length - 1 ? tmin(ents[j + 1].at) : T1;
          return `<rect class="ag-cl-seg ag-h-${tyOf(e.to)}" x="${x(a).toFixed(1)}" y="${cy - 5}" width="${Math.max(2, x(b) - x(a)).toFixed(1)}" height="10" rx="2"><title>${E(pname(e.to))}</title></rect>`;
        }).join('');
        const marks = ents.map(e => {
          const f = flagged.has(e.id);
          return `<g class="ag-cl-mk${f ? ' flag' : ''}" transform="translate(${x(tmin(e.at)).toFixed(1)} ${cy})"><circle r="${f ? 5.5 : 3.6}"/>${f ? `<text y="-9">${E(K.iso(e.id))}</text>` : ''}<title>${E(e.id + ' · ' + pname(e.from) + ' > ' + pname(e.to))}</title></g>`;
        }).join('');
        return `<g class="ag-cl-lane${S.sel === ln.ex ? ' sel' : ''}${ln.copy ? ' copy' : ''}" data-ag-cu-lane="${ln.ex}" role="button" tabindex="0" aria-label="${E(ln.copy ? ln.ex + ' ' + ln.copy : ln.ex)}" aria-pressed="${S.sel === ln.ex}">
          <rect class="ag-cl-row${i % 2 ? ' alt' : ''}" x="0" y="${y}" width="1000" height="${LH}"/>
          <text class="ag-cl-l" x="${ln.copy ? 26 : 12}" y="${cy + 4}">${E(K.iso(ln.copy ? ln.copy : ln.ex))}</text>${segs}${marks}</g>`;
      }).join('');
      return `<svg class="ag-cl" viewBox="0 0 1000 ${H}" role="img" aria-label="${E(U('cuTimeline'))}">${ticks}${rows}</svg>`;
    }
    function tableHTML(F) {
      const ex = exh(S.sel), ents = LOG.filter(e => e.ex === ex.id);
      return box(fill(U('cuLog'), { ex: ex.id }), ['synthetic'], `<p class="ag-ex-n">${E(L(ex.name))} <small>${E(L(k.exhibitKinds[ex.kind]))} · ${E(L(ex.from))}</small></p>
        <div class="ag-tw"><table class="kt-table ag-cu-table"><thead><tr><th scope="col">#</th><th scope="col">${E(U('cuWhen'))}</th><th scope="col">${E(U('cuFromTo'))}</th><th scope="col">${E(U('cuSealHash'))}</th><th scope="col">${E(U('cuSigned'))}</th></tr></thead>
        <tbody>${ents.map(e => {
          const fs = F.filter(f => f.e.id === e.id), bad = fs.some(f => f.type === 'seal' || f.type === 'hash'), ns = S.notes.filter(nt => nt.ref === e.id);
          return `<tr class="${fs.length ? 'flag' : ''}"><td class="mono">${e.id}${e.copy ? `<small>${E(fill(U('cuCopy'), { c: e.copy }))}</small>` : ''}</td><td class="mono">${E(dm(e.at))}</td>
            <td><span class="ag-ft">${E(pname(e.from))}<span class="ag-arrow">${icon('arrow')}</span>${E(pname(e.to))}</span></td><td class="mono${bad ? ' bad' : ''}">${E(e.seal || e.hash)}</td>
            <td>${e.signed ? pill(U('cuSignedYes'), 'ok') : pill(U('cuSignedNo'), 'stop')}</td></tr>
            ${ns.map(nt => `<tr class="ag-note-row"><td></td><td colspan="4">${icon('doc')}<time>${hms(nt.t)}</time><span>${E(U('actInvestigator'))}: ${E(noteText(nt))}</span></td></tr>`).join('')}`;
        }).join('')}</tbody></table></div>`);
    }
    function flagHTML(f) {
      const d = S.dec[f.id], cur = S.pick[f.id] || d, writing = cur === 'resolve' && d !== 'resolve' && !S.dec.gate;
      return `<li class="ag-flag t-${f.type}${d ? ' done' : ''}">
        <p class="ag-flag-h">${icon(ICO[f.type])}<b>${E(L(R.checks.find(c => c.id === f.type).title))}</b><span class="kt-id hot">${f.e.id}</span></p>
        <p>${E(f.txt)}</p><p class="ag-why2">${E(U(WHY[f.type]))}</p>
        ${S.dec.gate ? '' : acts([
          { key: 'ag-cu', val: 'resolve', id: f.id, label: U('cuResolve'), icon: 'doc', on: cur === 'resolve' },
          { key: 'ag-cu', val: 'escalate', id: f.id, label: U('cuEscalate'), icon: 'users', on: cur === 'escalate' },
          { key: 'ag-cu', val: 'limit', id: f.id, label: U('cuLimit'), icon: 'list', on: cur === 'limit' }], true)}
        ${writing ? `<div class="ag-write">${field(U('cuNotes'), `<textarea rows="2" data-ag-cu-why="${f.id}" placeholder="${E(U('cuNoteHint'))}">${E(S.draft[f.id] || '')}</textarea>`)}
          <button class="btn btn-primary btn-sm" data-ag-cu-rec="${f.id}" ${okNote(f.id) ? '' : 'disabled'}>${icon('doc')} ${E(U('cuAppend'))}</button>${hint(U('cuNoteNeed'), okNote(f.id))}</div>` : ''}
        ${d ? dec(U(DEC[d])) : ''}
      </li>`;
    }
    function render() {
      const F = flags(), cnt = id => F.filter(f => f.type === id).length, by = v => F.filter(f => S.dec[f.id] === v).length;
      const ready = F.every(f => S.dec[f.id]);
      el.innerHTML = `<div class="dm ag ag-cu">
        <div class="dm-main">
          ${head('lock', U('cuTitle'), ['synthetic', 'illustrative', 'indication'])}
          <div class="dm-tools">
            <div class="ag-th"><span>${E(U('cuThreshold'))}</span>${seg('ag-cu-h', R.gapHours.map(h => ({ id: String(h), label: fill(U('hoursN'), { h }) })), String(S.h), U('cuThreshold'))}</div>
            <span class="ag-sop"><small class="dm-muted">${E(fill(U('cuSop'), { sop: q(ksName(SOP)), h: R.sopGap }))}</small>${ill(SOP)}</span>
          </div>
          <div class="ag-clw" dir="ltr">${svg(F)}</div>
          ${legend([['ag-lg ag-h-person', U('lgPerson')], ['ag-lg ag-h-courier', U('lgCourier')], ['ag-lg ag-h-store', U('lgStore')], ['ag-lg ag-h-lab', U('lgLab')], ['ag-lg ag-flagdot', U('lgFlag')]])}
          ${tableHTML(F)}
          ${note(U('cuNeverFix'), 'lock')}
        </div>
        <aside class="dm-side">
          ${box(U('cuChecks'), ['indication'], `<ul class="ag-checks">${R.checks.map(c => `<li class="${cnt(c.id) ? 'hit' : ''}"><span>${icon(ICO[c.id])}</span><div><b>${E(L(c.title))}</b><small>${E(L(c.text))}</small></div>${cnt(c.id) ? pill(fill(U('cuFlagN'), { n: cnt(c.id) }), 'stop') : pill(U('cuPass'), 'ok')}</li>`).join('')}</ul>`)}
          ${box(U('cuFlags'), ['indication'], F.length ? `<ul class="ag-flags">${F.map(flagHTML).join('')}</ul>` : `<p class="dm-muted">${E(U('cuNoFlags'))}</p>`)}
          ${box(U('cuNotes'), ['decision'], `<p class="ag-integrity">${icon('lock')}<span>${E(fill(U('cuIntegrity'), { n: LOG.length, m: S.notes.length }))}</span></p>${S.notes.length ? `<ol class="ag-log">${S.notes.slice().reverse().map(nt => `<li class="w-i"><time>${hms(nt.t)}</time><span><small>${nt.ref} · ${E(U('actInvestigator'))}</small>${E(noteText(nt))}</span></li>`).join('')}</ol>` : `<p class="dm-muted">${E(U('cuNoNotes'))}</p>`}`)}
          ${gate({ key: 'ag-cu-gate', label: U('cuGate'), ready, wait: U('cuGateWait'), done: !!S.dec.gate, doneText: fill(U('cuGateDone'), { r: by('resolve'), e: by('escalate'), l: by('limit') }) })}
        </aside>
      </div>`;
    }
    const select = (e, t) => { S.sel = t.dataset.agCuLane; K.keepFocus(el, render); };
    ctx.on('click', '[data-ag-cu-lane]', select);
    onKey(ctx, '[data-ag-cu-lane]', select);
    ctx.on('click', '[data-ag-cu-h]', (e, t) => { S.h = +t.dataset.agCuH; K.keepFocus(el, render); });
    ctx.on('click', '[data-ag-cu]', (e, t) => {
      const id = t.dataset.id, v = t.dataset.agCu; if (S.dec.gate || !flags().some(f => f.id === id)) return;
      S.sel = exh(LOG.find(x2 => x2.id === entryOf(id)).ex).id;
      if (v === 'resolve') { S.pick[id] = 'resolve'; K.keepFocus(el, render); const ta = el.querySelector(`[data-ag-cu-why="${id}"]`); if (ta) ta.focus({ preventScroll: true }); return; }
      S.pick[id] = v; S.dec[id] = v; S.t += 37;
      S.notes.push({ t: S.t, ref: entryOf(id), k: v === 'escalate' ? 'noteEscalate' : 'noteLimit' });
      K.keepFocus(el, render);
    });
    ctx.on('input', '[data-ag-cu-why]', (e, t) => {
      const id = t.dataset.agCuWhy; S.draft[id] = t.value;
      const b = el.querySelector(`[data-ag-cu-rec="${id}"]`); if (b) { b.disabled = !okNote(id); const h = b.nextElementSibling; if (h) h.hidden = okNote(id); }
    });
    ctx.on('click', '[data-ag-cu-rec]', (e, t) => {
      const id = t.dataset.agCuRec; if (S.dec.gate || !okNote(id)) return;
      S.dec[id] = 'resolve'; S.t += 52;
      S.notes.push({ t: S.t, ref: entryOf(id), text: S.draft[id].trim() });
      S.draft[id] = ''; K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-cu-gate]', () => { const F = flags(); if (S.dec.gate || !F.every(f => S.dec[f.id])) return; S.dec.gate = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 04 INVESTIGATIVE KNOWLEDGE: THE GOVERNED REGISTER */
  const knowledge = K.demo((el, ctx) => {
    const k = C(), KN = k.knowledge, SRC = KN.sources;
    const S = { dec: {}, f: 'all', sel: 'KS-07' };
    const days = s => Math.round((Date.parse(s.review) - Date.parse(k.today)) / 864e5);
    const expired = s => days(s) < 0;
    const MAP = { approve: 'approved', suspend: 'suspended', review: 'under-review' };
    const DECT = { approve: 'knDecApproved', suspend: 'knDecSuspended', review: 'knDecReview' };
    const TONE = { approved: 'ok', 'under-review': 'warn', draft: '', expired: 'stop', suspended: 'stop' };
    const status = s => MAP[S.dec[s.id]] || s.status;
    const eligible = s => status(s) === 'approved' && !expired(s);
    const due = s => !expired(s) && days(s) <= KN.dueDays;
    const reasons = s => {
      if (eligible(s)) return [];
      const st = status(s);
      return [expired(s) && 'knWhyExpired', st === 'draft' && 'knWhyDraft', st === 'under-review' && 'knWhyReview', st === 'suspended' && 'knWhySuspended'].filter(Boolean);
    };
    const flagged = SRC.filter(s => !(s.status === 'approved' && !expired(s))).map(s => s.id);
    const ready = () => flagged.every(id => S.dec[id]);
    const src = id => SRC.find(s => s.id === id);
    const rbar = s => {
      const X = v => 4 + (Math.max(-200, Math.min(320, v)) + 200) / 520 * 82;
      return `<svg class="ag-rvb" viewBox="0 0 90 12" aria-hidden="true"><line class="t" x1="4" y1="6" x2="86" y2="6"/><line class="now" x1="${X(0).toFixed(1)}" y1="1" x2="${X(0).toFixed(1)}" y2="11"/><circle class="${expired(s) ? 'bad' : due(s) ? 'due' : 'ok'}" cx="${X(days(s)).toFixed(1)}" cy="6" r="3.2"/></svg>`;
    };
    const statusPill = s => `<span class="kt-pill ag-pill ${TONE[status(s)]}">${E(L(KN.statuses[status(s)]))}</span>`;
    /* a published standard has no edition in the register: the edition held is still to be confirmed */
    const ver = s => (s.ref ? `<small class="ag-kn-tbc">${E(U('knEditionTbc'))}</small>` : `<span class="mono">${E(s.version)}</span>`);

    function tableHTML() {
      const rows = SRC.filter(s => S.f === 'all' || (S.f === 'yes') === eligible(s));
      return `<div class="ag-tw"><table class="kt-table ag-kn-table"><thead><tr><th scope="col">${E(U('knSource'))}</th><th scope="col">${E(U('knVersion'))}</th><th scope="col">${E(U('knReview'))}</th><th scope="col">${E(U('knStatus'))}</th></tr></thead>
        <tbody>${rows.map(s => `<tr class="${S.sel === s.id ? 'sel' : ''}${eligible(s) ? '' : ' no'}" data-ag-kn-row="${s.id}" tabindex="0" aria-selected="${S.sel === s.id}">
          <td><span class="ag-kn-code"><b class="mono">${E(ksCode(s))}</b><small>${E(L(KN.kinds[s.ref ? 'published' : 'internal']))}</small></span><span class="ag-kn-t">${E(L(ksTitle(s)))}</span><small class="ag-kn-o">${E(L(s.owner))}</small>${ill(s)}</td>
          <td>${ver(s)}</td>
          <td><span class="ag-kn-rv"><span class="mono">${s.review}</span>${rbar(s)}</span></td>
          <td><span class="ag-kn-s">${statusPill(s)}${eligible(s) ? (due(s) ? `<small class="ag-kn-due">${icon('clock')}${E(fill(U('knDue'), { d: KN.dueDays }))}</small>` : '') : `<small class="ag-kn-x">${icon('alert')}${E(U('knNot'))}</small>`}</span></td></tr>`).join('')}</tbody></table></div>`;
    }
    function selHTML() {
      const s = src(S.sel), d = S.dec[s.id], ok = eligible(s), rs = reasons(s);
      return `<p class="ag-kn-sel"><b class="mono">${E(ksCode(s))}</b>${ver(s)}</p>
        <p class="ag-kn-st">${E(L(ksTitle(s)))}</p>
        ${s.illustrative ? `<p>${ill(s)}</p>` : ''}
        <dl class="ag-dl"><div><dt>${E(U('knOwner'))}</dt><dd>${E(L(s.owner))}</dd></div><div><dt>${E(U('knReview'))}</dt><dd class="mono">${s.review}</dd></div><div><dt>${E(U('knStatus'))}</dt><dd>${statusPill(s)}</dd></div></dl>
        <p class="ag-elig ${ok ? 'yes' : 'no'}">${icon(ok ? 'check' : 'alert')}<span>${E(U(ok ? 'knEligible' : 'knNot'))}${rs.length ? ': ' + E(rs.map(r => U(r)).join(U('listSep'))) : ''}</span>${kind('indication')}</p>
        ${S.dec.gate ? '' : acts([
          { key: 'ag-kn', val: 'approve', id: s.id, label: U('knApprove'), icon: 'check', on: d === 'approve', disabled: expired(s) },
          { key: 'ag-kn', val: 'suspend', id: s.id, label: U('knSuspend'), icon: 'pause', on: d === 'suspend' },
          { key: 'ag-kn', val: 'review', id: s.id, label: U('knSendReview'), icon: 'reset', on: d === 'review' }], true)}
        ${expired(s) && !S.dec.gate ? `<p class="ag-hint">${icon('lock')}<span>${E(U('knApproveBlocked'))}</span></p>` : ''}
        ${d ? dec(U(DECT[d])) : ''}
        ${note(U('knKM'), 'user')}`;
    }
    function eligHTML() {
      const ok = SRC.filter(eligible), ex = ok.find(s => s.id === 'KS-06') || ok[0];
      return `<p class="ag-kn-n">${E(fill(U('knEligibleN'), { n: ok.length, t: SRC.length }))}</p>
        <ul class="ag-cites">${ok.map(s => `<li${s.illustrative ? ' class="ill"' : ''}><b class="mono">${E(ksCode(s))}</b>${s.ref ? '' : `<small class="mono">${E(s.version)}</small>`}</li>`).join('')}</ul>
        ${ok.some(s => s.illustrative) ? legend([['ag-ill-sw', U('illLabel')]]) : ''}
        <div class="ag-rule"><p class="ag-rule-h">${icon('shield')}<b>${E(U('knRuleTitle'))}</b></p><p>${E(U('knRule'))}</p>
          ${ex ? `<p class="ag-cite-fmt"><small>${E(U('knCiteFmt'))}</small><code dir="ltr">[${E(ksName(ex))}]</code>${kind('template')}${ill(ex)}</p>` : ''}</div>
        ${note(U('knNoAnswers'), 'info')}`;
    }
    function render() {
      const okN = SRC.filter(eligible).length, dueN = SRC.filter(s => eligible(s) && due(s)).length;
      el.innerHTML = `<div class="dm ag ag-kn">
        <div class="dm-main">
          ${head('openbook', U('knTitle'), ['synthetic', 'illustrative', 'indication'])}
          <div class="dm-tools">
            ${seg('ag-kn-f', [{ id: 'all', label: U('knAll') }, { id: 'yes', label: U('knEligible') }, { id: 'no', label: U('knNot') }], S.f, U('knStatus'))}
            <div class="kt-stats ag-kn-stats">
              <div class="kt-stat up"><small>${E(U('knEligible'))}</small><b>${okN}</b></div>
              <div class="kt-stat down"><small>${E(U('knNot'))}</small><b>${SRC.length - okN}</b></div>
              <div class="kt-stat ag-st-warn"><small>${E(U('knStatDue'))}</small><b>${dueN}</b></div>
            </div>
          </div>
          ${tableHTML()}
          ${note(U('knEdition'), 'openbook')}
        </div>
        <aside class="dm-side">
          ${box(U('knSource'), ['decision'], selHTML())}
          ${box(U('knEligibleBox'), ['indication'], eligHTML())}
          ${gate({ key: 'ag-kn-gate', label: U('knGate'), ready: ready(), wait: U('knGateWait'), done: !!S.dec.gate, doneText: fill(U('knGateDone'), { e: okN, n: SRC.length - okN }) })}
        </aside>
      </div>`;
    }
    const pick = (e, t) => { S.sel = t.dataset.agKnRow; K.keepFocus(el, render); };
    ctx.on('click', '[data-ag-kn-row]', pick);
    onKey(ctx, '[data-ag-kn-row]', pick);
    ctx.on('click', '[data-ag-kn-f]', (e, t) => { S.f = t.dataset.agKnF; K.keepFocus(el, render); });
    ctx.on('click', '[data-ag-kn]', (e, t) => {
      const s = src(t.dataset.id), v = t.dataset.agKn; if (!s || S.dec.gate) return;
      if (v === 'approve' && expired(s)) return;
      S.dec[s.id] = v; K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-kn-gate]', () => { if (!ready() || S.dec.gate) return; S.dec.gate = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 05 AUTOMATED REPORT GENERATION WITH HUMAN APPROVAL */
  const report = K.demo((el, ctx) => {
    const k = C(), RP = k.report, SECS = RP.sections, TPL = ks(RP.template);
    const S = { dec: {}, slots: 'on', sel: null, pick: '', why: '' };
    const hyp = id => RP.hypotheses.find(h => h.id === id);
    const clsOf = d => (d.h === 'U' ? 'undetermined' : hyp(d.h).cls);
    const canRecord = () => !!S.pick && S.why.trim().length >= 15;
    const stOf = sec => S.dec['sec:' + sec.id];
    const approvedN = () => SECS.filter(sec => stOf(sec) === 'approved').length;
    const allOk = () => approvedN() === SECS.length;
    /* the determination lines come only from the investigator's recorded decision */
    const linesOf = sec => {
      if (!sec.fromDecision) return sec.lines;
      const d = S.dec.det; if (!d) return [];
      return [
        { src: ['D-07'], tpl: U('rpDetLine1'), vals: { h: d.h === 'U' ? U('rpNoHyp') : d.h + U('listSep') + L(hyp(d.h).text) } },
        { src: ['D-07'], tpl: U('rpDetLine2'), vals: { c: L(RP.classes[clsOf(d)]) } },
        { src: ['D-07'], tpl: U('rpDetLine3'), vals: { why: d.why } }
      ];
    };
    const lineHTML = l => {
      const t = E(L(l.tpl)).replace(/\{(\w+)\}/g, (m, key) => (key in l.vals ? `<bdi class="ag-slot${S.slots === 'on' ? ' on' : ''}" dir="${rtl() ? 'rtl' : 'auto'}">${E(L(l.vals[key]))}</bdi>` : m));
      const cited = l.src.map(id => /^KS-/.test(id) && ks(id)).find(s => s && s.illustrative);
      return `<li><p>${t}</p><span class="ag-prov">${l.src.map(id => `<button class="ag-chip${S.sel === id ? ' sel' : ''}" data-ag-rp-src="${id}" aria-pressed="${S.sel === id}">${id}</button>`).join('')}${ill(cited)}</span></li>`;
    };
    const ST = { approved: ['rpStApproved', 'human'], rework: ['rpStRework', 'warn'] };
    const secHTML = (sec, i) => {
      const st = stOf(sec), blank = sec.fromDecision && !S.dec.det;
      const tag = ST[st] || ['rpStPending', ''];
      const actions = S.dec.signed ? '' : st === 'rework'
        ? acts([{ key: 'ag-rp-sec', val: 'reopen', id: sec.id, label: U('rpReopen'), icon: 'reset' }])
        : acts([{ key: 'ag-rp-sec', val: 'approved', id: sec.id, label: U('rpApprove'), icon: 'check', on: st === 'approved', disabled: blank },
          { key: 'ag-rp-sec', val: 'rework', id: sec.id, label: U('rpRework'), icon: 'reset', disabled: blank }]) + (blank ? `<p class="ag-hint">${icon('badge')}<span>${E(U('rpDetWait'))}</span></p>` : '');
      return `<section class="ag-sec s-${st || 'pending'}${sec.fromDecision ? ' det' : ''}">
        <header><span class="ag-sec-n">${i + 1}</span><h6>${E(L(sec.title))}</h6>${pill(U(tag[0]), tag[1])}</header>
        ${blank ? `<p class="ag-blank">${icon('badge')}<span>${E(U('rpDetBlank'))}</span></p>` : `<ol class="ag-lines">${linesOf(sec).map(lineHTML).join('')}</ol>`}
        ${actions}
        ${st === 'approved' ? dec(U('rpApproved')) : st === 'rework' ? dec(U('rpReturned')) : ''}
      </section>`;
    };
    function recHTML() {
      const id = S.sel; if (!id) return `<p class="dm-muted">${E(U('rpPick'))}</p>`;
      let kk = 'recDoc', title = '', rows = [], tag = '';
      if (id === 'D-07' && S.dec.det) { kk = 'recSession'; title = U('rpDet'); rows = [[U('recBy'), U('actInvestigator')], [U('recWhy'), S.dec.det.why]]; }
      else if (/^DOC-/.test(id)) { const d = doc(id); title = L(d.title); rows = [[U('recBy'), pname(d.by)], [U('recWhen'), d.date]]; }
      else if (/^(EX|DX)-/.test(id)) { const x2 = exh(id); kk = 'recEx'; title = L(x2.name); rows = [[U('cuSealHash'), x2.seal || x2.hash], [U('recBy'), pname(x2.by)], [U('recWhen'), q(x2.at)]]; }
      else if (/^D-/.test(id)) { const d = k.decisions.find(z => z.id === id); kk = 'recDec'; title = L(d.text); rows = [[U('recWhy'), L(d.why)], [U('recBy'), pname(d.by)], [U('recWhen'), q(d.at)]]; }
      else if (/^KS-/.test(id)) { const s = k.knowledge.sources.find(z => z.id === id); kk = 'recKs'; title = ksName(s) + ' · ' + L(ksTitle(s)); tag = ill(s); rows = [[U('knVersion'), s.ref ? U('knEditionTbc') : s.version], [U('knOwner'), L(s.owner)], [U('knReview'), s.review], [U('knStatus'), L(k.knowledge.statuses[s.status])]]; }
      return `<p class="ag-rec-k">${pill(U(kk))}<b class="mono">${id}</b></p><p class="ag-rec-t">${E(title)}</p>${tag ? `<p>${tag}</p>` : ''}<dl class="ag-dl">${rows.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join('')}</dl>`;
    }
    const detHTML = () => {
      const off = S.dec.signed ? ' disabled' : '';
      return `<div class="ag-det">
        ${field(U('rpDetSel'), `<select data-ag-rp-pick${off}><option value="">${E(U('rpChoose'))}</option>${RP.hypotheses.map(h => `<option value="${h.id}"${S.pick === h.id ? ' selected' : ''}>${h.id} · ${E(L(h.text))}</option>`).join('')}<option value="U"${S.pick === 'U' ? ' selected' : ''}>${E(U('rpUndet'))}</option></select>`)}
        ${field(U('rpRationale'), `<textarea rows="3" data-ag-rp-why placeholder="${E(U('rpRationaleHint'))}"${off}>${E(S.why)}</textarea>`)}
        <button class="btn btn-primary btn-sm" data-ag-rp-rec ${canRecord() && !S.dec.signed ? '' : 'disabled'}>${icon('badge')} ${E(U('rpRecordDet'))}</button>${hint(U('rpRecordNeed'), canRecord())}
        ${S.dec.det ? dec(U('rpDetRecorded')) : ''}
        ${note(U('rpNoSuggest'), 'info')}
      </div>`;
    };
    function render() {
      const n = approvedN();
      el.innerHTML = `<div class="dm ag ag-rp">
        <div class="dm-main">
          ${head('doc', fill(U('rpTitle'), { tpl: q(ksName(TPL)) }), ['synthetic', 'illustrative', 'indication', 'template'])}
          ${illFor(TPL)}
          ${note(U('rpTemplateNote'), 'doc')}
          <div class="dm-tools">
            <div class="ag-th"><span>${E(U('rpSlots'))}</span>${seg('ag-rp-slots', [{ id: 'on', label: U('rpSlotsOn') }, { id: 'off', label: U('rpSlotsOff') }], S.slots, U('rpSlots'))}</div>
            ${K.meter(fill(U('rpProgress'), { n, t: SECS.length }), Math.round(n / SECS.length * 100))}
          </div>
          <div class="ag-paper${S.dec.signed ? ' signed' : ''}">
            ${S.dec.signed ? '' : `<div class="ag-wm" aria-hidden="true">${`<span>${E(U('rpWatermark'))}</span>`.repeat(3)}</div>`}
            <p class="ag-paper-h"><b class="mono">${E(k.ref)}</b><span>${E(L(k.title))}</span><small class="mono">${E(ksName(TPL))}</small>${ill(TPL)}</p>
            ${SECS.map(secHTML).join('')}
          </div>
        </div>
        <aside class="dm-side">
          ${box(U('rpDet'), ['decision'], detHTML(), 'mx-dec')}
          ${box(U('rpSource'), ['synthetic'], `<div class="ag-rec" aria-live="polite">${recHTML()}</div>`)}
          ${gate({ key: 'ag-rp-sign', label: U('rpSign'), ready: allOk(), wait: U('rpSignWait'), done: !!S.dec.signed, doneText: U('rpSignDone') })}
        </aside>
      </div>`;
    }
    ctx.on('click', '[data-ag-rp-src]', (e, t) => { const id = t.dataset.agRpSrc; S.sel = S.sel === id ? null : id; K.keepFocus(el, render); });
    ctx.on('click', '[data-ag-rp-slots]', (e, t) => { S.slots = t.dataset.agRpSlots; K.keepFocus(el, render); });
    ctx.on('change', '[data-ag-rp-pick]', (e, t) => { S.pick = t.value; K.keepFocus(el, render); });
    ctx.on('input', '[data-ag-rp-why]', (e, t) => {
      S.why = t.value;
      const b = el.querySelector('[data-ag-rp-rec]'); if (b) { b.disabled = !canRecord() || !!S.dec.signed; const h = b.nextElementSibling; if (h) h.hidden = canRecord(); }
    });
    ctx.on('click', '[data-ag-rp-rec]', () => {
      if (!canRecord() || S.dec.signed) return;
      S.dec.det = { h: S.pick, why: S.why.trim() };
      delete S.dec['sec:determination'];
      S.sel = 'D-07'; K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-rp-sec]', (e, t) => {
      const sec = SECS.find(x2 => x2.id === t.dataset.id), v = t.dataset.agRpSec; if (!sec || S.dec.signed) return;
      if (sec.fromDecision && !S.dec.det) return;
      const key = 'sec:' + sec.id;
      if (v === 'reopen' || (v === 'approved' && S.dec[key] === 'approved')) delete S.dec[key];
      else S.dec[key] = v;
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-rp-sign]', () => { if (!allOk() || S.dec.signed) return; S.dec.signed = true; K.keepFocus(el, render); });
    render();
  });

  /* ================================================================== 06 GENERATIVE AI FOR INTERVIEW AND STATEMENT SUMMARIES */
  const statements = K.demo((el, ctx) => {
    const k = C(), IV = k.interview, SUM = IV.summary, LINES = IV.lines;
    const S = { dec: {}, sel: SUM[0].id };
    const sent = id => SUM.find(s => s.id === id);
    const line = n => LINES.find(l => l.n === n);
    const ln = n => 'L' + pad(n);
    const flagged = s => s.support !== 'supported';
    const decided = () => SUM.filter(s => S.dec[s.id]).length;
    const all = () => decided() === SUM.length;
    const count = v => SUM.filter(s => S.dec[s.id] === v).length;
    /* the wording in force: the investigator's scripted edit, or the AI-prepared text as written */
    const words = s => (S.dec[s.id] === 'edit' ? s.alt : s.text);
    const kept = () => SUM.filter(s => S.dec[s.id] === 'accept' || S.dec[s.id] === 'edit');
    const nextOpen = id => { const i = SUM.findIndex(s => s.id === id); return [...SUM.slice(i + 1), ...SUM.slice(0, i)].find(s => !S.dec[s.id]); };
    const who = () => pname(IV.reviewer);
    const FLAG = { overstated: ['smFlagOver', 'warn'], unsupported: ['smFlagUnsup', 'stop'] };
    const DEC = { accept: ['smAccepted', 'human'], edit: ['smEdited', 'human'], reject: ['smRejected', ''] };
    const statusPill = s => { const d = DEC[S.dec[s.id]]; return d ? pill(U(d[0]), d[1]) : pill(U('smPend')); };
    const flagPill = s => (flagged(s) ? pill(U(FLAG[s.support][0]), FLAG[s.support][1]) : '');
    const idCls = s => (s.support === 'unsupported' ? ' hot' : s.support === 'overstated' ? ' warn' : '');
    const chips = s => `<span class="ag-sm-cites" aria-label="${E(U('smCited'))}">${s.cites.map(c => `<span class="ag-doc">${ln(c)}</span>`).join('')}</span>`;
    const lineHTML = l => `<li class="${l.by === IV.person ? 'w' : 'q'}${sent(S.sel).cites.includes(l.n) ? ' on' : ''}"><span class="ag-sm-ln">${ln(l.n)}</span><b class="mono">${E(l.by)}</b><span>${E(L(l.text))}</span></li>`;
    const decText = s => {
      const d = S.dec[s.id];
      return d === 'accept' ? U(flagged(s) ? 'smDecAcceptedFlag' : 'smDecAccepted') : d === 'edit' ? U('smDecEdited') : d === 'reject' ? U('smDecRejected') : '';
    };

    /* the selected sentence: its cited lines, the scripted support check (an indication) and the investigator's choice */
    function detailHTML(s) {
      const d = S.dec[s.id], fl = flagged(s), nx = nextOpen(s.id);
      return `<div class="ag-sm-detail">
        <p class="ag-sm-sub">${E(U('smCited'))}</p>
        <ol class="ag-sm-q">${s.cites.map(c => { const l = line(c); return `<li><span class="ag-sm-ln">${ln(c)}</span><b class="mono">${E(l.by)}</b><span>${E(L(l.text))}</span></li>`; }).join('')}</ol>
        <div class="ag-sm-chk${fl ? ' fl ' + s.support : ''}">
          <p class="ag-sm-chk-h">${icon(fl ? 'alert' : 'check')}<b>${E(U('smCheck'))}</b><span>${E(fl ? U(FLAG[s.support][0]) : U('smFlagNone'))}</span>${kind('indication')}</p>
          <p>${E(fl ? L(s.flag) : U('smCheckOk'))}</p>
          ${fl ? `<p class="ag-sm-nf">${E(U('smNotFinding'))}</p>` : ''}
        </div>
        ${d === 'edit' ? `<p class="ag-sm-was"><small>${E(U('smAiDraft'))}</small><s>${E(L(s.text))}</s></p>` : d ? '' : `<p class="ag-sm-alt"><small>${E(U('smAltLabel'))}</small><span>${E(L(s.alt))}</span></p>`}
        ${acts([
          { key: 'ag-sm', val: 'accept', id: s.id, label: U('smAccept'), icon: 'check', on: d === 'accept' },
          { key: 'ag-sm', val: 'edit', id: s.id, label: U('smEdit'), icon: 'doc', on: d === 'edit' },
          { key: 'ag-sm', val: 'reject', id: s.id, label: U('smReject'), icon: 'close', on: d === 'reject' }], true)}
        ${d ? dec(decText(s)) : ''}
        ${d && nx ? `<button class="btn btn-ghost btn-sm ag-sm-next" data-ag-sm-sel="${nx.id}">${icon('next')} ${E(U('smNext'))} <span class="kt-id">${nx.id}</span></button>` : ''}
      </div>`;
    }
    const sentHTML = s => {
      const d = S.dec[s.id], open = S.sel === s.id;
      return `<li class="ag-sm-s${open ? ' sel' : ''}${d ? ' d-' + d : ''}${flagged(s) ? ' fl' : ''}">
        <button class="ag-sm-pick" data-ag-sm-sel="${s.id}" aria-expanded="${open}"><span class="kt-id${idCls(s)}">${s.id}</span><span class="ag-sm-txt">${E(L(words(s)))}</span></button>
        <div class="ag-sm-tags">${chips(s)}<span class="ag-pills">${flagPill(s)}${statusPill(s)}</span></div>
        ${open ? detailHTML(s) : ''}
      </li>`;
    };

    /* after signing: the record, labelled as AI-assisted, with the original AI-prepared text beside every sentence */
    function recordHTML() {
      const ks = kept();
      return `<p class="ag-sm-lbl">${icon('badge')}<span>${E(U('smRecLabel'))}</span></p>
        <p class="ag-sm-sub">${E(U('smRecSummary'))}</p>
        <p class="ag-sm-final">${ks.length ? ks.map(s => E(L(words(s)))).join(' ') : E(U('smRecEmpty'))}</p>
        <p class="ag-sm-counts">${E(fill(U('smRecCounts'), { a: count('accept'), e: count('edit'), r: count('reject') }))}</p>
        <ol class="ag-sm-rl">${SUM.map(s => {
          const d = S.dec[s.id], open = d === 'accept' && flagged(s);
          return `<li class="d-${d}${S.sel === s.id ? ' sel' : ''}">
            <button class="ag-sm-pick" data-ag-sm-sel="${s.id}" aria-pressed="${S.sel === s.id}"><span class="kt-id${idCls(s)}">${s.id}</span>${statusPill(s)}${chips(s)}</button>
            <p class="ag-sm-rw">${d === 'reject' ? `<i>${E(U('smRecRemoved'))}</i>` : E(L(words(s)))}</p>
            <p class="ag-sm-ro"><small>${E(U('smAiDraft'))}</small><span>${E(L(s.text))}</span></p>
            ${open ? `<p class="ag-sm-open">${icon('alert')}<span>${E(fill(U('smRecOpen'), { f: U(FLAG[s.support][0]) }))}</span></p>` : ''}
          </li>`;
        }).join('')}</ol>
        <p class="ag-sm-kept">${icon('lock')}<span>${E(fill(U('smRecKept'), { n: SUM.length, doc: q(IV.doc), m: LINES.length }))}</span></p>
        <p class="ag-sm-sig">${icon('badge')}<span>${E(fill(U('smRecSigned'), { who: who() }))}</span></p>`;
    }
    /* the Arabic machine translation of the signed summary: the record's language beside it, for a translator */
    function translationHTML() {
      if (!S.dec.signed) return `<p class="dm-muted">${E(U('smTrWait'))}</p>`;
      const ks = kept();
      return `<p class="ag-sm-trs">${pill(U('smTrStatus'), 'warn')}</p>
        ${ks.length ? `<div class="ag-sm-tr"><p class="ag-sm-tr-h"><small>${E(U('smTrSrc'))}</small><small>${E(U('smTrAr'))}</small></p>
          <ol>${ks.map(s => { const w = words(s); return `<li><span class="kt-id">${s.id}</span><p lang="en" dir="ltr">${E(w.en)}</p><p lang="ar" dir="rtl">${E(w.ar)}</p></li>`; }).join('')}</ol></div>` : `<p class="dm-muted">${E(U('smTrNone'))}</p>`}
        <p class="ag-sm-sub">${E(U('smTrChecks'))}</p>
        <ul class="ag-sm-checks">${IV.translation.checks.map(c => `<li>${icon('check')}<span>${E(L(c))}</span></li>`).join('')}</ul>
        ${note(U('smTrNote'), 'info')}`;
    }
    const transcriptHTML = () => `<dl class="ag-dl ag-sm-dl">
        <div><dt>${E(U('smWho'))}</dt><dd>${E(pname(IV.person))}</dd></div>
        <div><dt>${E(U('smBy'))}</dt><dd>${E(pname(IV.interviewer))}</dd></div>
        <div><dt>${E(U('smWhen'))}</dt><dd><span class="mono" dir="ltr">${IV.date}</span> · ${E(fill(U('smTime'), { a: IV.start, b: IV.end }))}</dd></div>
        <div><dt>${E(U('smWhere'))}</dt><dd>${E(L(IV.place))}</dd></div>
      </dl>
      <ol class="ag-sm-tx" aria-label="${E(fill(U('smTranscript'), { doc: IV.doc }))}">${LINES.map(lineHTML).join('')}</ol>
      ${note(U('smTxNote'), 'lock')}`;
    /* bring the highlighted lines into view inside the transcript box (not the page) */
    function scrollTx() {
      const tx = el.querySelector && el.querySelector('.ag-sm-tx'), hit = tx && tx.querySelector('li.on');
      if (hit) tx.scrollTop = Math.max(0, hit.offsetTop - 6);
    }

    function render() {
      const dn = decided(), signed = !!S.dec.signed;
      el.innerHTML = `<div class="dm ag ag-sm">
        <div class="dm-main">
          ${head('user', fill(U('smTitle'), { doc: q(IV.doc) }), ['synthetic', 'illustrative', 'indication'])}
          <p class="ag-sm-of">${icon('doc')}<span><b class="mono">${E(IV.doc)}</b>${E(L(doc(IV.doc).title))}</span></p>
          ${note(U('smNoLive'), 'info')}
          <div class="ag-sm-top">
            <div class="kt-stats">
              <div class="kt-stat"><small>${E(U('smSentences'))}</small><b>${SUM.length}</b></div>
              <div class="kt-stat ag-st-warn"><small>${E(U('smFlagged'))}</small><b>${SUM.filter(flagged).length}</b></div>
              <div class="kt-stat up"><small>${E(U('smReviewed'))}</small><b>${dn}</b></div>
            </div>
            ${K.meter(fill(U('smProgress'), { n: dn, t: SUM.length }), Math.round(dn / SUM.length * 100))}
          </div>
          ${signed ? box(U('smRecTitle'), ['decision'], recordHTML(), 'ag-sm-recbox') : `<p class="ag-hint">${icon('info')}<span>${E(U('smHow'))}</span></p>
          <section class="ag-sm-draft"><h6 class="ag-sm-h">${icon('aispark')}<span>${E(U('smDraft'))}</span>${kind('illustrative')}</h6><ol class="ag-sm-list">${SUM.map(sentHTML).join('')}</ol></section>`}
          ${box(U('smTrTitle'), ['indication'], translationHTML(), 'ag-sm-trbox')}
        </div>
        <aside class="dm-side">
          ${box(fill(U('smTranscript'), { doc: q(IV.doc) }), ['synthetic'], transcriptHTML(), 'ag-sm-txbox')}
          ${gate({ key: 'ag-sm-sign', label: fill(U('smSign'), { who: who() }), ready: all(), wait: fill(U('smSignWait'), { n: dn, t: SUM.length }), done: signed, doneText: fill(U('smSignDone'), { who: who() }) })}
          ${note(U('smOnlyHuman'), 'badge')}
        </aside>
      </div>`;
      scrollTx();
    }
    ctx.on('click', '[data-ag-sm-sel]', (e, t) => { const s = sent(t.dataset.agSmSel); if (!s) return; S.sel = s.id; K.keepFocus(el, render); });
    ctx.on('click', '[data-ag-sm]', (e, t) => {
      const s = sent(t.dataset.id), v = t.dataset.agSm; if (!s || S.dec.signed || !DEC[v]) return;
      S.sel = s.id;
      if (S.dec[s.id] === v) delete S.dec[s.id]; else S.dec[s.id] = v;
      K.keepFocus(el, render);
    });
    ctx.on('click', '[data-ag-sm-sign]', () => { if (!all() || S.dec.signed) return; S.dec.signed = true; K.keepFocus(el, render); });
    render();
  });

  window.FAIN_DEMOS = window.FAIN_DEMOS || {};
  window.FAIN_DEMOS['ai-agentic'] = { planner, review, custody, knowledge, report, statements };
})();
