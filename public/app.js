'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: APP SHELL
   Adapted from the shared navigator framework's app.js: utilities, icon set, view navigation
   and the card-to-page transition, overlays (modal, confirm, idle), toast, inactivity reset
   (kiosk mode only), the English/Arabic switch and the clock. Added: the slim disclosure line
   and presentation mode (full screen).
   Content comes from data/experience.js. The four journeys render from domain.js (Explore Use
   Cases, with lifecycle.js as the browse-by-stage view), tech-view.js (Discover Technologies),
   pulse-view.js (Industry Pulse) and outlook-view.js (Industry Outlook); oversight.js is the
   Responsible AI reference page. ask-view.js is the "Ask the knowledge base" panel, shown when a
   knowledge base service is configured.
   ===================================================================== */
const I18N = window.I18N, tr = I18N.tr, _t = s => s;
const DATA = window.FAIN_EXPERIENCE;
const LOCALE = () => (I18N.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB');
const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
/* Runtime settings: defaults work when the page is opened from disk; GET /api/config replaces them when served. */
const CONFIG = {
  served: /^https?:$/.test(location.protocol),
  timezone: 'Asia/Dubai', defaultLang: 'en', kioskMode: false, idleWarnSeconds: 75, idleResetSeconds: 90,
  knowledgeBaseUrl: '' // the knowledge base service (KNOWLEDGE_BASE_URL); empty hides the Ask panel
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
  genai: "<path d=\"M5 4h9l5 5v11H5z\"/><path d=\"M14 4v5h5\"/><path d=\"M10.5 11l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z\"/>",
  rag: "<path d=\"M4 5.5C4 4.7 4.7 4 5.5 4H11v14H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 1 5.5 18H11\"/><circle cx=\"16.5\" cy=\"12.5\" r=\"3.5\"/><path d=\"M19 15l2.5 2.5\"/>",
  trend: "<path d=\"M3 20h18\"/><path d=\"M4 16l5-5 4 3 7-8\"/><path d=\"M15 6h5v5\"/>",
  eye: "<path d=\"M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  sensor: "<circle cx=\"12\" cy=\"14\" r=\"2\"/><path d=\"M8.5 10.5a5 5 0 0 1 7 0M5.6 7.6a9 9 0 0 1 12.8 0\"/><path d=\"M12 16v5\"/>",
  drone: "<circle cx=\"5.5\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"5.5\" cy=\"18.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"18.5\" r=\"2.5\"/><rect x=\"9.5\" y=\"9.5\" width=\"5\" height=\"5\" rx=\"1\"/><path d=\"M7.3 7.3l2.2 2.2M16.7 7.3l-2.2 2.2M7.3 16.7l2.2-2.2M16.7 16.7l-2.2-2.2\"/>",
  forensic: "<rect x=\"3\" y=\"4\" width=\"13\" height=\"10\" rx=\"1.5\"/><path d=\"M6 18h7M9.5 14v4\"/><circle cx=\"17.5\" cy=\"15.5\" r=\"3\"/><path d=\"M19.7 17.7L22 20\"/>",
  news: "<path d=\"M4 5h13v14H6a2 2 0 0 1-2-2z\"/><path d=\"M17 9h3v8a2 2 0 0 1-2 2\"/><path d=\"M7.5 9h6M7.5 12.5h6M7.5 16h4\"/>",
  calendar: "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2\"/><path d=\"M4 10h16M8.5 3v4M15.5 3v4\"/>",
  scales: "<path d=\"M12 4v16M7 20h10M5 8h14\"/><path d=\"M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z\"/>",
  compass: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>",
  rss: "<path d=\"M5 19h.01\"/><path d=\"M5 12a7 7 0 0 1 7 7M5 5a14 14 0 0 1 14 14\"/>",
  pause: "<path d=\"M9 5v14M15 5v14\"/>",
  play: "<path d=\"M7 5l12 7-12 7z\"/>",
  diamond: "<path d=\"M12 3l9 9-9 9-9-9z\"/>",
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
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
  { id: 'domains', label: _t('Explore Use Cases'), icon: 'grid' },
  { id: 'technologies', label: _t('Discover Technologies'), icon: 'cpu' },
  { id: 'pulse', label: _t('Industry Pulse'), icon: 'news' },
  { id: 'outlook', label: _t('Industry Outlook'), icon: 'horizon' }
];
/* reached from the journeys and the header, not the main navigation: browse by investigation stage, and the Responsible AI reference page */
const VIEWS = [...NAV.map(n => n.id), 'lifecycle', 'oversight'];
const NAV_OF = { lifecycle: 'domains' };
function renderNav() {
  $('#topNav').innerHTML = NAV.map(n => `<button class="tn-item" data-action="nav" data-view="${n.id}" data-label="${esc(tr(n.label))}">${esc(tr(n.label))}</button>`).join('');
  $('#railItems').innerHTML = NAV.map(n => `<button class="rail-btn" data-action="nav" data-view="${n.id}" aria-label="${esc(tr(n.label))}" title="${esc(tr(n.label))}">${ic(n.icon)}<span class="rail-label">${esc(tr(n.label))}</span></button>`).join('')
    + `<button class="rail-btn" data-action="nav" data-view="oversight" aria-label="${esc(tr('Responsible AI'))}" title="${esc(tr('Responsible AI'))}">${ic('shield')}<span class="rail-label">${esc(tr('Responsible AI'))}</span></button>`
    + `<button class="rail-btn rail-fs" data-action="fullscreen" aria-label="${esc(tr('Presentation mode'))}" title="${esc(tr('Presentation mode'))}">${ic(isFullscreen() ? 'shrinkScreen' : 'expandScreen')}<span class="rail-label">${esc(tr('Present'))}</span></button>`;
  markNav();
}
function markNav() {
  const cur = NAV_OF[state.view] || state.view;
  $$('.tn-item, .rail-btn[data-view], .top-rai').forEach(b => { const on = b.dataset.view === cur; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
const RENDER = {
  home: renderHome, domains: () => window.FAIN_DOMAIN.render($('#domainsRoot')), lifecycle: () => window.FAIN_LIFE.render($('#lifecycleRoot')), oversight: () => window.FAIN_GOVERN.render($('#oversightRoot')),
  technologies: () => window.FAIN_TECHVIEW.render($('#techRoot')), pulse: () => window.FAIN_PULSEVIEW.render($('#pulseRoot')), outlook: () => window.FAIN_OUTLOOKVIEW.render($('#outlookRoot'))
};
function navigate(view) {
  if (!VIEWS.includes(view)) view = 'home';
  state.view = view; document.body.dataset.view = view;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  markNav();
  RENDER[view]();
  if (window.FAIN_ACTIVITY) window.FAIN_ACTIVITY.page(view); // activity audit (activity.js): anonymous counts
  if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish(); // context layer (context.js): what is on screen
  const sc = $('#view-' + view + ' .view-scroll'); if (sc) sc.scrollTop = 0;
  window.scrollTo(0, 0);
}
const pageHead = (kicker, title, text) => `<header class="xp-head"><p class="xp-kicker">${esc(kicker)}<b aria-hidden="true"></b></p><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}</header>`;

/* =====================================================================
   IDENTITY: name, tagline and the slim disclosure line
   ===================================================================== */
function renderIdentity() {
  const id = DATA.identity;
  $$('.js-brand-name').forEach(el => { el.innerHTML = `<b>${esc(L(id.mark))}</b><span>${esc(L(id.markSub))}</span>`; el.title = L(id.name); });
  $$('.js-tagline').forEach(el => { el.innerHTML = id.taglineParts.map((p, i) => `<span class="tl-${i + 1}">${esc(L(p))}</span>`).join(' '); });
  $$('.js-headline').forEach(el => { el.textContent = L(id.headline); });
  $$('.js-origin-tag').forEach(el => { el.innerHTML = `<b>${esc(tr('Area of origin'))}</b>${esc(tr('Hypothesis · investigator review'))}`; });
  $$('.js-hud-grid').forEach(el => { el.textContent = tr('Synthetic incident grid'); });
  $('#notice').innerHTML = `<span class="nt-items">${DATA.notice.map(n => `<span>${esc(L(n))}</span>`).join('<i aria-hidden="true"></i>')}</span>
    <span class="nt-sig">${esc(L(DATA.signature))}</span>`;
  $('#notice').setAttribute('aria-label', DATA.notice.map(n => L(n)).join(' · '));
  renderNews();
}

/* =====================================================================
   NEWS BAR: the latest Industry Pulse headlines, moving slowly across the top of every screen.
   Each headline opens the publisher's original in a new tab; the label opens Industry Pulse.
   The movement pauses on the button, on hover and while a headline has keyboard focus. With reduced
   motion the headlines stay still and scroll by hand. Re-rendered only when the headlines or the
   language change, so the movement does not jump.
   ===================================================================== */
let newsPaused = false, newsSig = '';
const NEWS_COUNT = 10, NEWS_SPEED = 48; // headlines shown; reading pace in pixels per second
function newsToggleLabel() { return tr(newsPaused ? 'Play headlines' : 'Pause headlines'); }
function renderNews() {
  const bar = $('#newsbar'), PV = window.FAIN_PULSEVIEW; if (!bar || !PV) return;
  const items = PV.latest(NEWS_COUNT), sig = I18N.lang + '|' + items.map(x => x.url + x.date).join('|');
  if (sig === newsSig) return;
  newsSig = sig;
  bar.hidden = !items.length; if (!items.length) { bar.innerHTML = ''; return; }
  const item = (x, copy) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" title="${esc(x.publisher)}"${copy ? ' tabindex="-1"' : ''}><time>${esc(PV.dateLabel(x.date))}</time><b>${esc(x.publisher)}</b><span lang="${x.lang || 'en'}" dir="auto">${esc(x.title)}</span></a></li>`;
  const list = copy => `<ul class="nb-list"${copy ? ' aria-hidden="true"' : ''}>${items.map(x => item(x, copy)).join('')}</ul>`;
  bar.innerHTML = `<button class="nb-label" data-action="nav" data-view="pulse" title="${esc(tr('All items'))}">${ic('news')}<span>${esc(tr('Industry Pulse'))}</span></button>
    <div class="nb-view"><div class="nb-track">${list(false)}${REDUCED ? '' : list(true)}</div></div>
    ${REDUCED ? '' : `<button class="nb-toggle" data-action="news-toggle" aria-label="${esc(newsToggleLabel())}" title="${esc(newsToggleLabel())}">${ic(newsPaused ? 'play' : 'pause')}</button>`}`;
  bar.classList.toggle('still', REDUCED);
  bar.classList.toggle('paused', newsPaused);
  if (!REDUCED) requestAnimationFrame(() => { const w = bar.querySelector('.nb-list').scrollWidth; bar.style.setProperty('--nb-dur', Math.max(30, Math.round(w / NEWS_SPEED)) + 's'); });
}

/* =====================================================================
   HOME: the tagline, the four journeys, the latest Industry Pulse items and one Outlook theme
   ===================================================================== */
function renderHome() {
  $('#homeSections').innerHTML = DATA.sections.map((s, i) => `<button class="hm-card" data-action="open-section" data-view="${s.view}" style="--i:${i}">
      <span class="hm-card-ic">${ic(s.icon)}</span>
      <span class="hm-card-go">${ic('arrow')}</span>
      <span class="hm-card-n" aria-hidden="true">0${i + 1}</span>
      <span class="hm-card-title">${esc(tr(s.title))}</span>
      <span class="hm-card-text">${esc(tr(s.text))}</span>
    </button>`).join('');
  renderLatest();
}
/* what is new: the three latest Pulse items (curated or automatic) and one Outlook theme with an emerging application; nothing is stored about the visitor */
function renderLatest() {
  const box = $('#homeLatest'); if (!box) return;
  const PV = window.FAIN_PULSEVIEW, OV = window.FAIN_OUTLOOKVIEW;
  const items = PV ? PV.latest(3) : [], theme = OV ? OV.featured() : null, app = theme && OV.featuredApp ? OV.featuredApp(theme) : null;
  box.innerHTML = `<div class="hl-head"><span>${ic('news')}${esc(tr('Latest in Industry Pulse'))}</span><button class="hl-more" data-action="nav" data-view="pulse">${esc(tr('All items'))}${ic('arrow')}</button></div>
    <ol class="hl-list">${items.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="hl-meta"><b>${esc(PV.dateLabel(x.date))}</b>${esc(PV.catTitle(x.category))}</span><span class="hl-title" lang="${x.lang || 'en'}" dir="auto">${esc(x.title)}</span><span class="hl-org">${esc(x.publisher)}${x.auto ? '' : ` · ${esc(tr('Curated'))}`}</span></a></li>`).join('')}</ol>
    ${theme ? `<button class="hl-outlook" data-action="nav" data-view="outlook"><span class="hl-ol-k">${ic('horizon')}${esc(tr('Industry Outlook'))}${app ? `<i class="gr g-${app.grade}">${esc(OV.gradeTitle(app.grade))}</i>` : ''}</span><span class="hl-ol-t">${esc(L(theme.title))}</span>${app ? `<span class="hl-ol-a">${esc(L(app.title))}</span>` : ''}</button>` : ''}`;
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
/* a place in the portal, from a knowledge base passage or a deep link (?view=domains&domain=...&tab=...&uc=...):
   { view, domain, tab, uc, sub, technology, theme, stage }. Every id is checked by the view that owns it. */
function openTarget(t) {
  if (!t || t.external || !VIEWS.includes(t.view)) return false;
  ['modal', 'confirm'].forEach(hideOverlay);
  if (t.view === 'domains') {
    const tab = t.sub === 'scenario' ? 'scenario' : t.tab || 'overview';
    if (!t.domain || !window.FAIN_DOMAIN.goto({ id: t.domain, tab, focus: tab === 'capabilities' && t.uc ? t.uc : null })) window.FAIN_DOMAIN.reset();
  } else if (t.view === 'technologies' && t.technology) window.FAIN_TECHVIEW.goto(t.technology);
  else if (t.view === 'lifecycle' && !(t.stage && window.FAIN_LIFE.goto(t.stage))) window.FAIN_LIFE.goto(window.FAIN_LIFE.current().stage);
  navigate(t.view);
  if (t.view === 'outlook' && t.theme && window.FAIN_OUTLOOKVIEW.openTheme) window.FAIN_OUTLOOKVIEW.openTheme(t.theme);
  return true;
}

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
  if (window.FAIN_ASK) window.FAIN_ASK.refresh(); // an open Ask panel follows the language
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
  if (window.FAIN_ACTIVITY) window.FAIN_ACTIVITY.reset(silent ? 'idle' : 'reset'); // the visit ends; the next touch starts another
  ['modal', 'confirm', 'idle'].forEach(hideOverlay);
  if (window.FAIN_ASK) window.FAIN_ASK.reset();
  state = freshState();
  window.FAIN_DOMAIN.reset(); window.FAIN_LIFE.reset(); window.FAIN_GOVERN.reset();
  [window.FAIN_TECHVIEW, window.FAIN_PULSEVIEW, window.FAIN_OUTLOOKVIEW].forEach(v => v && v.reset());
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
  /* cross-links between journeys: a technology, a use case (domain and use case id) */
  'open-tech': d => { window.FAIN_TECHVIEW.goto(d.tech); navigate('technologies'); },
  'open-usecase': d => { if (window.FAIN_DOMAIN.goto({ id: d.domain, focus: d.uc })) navigate('domains'); },
  'close-modal': () => hideOverlay('modal'),
  ask: () => { hideOverlay('modal'); window.FAIN_ASK.open(); },
  lang: () => setLang(I18N.lang === 'ar' ? 'en' : 'ar'),
  'news-toggle': (d, el) => { newsPaused = !newsPaused; $('#newsbar').classList.toggle('paused', newsPaused); el.innerHTML = ic(newsPaused ? 'play' : 'pause'); el.title = newsToggleLabel(); el.setAttribute('aria-label', newsToggleLabel()); },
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
    if (window.FAIN_ASK && window.FAIN_ASK.isOpen()) window.FAIN_ASK.close();
    else if ($('#confirm').classList.contains('open')) ACTIONS['confirm-cancel']();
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
    ['timezone', 'defaultLang', 'kioskMode', 'idleWarnSeconds', 'idleResetSeconds', 'activity'].forEach(k => { if (c[k] !== undefined) CONFIG[k] = c[k]; });
    if (typeof c.knowledgeBaseUrl === 'string' && /^https?:\/\/\S+$/.test(c.knowledgeBaseUrl)) CONFIG.knowledgeBaseUrl = c.knowledgeBaseUrl;
    if (c.preview === true) { CONFIG.served = false; CONFIG.preview = true; } // static site (GitHub Pages): no server APIs; Pulse reads data/pulse-feed.json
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
  if (window.FAIN_PULSEVIEW) {
    window.FAIN_PULSEVIEW.load(CONFIG).then(() => { renderNews(); if (state.view === 'home') renderLatest(); else if (state.view === 'pulse') RENDER.pulse(); });
    /* a screen left open all day keeps its headlines current; an open Industry Pulse page is not redrawn under the reader */
    setInterval(() => window.FAIN_PULSEVIEW.load(CONFIG).then(() => { renderNews(); if (state.view === 'home') renderLatest(); }), 30 * 60000);
  }
  HOME_FX = window.FAIN_HOMEFX.create({ stage: $('#hmStage'), bg: $('#hmBg'), fx: $('#hmFx'), reduced: REDUCED });
  if (window.FAIN_ASK) window.FAIN_ASK.refresh();
  const q = new URLSearchParams(location.search), start = q.get('view');
  if (window.FAIN_ACTIVITY) window.FAIN_ACTIVITY.start(CONFIG, VIEWS.includes(start) ? start : 'home');
  if (!VIEWS.includes(start) || !openTarget({ view: start, domain: q.get('domain'), tab: q.get('tab'), uc: q.get('uc'), technology: q.get('technology'), theme: q.get('theme'), stage: q.get('stage') })) navigate('home');
  tickClock(); setInterval(tickClock, 1000);
  setInterval(idleTick, 1000);
}
init();
