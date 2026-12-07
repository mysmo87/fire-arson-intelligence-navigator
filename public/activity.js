'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: ACTIVITY AUDIT (browser side)

   Counts how the portal is used, for the team's activity audit (audit.html, server/activity.js):
   visits and their length, the pages and sections opened, the use cases, showcases, technologies,
   stages, themes and Pulse items people open, and how questions to the knowledge base end.

   - Anonymous: no cookie, no stored identifier, no name, no address and never the text of a
     question. Each event is a type and a few ids from the portal's own content; the server drops
     anything else.
   - Only when the page is served by the portal's own server with the audit switched on
     (/api/config "activity"). The static preview (GitHub Pages) sends nothing.
   - Events wait a few seconds and go together (POST api/events), so counting never slows the page.
   - A visit starts when the page opens (in kiosk mode: with the first touch after the screen was
     cleared) and ends when the page is closed, cleared after inactivity or reset.
   ===================================================================== */
(function () {
  const WAIT = 4000, BATCH = 20, MAX_QUEUE = 200, MAX_VISIT = 14400, AWAY = 30 * 60000;
  let on = false, kiosk = false, queue = [], timer = 0;
  let visit = null, waiting = false, hiddenAt = 0;
  let last = {};
  const used = new Set(), seen = new Set();

  const lang = () => (window.I18N && I18N.lang === 'ar' ? 'ar' : 'en');
  const viewNow = () => (((document.body || {}).dataset) || {}).view || 'home';
  const device = () => { const w = window.innerWidth || 1920; return w <= 640 ? 'phone' : w <= 1100 ? 'tablet' : 'desktop'; };

  function flush(final) {
    clearTimeout(timer); timer = 0;
    if (!queue.length) return;
    const events = queue.splice(0, BATCH);
    try {
      fetch('api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ events }), keepalive: true, credentials: 'same-origin', cache: 'no-store' }).catch(() => {});
    } catch (e) { /* counting never interrupts the visitor */ }
    if (queue.length) { if (final) flush(true); else timer = setTimeout(flush, 500); }
  }
  /* the first time in a visit (a yes or no, never an identifier), so the journeys count visits rather than clicks */
  const ONCE = ['use_case_viewed', 'showcase_used', 'ask_opened', 'question_asked', 'citation_opened'];
  function firstKey(type, f) {
    if (type === 'page_viewed') return 'page:' + f.page;
    if (type === 'question_result') return f.result === 'answered' ? 'answered' : null;
    return ONCE.includes(type) ? type : null;
  }
  function push(type, fields) {
    const key = firstKey(type, fields || {});
    if (key && !seen.has(key)) { seen.add(key); fields = { ...fields, first: true }; }
    const ev = { type };
    for (const [k, v] of Object.entries(fields || {})) if (v !== undefined && v !== null && v !== '') ev[k] = v;
    queue.push(ev);
    if (queue.length > MAX_QUEUE) queue.splice(0, queue.length - MAX_QUEUE);
    if (queue.length >= BATCH) flush(); else if (!timer) timer = setTimeout(flush, WAIT);
  }

  function begin(entry) {
    visit = { start: Date.now(), views: 0 }; waiting = false; used.clear(); seen.clear(); last = { page: last.page };
    push('visit_started', { lang: lang(), entry: entry || viewNow(), device: device(), kiosk });
  }
  function end(reason, at) {
    if (!visit) return;
    const seconds = Math.min(MAX_VISIT, Math.round(((at || Date.now()) - visit.start) / 1000));
    push('visit_ended', { reason, seconds, views: visit.views, lang: lang() });
    visit = null;
    flush(true);
  }
  /* a new visit on the page already on screen (after a kiosk reset, or a return after a long absence) */
  function resume() {
    const v = viewNow();
    begin(v); last.page = v; visit.views = 1;
    push('page_viewed', { page: v });
  }
  /* any counted action belongs to a visit */
  function event(type, fields) {
    if (!on) return;
    if (!visit) resume();
    push(type, fields);
  }

  /* ---------- pages and sections */
  function page(view) {
    if (!on) return;
    if (last.page === view && visit) return;
    last = { page: view };
    if (!visit) return; // a cleared kiosk screen going back to the start is not a page view
    visit.views += 1;
    push('page_viewed', { page: view });
  }
  /* what is on screen, announced by the context layer (context.js) whenever it changes */
  function onContext(d) {
    if (!on || !visit || !d) return;
    if (d.view === 'domains' && d.domain) {
      if (last.domain !== d.domain) { last.domain = d.domain; last.tab = null; last.uc = null; last.scn = null; event('domain_viewed', { domain: d.domain }); }
      if (d.tab && last.tab !== d.tab) { last.tab = d.tab; event('domain_section', { domain: d.domain, tab: d.tab }); }
      if (d.useCase && last.uc !== d.useCase) { last.uc = d.useCase; event('use_case_viewed', { domain: d.domain, useCase: d.useCase }); }
      if (!d.useCase) last.uc = null;
      const sub = window.FAIN_DOMAIN && window.FAIN_DOMAIN.current().sub;
      const scn = d.tab === 'capabilities' && sub === 'scenario';
      if (scn && last.scn !== d.domain) { last.scn = d.domain; event('scenario_viewed', { domain: d.domain }); }
      if (!scn) last.scn = null;
    } else if (d.view === 'domains') { last.domain = null; }
    /* the technology and the stage a page opens on by default are not counted: only those a person
       chose, or reached through a link (a technology linked from a use case, a stage from a domain) */
    if (d.view === 'technologies' && d.technology && last.tech !== d.technology) {
      const TV = window.FAIN_TECHVIEW;
      if (!TV || TV.current().picked) { last.tech = d.technology; event('technology_viewed', { technology: d.technology }); }
    }
    if (d.view === 'lifecycle' && d.stage && last.stage !== d.stage) {
      const opening = last.stage === undefined, LF = window.FAIN_LIFE;
      last.stage = d.stage;
      if (!opening || (LF && LF.current().from)) event('stage_viewed', { stage: d.stage });
    }
  }

  /* ---------- clicks */
  function where(el) {
    if (el.closest('#newsbar')) return 'ticker';
    if (el.closest('#homeLatest, #view-home')) return 'home';
    if (el.closest('#view-pulse')) return 'pulse';
    if (el.closest('#view-domains, #view-lifecycle')) return 'domain';
    if (el.closest('#view-technologies')) return 'technology';
    if (el.closest('#view-outlook')) return 'outlook';
    return viewNow() === 'outlook' ? 'outlook' : 'other';
  }
  const canon = u => String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  function onClick(e) {
    if (!on) return;
    const t = e.target;
    if (!(t instanceof Element) || t.closest('#ask')) return; // the Ask panel counts its own
    const a = t.closest('a[href]');
    if (a && /^https?:/i.test(a.getAttribute('href') || '') && a.origin !== location.origin) {
      const PV = window.FAIN_PULSEVIEW, url = canon(a.href);
      const item = PV && PV.all ? PV.all().find(x => canon(x.url) === url) : null;
      if (item) event('pulse_item_opened', { where: where(a), kind: item.auto ? 'auto' : 'curated', category: item.category, item: item.auto ? undefined : item.id });
      else event('link_opened', { where: where(a) });
      return;
    }
    const b = t.closest('[data-action],[data-dx-browse],[data-ol-lens],[data-ol-theme],[data-pu-cat],[data-pu-tech]');
    if (!b) return;
    const d = b.dataset;
    if (d.action === 'open-section') event('home_card', { page: d.view });
    else if (d.action === 'fullscreen') event('presentation_mode');
    else if (d.action === 'lang') event('lang_switched', { lang: lang() === 'ar' ? 'en' : 'ar' });
    else if (d.dxBrowse) event('browse_mode', { mode: d.dxBrowse });
    else if (d.olLens && d.olLens !== 'all') event('outlook_lens', { lens: d.olLens });
    else if (d.olTheme) event('outlook_theme', { theme: d.olTheme });
    else if (d.puCat && d.puCat !== 'all') event('pulse_filter', { category: d.puCat });
    else if (d.puTech && d.puTech !== 'all') event('pulse_filter', { technology: d.puTech });
  }
  function onChange(e) {
    if (!on) return;
    const t = e.target;
    if (t instanceof Element && t.matches('[data-pu-filter="domain"]') && t.value !== 'all') event('pulse_filter', { domain: t.value });
  }
  /* the first touch inside a use case's interactive showcase, once per use case and visit */
  function onShowcase(e) {
    if (!on || !(e.target instanceof Element) || !e.target.closest('#dxDemo')) return;
    const c = window.FAIN_CONTEXT ? window.FAIN_CONTEXT.current() : null;
    if (!c || !c.domain || !c.useCase) return;
    const k = c.domain + '/' + c.useCase;
    if (used.has(k)) return;
    used.add(k); event('showcase_used', { domain: c.domain, useCase: c.useCase });
  }

  /* ---------- the start and end of a visit */
  function start(config, entry) {
    on = !!(config && config.served && config.activity);
    if (!on) return;
    kiosk = !!config.kioskMode;
    begin(entry);
    window.addEventListener('fain:context', e => onContext(e.detail));
    document.addEventListener('click', onClick, true);
    document.addEventListener('change', onChange, true);
    /* in kiosk mode a cleared screen waits for its next visitor's first touch */
    ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (on && !visit && waiting) resume(); }, true));
    document.addEventListener('pointerdown', onShowcase, true);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); flush(true); }
      else if (hiddenAt && visit && Date.now() - hiddenAt > AWAY) { end('left', hiddenAt); resume(); }
    });
    window.addEventListener('pagehide', () => end('left'));
  }
  /* a kiosk reset (button or inactivity): the visit ends and the screen waits for the next visitor */
  function reset(reason) {
    if (!on) return;
    end(reason === 'idle' ? 'idle' : 'reset');
    waiting = true;
  }

  window.FAIN_ACTIVITY = { start, event, page, reset, flush, active: () => on, _test: { queue: () => queue, visit: () => visit } };
})();
