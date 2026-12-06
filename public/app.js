'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: APP SHELL
   Adapted from the shared navigator framework's app.js: utilities, icon set, view navigation
   and the card-to-page transition, overlays (modal, confirm, idle), toast, inactivity reset
   (kiosk mode only), the English/Arabic switch and the clock. Added: the training notice,
   partner placeholders and presentation mode (full screen).
   Content comes from data/experience.js; the three sections render from domain.js,
   lifecycle.js and oversight.js.
   ===================================================================== */
const I18N = window.I18N, tr = I18N.tr, _t = s => s;
const DATA = window.FAIN_EXPERIENCE;
const LOCALE = () => (I18N.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB');
const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
/* Runtime settings: defaults work when the page is opened from disk; GET /api/config replaces them when served. */
const CONFIG = {
  served: /^https?:$/.test(location.protocol),
  timezone: 'Asia/Dubai', defaultLang: 'en', kioskMode: false, idleWarnSeconds: 75, idleResetSeconds: 90
};

/* =====================================================================
   UTILITIES
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* line icons (24 × 24, stroke); flow.js adds the investigation set */
const ICONS = {
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  agent: '<rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 3v4M9.5 12h.01M14.5 12h.01M9.5 15h5"/><path d="M2 11.5v3M22 11.5v3"/>',
  data: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  lab: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.8 5"/>',
  building: '<path d="M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13M13 10h3M13 13h3M13 16h3M7 12h1M7 15h1"/>',
  openbook: '<path d="M12 6.5C10 4.8 7 4.3 3.5 4.8v13c3.5-.5 6.5 0 8.5 1.7 2-1.7 5-2.2 8.5-1.7v-13c-3.5-.5-6.5 0-8.5 1.7zM12 6.5v13"/>'
};
/* the AI mark: two filled four-point stars in the AI-indication colour, so AI is recognisable at a glance */
const AI_SPARK = '<svg class="ic ic-aispark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B49CFF" d="M10 2.5c.6 4.6 2.6 6.6 7.2 7.2-4.6.6-6.6 2.6-7.2 7.2-.6-4.6-2.6-6.6-7.2-7.2 4.6-.6 6.6-2.6 7.2-7.2z"/><path fill="#DCD2FF" d="M18 13.5c.3 2.4 1.3 3.4 3.7 3.7-2.4.3-3.4 1.3-3.7 3.7-.3-2.4-1.3-3.4-3.7-3.7 2.4-.3 3.4-1.3 3.7-3.7z"/></svg>';
const ic = (name, cls = '') => {
  if (name === 'aispark') return AI_SPARK;
  const body = ICONS[name] || (window.FAIN_FLOW && window.FAIN_FLOW.IC[name]) || ICONS.spark;
  return `<svg class="ic ic-${name} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
};
function hydrateIcons(root) { $$('[data-icon]', root).forEach(n => { if (!n.querySelector('svg')) n.insertAdjacentHTML('afterbegin', ic(n.dataset.icon)); }); }
const iconOrSpark = name => ic(name);

/* =====================================================================
   STATE
   ===================================================================== */
const freshState = () => ({ view: 'home' });
let state = freshState();

/* =====================================================================
   NAVIGATION
   ===================================================================== */
const NAV = [
  { id: 'home', label: _t('Home'), icon: 'home' },
  { id: 'domains', label: _t('Domains'), icon: 'grid' },
  { id: 'lifecycle', label: _t('Lifecycle'), icon: 'route' },
  { id: 'oversight', label: _t('Responsible AI'), icon: 'badge' }
];
const VIEWS = NAV.map(n => n.id);
function renderNav() {
  $('#topNav').innerHTML = NAV.map(n => `<button class="tn-item" data-action="nav" data-view="${n.id}" data-label="${esc(tr(n.label))}">${esc(tr(n.label))}</button>`).join('');
  $('#railItems').innerHTML = NAV.map(n => `<button class="rail-btn" data-action="nav" data-view="${n.id}" aria-label="${esc(tr(n.label))}" title="${esc(tr(n.label))}">${ic(n.icon)}<span class="rail-label">${esc(tr(n.label))}</span></button>`).join('')
    + `<button class="rail-btn rail-fs" data-action="fullscreen" aria-label="${esc(tr('Presentation mode'))}" title="${esc(tr('Presentation mode'))}">${ic(isFullscreen() ? 'shrinkScreen' : 'expandScreen')}<span class="rail-label">${esc(tr('Present'))}</span></button>`;
  markNav();
}
function markNav() {
  $$('.tn-item, .rail-btn[data-view]').forEach(b => { const on = b.dataset.view === state.view; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
const RENDER = { home: renderHome, domains: () => window.FAIN_DOMAIN.render($('#domainsRoot')), lifecycle: () => window.FAIN_LIFE.render($('#lifecycleRoot')), oversight: () => window.FAIN_GOVERN.render($('#oversightRoot')) };
function navigate(view) {
  if (!VIEWS.includes(view)) view = 'home';
  state.view = view; document.body.dataset.view = view;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  markNav();
  RENDER[view]();
  if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish(); // context layer (context.js): what is on screen
  const sc = $('#view-' + view + ' .view-scroll'); if (sc) sc.scrollTop = 0;
  window.scrollTo(0, 0);
}
const pageHead = (kicker, title, text) => `<header class="xp-head"><p class="xp-kicker">${esc(kicker)}<b aria-hidden="true"></b></p><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}</header>`;

/* =====================================================================
   IDENTITY: name, tagline, programme, partner placeholders, training notice
   ===================================================================== */
function renderIdentity() {
  const id = DATA.identity;
  $$('.js-brand-name').forEach(el => { el.innerHTML = `<b>${esc(L(id.mark))}</b><span>${esc(L(id.markSub))}</span>`; el.title = L(id.name); });
  $$('.js-prog-badge').forEach(el => { el.textContent = DATA.programme.badge; el.title = L(DATA.programme.title); });
  $$('.js-tagline').forEach(el => { el.textContent = L(id.tagline); });
  $$('.js-headline').forEach(el => { el.textContent = L(id.headline); });
  $$('.js-prog-title').forEach(el => { el.textContent = L(DATA.programme.title); });
  $$('.js-origin-tag').forEach(el => { el.innerHTML = `<b>${esc(tr('Area of origin'))}</b>${esc(tr('Hypothesis · investigator review'))}`; });
  $$('.js-hud-grid').forEach(el => { el.textContent = tr('Synthetic incident grid'); });
  $('#homePartners').innerHTML = DATA.partners.map(p => p.logo
    ? `<span class="hm-partner has-logo"><img src="${esc(p.logo)}" alt="${esc(L(p.name))}"></span>`
    : `<span class="hm-partner" title="${esc(L(p.name))}"><b${typeof p.mark === 'string' ? ' lang="en" dir="ltr"' : ''}>${esc(L(p.mark))}</b><small>${esc(tr('Logo placeholder'))}</small></span>`).join('');
  $('#notice').innerHTML = `<span class="nt-flag">${ic('shield')}<span>${esc(tr('Training'))}</span></span>
    <span class="nt-items">${DATA.notice.map(n => `<span>${esc(L(n))}</span>`).join('<i aria-hidden="true"></i>')}</span>
    <span class="nt-phase">${esc(L(DATA.meta.statusText))}</span>`;
}

/* =====================================================================
   HOME: exactly three primary sections
   ===================================================================== */
function renderHome() {
  $('#homeSections').innerHTML = DATA.sections.map((s, i) => `<button class="hm-card" data-action="open-section" data-view="${s.view}" style="--i:${i}">
      <span class="hm-card-ic">${ic(s.icon)}</span>
      <span class="hm-card-go">${ic('arrow')}</span>
      <span class="hm-card-n" aria-hidden="true">0${i + 1}</span>
      <span class="hm-card-title">${esc(tr(s.title))}</span>
      <span class="hm-card-text">${esc(tr(s.text))}</span>
    </button>`).join('');
}
/* a home card opens its section by growing into the page from the card's own shape */
let revealing = false;
function openSection(view, card) {
  if (revealing) return;
  if (REDUCED || !card) { navigate(view); return; }
  revealing = true;
  const r = card.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const v = document.createElement('div'); v.className = 'hm-reveal'; v.setAttribute('aria-hidden', 'true');
  v.style.clipPath = `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${getComputedStyle(card).borderTopLeftRadius})`;
  document.body.appendChild(v); v.getBoundingClientRect();
  v.style.clipPath = 'inset(0px 0px 0px 0px round 0px)';
  setTimeout(() => {
    navigate(view); v.classList.add('out');
    setTimeout(() => { v.remove(); revealing = false; }, 450);
  }, 600);
}
/* cross-links between sections (a domain from the lifecycle, the oversight page from a domain) */
function openDomain(id, tab) { if (window.FAIN_DOMAIN.goto({ id, tab })) navigate('domains'); }

/* =====================================================================
   OVERLAYS
   ===================================================================== */
let lastFocus = null;
function showOverlay(id) { const o = $('#' + id); if (!o.classList.contains('open')) { lastFocus = document.activeElement; o.classList.add('open'); } const f = o.querySelector('.modal-close, [data-autofocus], .btn-primary, .btn'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); }
function hideOverlay(id) { const o = $('#' + id); if (!o.classList.contains('open')) return; o.classList.remove('open'); if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); }
function openModal({ icon, title, body, tag = '' }) {
  $('#modalBox').innerHTML = `<button class="icon-btn modal-close" data-action="close-modal" aria-label="${esc(tr('Close'))}">${ic('close')}</button>
    <div class="modal-art"><div class="ma-content"><div class="ma-ic">${ic(icon)}</div><div>${tag}<h2 id="modalTitle">${esc(title)}</h2></div></div></div>
    <div class="modal-body">${body}</div>`;
  showOverlay('modal');
}

/* =====================================================================
   LANGUAGE: English / Arabic (right to left)
   ===================================================================== */
let START_LANG = 'en';
function applyStatic(root = document) {
  $$('[data-i18n]', root).forEach(el => { el.textContent = tr(el.dataset.i18n); });
  $$('[data-i18n-aria]', root).forEach(el => el.setAttribute('aria-label', tr(el.dataset.i18nAria)));
  $$('[data-i18n-title]', root).forEach(el => el.setAttribute('title', tr(el.dataset.i18nTitle)));
  $$('[data-i18n-placeholder]', root).forEach(el => el.setAttribute('placeholder', tr(el.dataset.i18nPlaceholder)));
  const other = I18N.lang === 'ar' ? 'en' : 'ar', hint = tr(other === 'ar' ? 'Switch to Arabic' : 'Switch to English');
  $$('[data-action="lang"]').forEach(b => { b.textContent = other === 'ar' ? 'العربية' : 'English'; b.lang = other; b.title = hint; b.setAttribute('aria-label', hint); });
}
function setLang(lang, opts = {}) {
  lang = lang === 'ar' ? 'ar' : 'en';
  const changed = lang !== I18N.lang;
  I18N.setLang(lang);
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = L(DATA.identity.name);
  applyStatic(); renderIdentity();
  if (changed && HOME_FX) HOME_FX.layout(); // the field mirrors with the reading direction
  if ((!changed && !opts.force) || opts.render === false) return;
  renderNav(); RENDER[state.view]();
  tickClock();
}

/* =====================================================================
   PRESENTATION MODE (full screen) for the classroom screen
   ===================================================================== */
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFullscreen() {
  const el = document.documentElement;
  try {
    if (isFullscreen()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (el.requestFullscreen || el.webkitRequestFullscreen) (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    else toast(tr('Full screen is not available in this browser.'));
  } catch (e) { toast(tr('Full screen is not available in this browser.')); }
}
function markFullscreen() {
  const on = isFullscreen(), label = tr(on ? 'Exit presentation mode' : 'Presentation mode');
  document.body.classList.toggle('is-fs', on);
  $$('[data-action="fullscreen"]').forEach(b => { const svg = b.querySelector('svg'); if (svg) svg.outerHTML = ic(on ? 'shrinkScreen' : 'expandScreen'); b.title = label; b.setAttribute('aria-label', label); });
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, markFullscreen));

/* =====================================================================
   RESET + INACTIVITY (kiosk mode only: in a classroom nothing resets on its own)
   ===================================================================== */
function resetExperience(silent) {
  ['modal', 'confirm', 'idle'].forEach(hideOverlay);
  state = freshState();
  window.FAIN_DOMAIN.reset(); window.FAIN_LIFE.reset(); window.FAIN_GOVERN.reset();
  if (I18N.lang !== START_LANG) setLang(START_LANG, { render: false });
  renderNav();
  navigate('home');
  if (!silent) toast(tr('Experience reset. Ready for the next session.'));
}
let lastActivity = Date.now();
['pointerdown', 'keydown', 'wheel', 'touchstart', 'input'].forEach(ev => document.addEventListener(ev, () => { lastActivity = Date.now(); if ($('#idle').classList.contains('open')) hideOverlay('idle'); }, { passive: true, capture: true }));
function idleTick() {
  if (!CONFIG.kioskMode) return;
  const idle = (Date.now() - lastActivity) / 1000, WARN = CONFIG.idleWarnSeconds, RESET = CONFIG.idleResetSeconds;
  const pristine = state.view === 'home' && !$('#modal').classList.contains('open') && I18N.lang === START_LANG;
  if (pristine) return;
  if (idle >= RESET) { resetExperience(true); lastActivity = Date.now(); toast(tr('Session cleared after inactivity.')); }
  else if (idle >= WARN) { $('#idleCount').textContent = Math.ceil(RESET - idle); if (!$('#idle').classList.contains('open')) showOverlay('idle'); }
}

/* =====================================================================
   ACTIONS (event delegation: every button maps to one entry here)
   ===================================================================== */
let toastTimer = 0;
function toast(msg) { const t = $('#toast'); t.innerHTML = ic('info') + '<span></span>'; t.querySelector('span').textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3600); }
function confirmDialog({ icon = 'alert', title, text, ok, onOk }) {
  $('#confirmBox').innerHTML = `<div class="dialog-ic">${ic(icon)}</div><h3 id="confirmTitle">${esc(title)}</h3><p>${esc(text)}</p><div class="modal-actions"><button class="btn btn-ghost" data-action="confirm-cancel">${esc(tr('Cancel'))}</button><button class="btn btn-primary" data-action="confirm-ok" data-autofocus>${esc(ok)}</button></div>`;
  confirmDialog.onOk = onOk; showOverlay('confirm');
}
const ACTIONS = {
  nav: d => {
    hideOverlay('modal');
    if (d.view === 'domains' && state.view === 'domains') window.FAIN_DOMAIN.reset();
    if (d.view === 'lifecycle') window.FAIN_LIFE.goto(window.FAIN_LIFE.current().stage); // opened directly: no way back to a domain
    navigate(d.view);
  },
  'open-section': (d, el) => { if (d.view === 'domains') window.FAIN_DOMAIN.reset(); openSection(d.view, el); },
  'open-domain': d => openDomain(d.domain, d.tab),
  'close-modal': () => hideOverlay('modal'),
  lang: () => setLang(I18N.lang === 'ar' ? 'en' : 'ar'),
  fullscreen: () => toggleFullscreen(),
  reset: () => confirmDialog({ icon: 'reset', title: tr('Reset the experience?'), text: tr('This returns to the start screen in the starting language.'), ok: tr('Reset'), onOk: () => resetExperience(false) }),
  'reset-now': () => resetExperience(false),
  'idle-continue': () => { lastActivity = Date.now(); hideOverlay('idle'); },
  'confirm-ok': () => { const fn = confirmDialog.onOk; confirmDialog.onOk = null; hideOverlay('confirm'); if (fn) fn(); },
  'confirm-cancel': () => { confirmDialog.onOk = null; hideOverlay('confirm'); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) { if (e.target.id === 'modal') hideOverlay('modal'); else if (e.target.id === 'confirm') ACTIONS['confirm-cancel'](); return; }
  if (el.disabled) return;
  const fn = ACTIONS[el.dataset.action]; if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#confirm').classList.contains('open')) ACTIONS['confirm-cancel']();
    else if ($('#modal').classList.contains('open')) hideOverlay('modal');
    return;
  }
  // presenter shortcut: F toggles presentation mode (not while typing)
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test(e.target.tagName)) toggleFullscreen();
});

/* =====================================================================
   INIT
   ===================================================================== */
/* clock: the header and the home stage each show the time and date in the display time zone */
function tickClock() {
  const d = new Date(), tz = CONFIG.timezone || undefined;
  const time = `${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz })}<small>${String(d.getSeconds()).padStart(2, '0')}</small>`;
  const date = d.toLocaleDateString(LOCALE(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz });
  $$('.js-clock-time').forEach(el => { el.innerHTML = time; });
  $$('.js-clock-date').forEach(el => { el.textContent = date; });
}
async function loadRuntimeConfig() {
  if (!CONFIG.served) return;
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch('api/config', { cache: 'no-store', signal: ctrl.signal });
    if (!res.ok) return;
    const c = await res.json();
    ['timezone', 'defaultLang', 'kioskMode', 'idleWarnSeconds', 'idleResetSeconds'].forEach(k => { if (c[k] !== undefined) CONFIG[k] = c[k]; });
    if (c.preview === true) CONFIG.served = false; // static preview (GitHub Pages): no server, so no API calls
  } catch (e) { /* offline or static hosting: keep defaults */ } finally { clearTimeout(timer); }
}
let HOME_FX = null;
async function init() {
  await loadRuntimeConfig();
  const asked = new URLSearchParams(location.search).get('lang');
  START_LANG = asked === 'ar' || asked === 'en' ? asked : CONFIG.defaultLang === 'ar' ? 'ar' : 'en';
  setLang(START_LANG, { render: false, force: true });
  renderNav();
  hydrateIcons(document);
  HOME_FX = window.FAIN_HOMEFX.create({ stage: $('#hmStage'), bg: $('#hmBg'), fx: $('#hmFx'), reduced: REDUCED });
  const start = new URLSearchParams(location.search).get('view');
  navigate(VIEWS.includes(start) ? start : 'home');
  tickClock(); setInterval(tickClock, 1000);
  setInterval(idleTick, 1000);
}
init();
