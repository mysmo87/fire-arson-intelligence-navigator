'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INDUSTRY PULSE (view)

   Industry intelligence in five categories, from authoritative sources. Two kinds of item, never
   mixed up: automatic items read from the publishers' own feeds by the engine (server/pulse.js;
   data/pulse-feed.json on the public site, GET /api/pulse on a self-hosted server) and curated items
   verified by hand (data/pulse.js, citing data/evidence.js). Every item shows its publisher, date,
   category and a link to the original; automatic headlines keep the publisher's wording.
   The status line says when the feeds were last refreshed successfully; when a source fails its
   last verified items stay, marked as cached. Nothing is stored about the visitor.
   Uses app.js helpers at run time only: esc, ic, tr, I18N.
   ===================================================================== */
(function () {
  const P = window.FAIN_PULSE, E = window.FAIN_EVIDENCE;
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (I18N.lang === 'ar' ? (o.ar || o.en) : o.en));
  const TECH = () => (window.FAIN_TECH || { items: [] }).items;
  const DOMAINS = () => (window.FAIN_DOMAINS || { domains: [] }).domains;
  const fresh = () => ({ cat: 'all', tech: 'all', domain: 'all', source: 'all' });
  let S = fresh(), feed = null, state = 'idle', bound = null;

  /* ------------------------------------------------------------------ data */
  async function load(CONFIG) {
    const url = CONFIG && CONFIG.served ? 'api/pulse' : CONFIG && CONFIG.preview ? 'data/pulse-feed.json' : null;
    if (!url) { state = 'offline'; return; }
    state = 'loading';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json();
      feed = j && j.schema === 'fain.pulse-feed/1' ? j : null; state = feed ? 'ready' : 'offline';
    } catch (e) { state = feed ? 'ready' : 'offline'; } finally { clearTimeout(timer); } // a failed later read keeps the last feed
  }
  const curated = () => P.curated.map(c => { const ev = E.byId(c.evidence); return ev && {
    id: c.id, auto: false, title: ev.title, publisher: ev.org, via: ev.via, url: ev.url, date: ev.date, verified: ev.verified,
    category: c.category, tags: c.tags, summary: c.summary, source: c.source }; }).filter(Boolean);
  const automatic = () => (feed && feed.items ? feed.items : []).map(x => ({ ...x, auto: true }));
  /* duplicates across the two kinds: the same link or a near-identical headline; the curated item is kept */
  const canon = u => String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  const words = s => new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2));
  const close = (a, b) => { const A = words(a), B = words(b); if (!A.size || !B.size) return false; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / (A.size + B.size - n) >= 0.8; };
  const key = d => { const [y, m = '00', dd = '00'] = String(d).slice(0, 10).split('-'); return `${y}-${m}-${dd}`; };
  function all() {
    const cur = curated(), out = [...cur];
    automatic().forEach(a => { if (!out.some(c => canon(c.url) === canon(a.url) || close(c.title, a.title))) out.push(a); });
    return out.sort((a, b) => key(b.date).localeCompare(key(a.date)));
  }
  const latest = n => all().slice(0, n);

  /* ------------------------------------------------------------------ labels */
  const LOC = () => (I18N.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB');
  function dateLabel(d) {
    const s = String(d || ''); if (!s) return '';
    const [y, m, dd] = s.slice(0, 10).split('-');
    if (!m) return y;
    const dt = new Date(Date.UTC(+y, +m - 1, +(dd || 1)));
    return dt.toLocaleDateString(LOC(), { ...(dd ? { day: 'numeric' } : {}), month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  /* an event's dates: one day, or a range written out (no dashes), e.g. 26 to 27 Jan 2027 */
  function rangeLabel(a, b) {
    if (!b || a === b) return dateLabel(a);
    const [ya, ma] = a.split('-'), [yb, mb] = b.split('-');
    const first = ya === yb && ma === mb ? String(+a.slice(8, 10)) : ya === yb ? new Date(Date.UTC(+ya, +ma - 1, +a.slice(8, 10))).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', timeZone: 'UTC' }) : dateLabel(a);
    return tr('{a} to {b}', { a: first, b: dateLabel(b) });
  }
  const today = () => new Date().toISOString().slice(0, 10);
  const upcoming = () => (P.events || []).filter(e => (e.end || e.start) >= today()).sort((x, y) => x.start.localeCompare(y.start));
  const timeLabel = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' })} ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`; };
  const catTitle = id => L((P.categories.find(c => c.id === id) || {}).title) || id;
  const techTitle = id => L((TECH().find(t => t.id === id) || {}).title) || id;
  const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };

  /* ------------------------------------------------------------------ render */
  function statusLine() {
    if (state === 'offline' || !feed) return { cls: 'off', text: tr('Automatic feeds are not available in this copy; curated items are shown.') };
    if (!feed.generatedAt) return { cls: 'wait', text: tr('Automatic feeds: the first scheduled refresh is pending. Curated items are shown.') };
    const last = feed.lastSuccessfulRefresh ? timeLabel(feed.lastSuccessfulRefresh) : tr('never');
    const base = tr('Last successful refresh {time}', { time: last }) + ' · ' + tr('every {h} hours on the public site, every {m} minutes self-hosted', { h: P.refresh.publicHours, m: P.refresh.serverMinutes });
    if (feed.status === 'partial') return { cls: 'part', text: base + ' · ' + tr('some sources could not be read this time (see Sources)') };
    if (feed.status === 'cached') return { cls: 'part', text: base + ' · ' + tr('the latest refresh failed; the last verified items are shown') };
    return { cls: 'live', text: base };
  }
  function filtered() {
    return all().filter(x => (S.cat === 'all' || x.category === S.cat)
      && (S.tech === 'all' || ((x.tags || {}).technologies || []).includes(S.tech))
      && (S.domain === 'all' || ((x.tags || {}).domains || []).includes(S.domain))
      && (S.source === 'all' || x.source === S.source));
  }
  const sel = (name, label, opts) => `<label class="pu-dd"><small>${esc(label)}</small><select data-pu-filter="${name}"><option value="all">${esc(tr('All'))}</option>${opts.map(([v, t]) => `<option value="${esc(v)}"${S[name] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  function rowHTML(x) {
    const d = dateLabel(x.date).split(' ');
    const prov = x.auto
      ? `<span class="pvn auto">${ic('rss')}${esc(tr('Automatic'))}${x.cached ? ` · ${esc(tr('cached'))}` : ''}</span>`
      : `<span class="pvn cur">${ic('check')}${esc(tr('Curated · verified {date}', { date: dateLabel(x.verified) }))}</span>`;
    return `<article class="pu-row">
      <div class="pu-dt" aria-hidden="true"><b>${esc(d.length === 3 ? d[0] : d[0])}</b><span>${esc(d.length === 3 ? d[1] + ' ' + d[2] : d.slice(1).join(' '))}</span></div>
      <div class="pu-main">
        <div class="pu-hd"><span class="pu-cat">${esc(catTitle(x.category))}</span>${prov}<span class="pu-tags">${((x.tags || {}).technologies || []).slice(0, 3).map(t => `<button data-pu-tech="${t}">${esc(techTitle(t))}</button>`).join('')}</span></div>
        <a class="pu-title" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" lang="en" dir="auto">${esc(x.title)}</a>
        ${x.summary ? `<p class="pu-sum">${esc(L(x.summary))}</p>` : ''}
        <p class="pu-src"><b>${esc(x.publisher)}</b><i></i><span>${esc(hostOf(x.url))}</span>${x.via ? `<i></i><span>${esc(tr('Reported by {via}', { via: x.via }))}</span>` : ''}<i></i><time>${esc(dateLabel(x.date))}</time></p>
      </div>
      <a class="pu-x" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(tr('Open the source'))}">${ic('ext')}</a>
    </article>`;
  }
  /* how a source reaches the portal: its adapter (server/pulse.js) */
  const ROUTES = { feed: 'Feed', crossref: 'Crossref API', json: 'Official API' };
  const route = a => tr(ROUTES[a] || 'Feed');
  function sourcesHTML() {
    const fs = (feed && feed.sources) || [];
    return P.sources.map(s => {
      const f = fs.find(x => x.id === s.id) || {}, nCur = P.curated.filter(c => c.source === s.id).length;
      let cls = '', note = '';
      if (s.access === 'curated') { cls = 'cur'; note = nCur ? tr('Curated · {n} items', { n: nCur }) : tr('Curated · none verified yet'); }
      else if (f.status === 'ok') { cls = 'ok'; note = tr('{route} · {n} kept', { route: route(f.adapter || s.adapter), n: f.kept || 0 }); }
      else if (f.health === 'down') { cls = 'off'; note = f.lastSuccess ? tr('Unavailable · last success {date}', { date: dateLabel(f.lastSuccess.slice(0, 10)) }) : nCur ? tr('Unavailable · {n} curated', { n: nCur }) : tr('Unavailable'); }
      else if (f.status === 'cached') { cls = 'warn'; note = tr('Cached · last success {date}', { date: dateLabel((f.lastSuccess || '').slice(0, 10)) }); }
      else if (f.status === 'failed') { cls = 'off'; note = nCur ? tr('Not reached · {n} curated', { n: nCur }) : tr('Not reached'); }
      else { cls = 'wait'; note = tr('Awaiting first refresh'); }
      return `<li class="pu-s s-${cls}" title="${esc(s.org)}${s.note ? ' · ' + esc(L(s.note)) : ''}${f.error ? ' · ' + esc(f.error) : ''}"><i aria-hidden="true"></i><span>${esc(s.name)}</span><small>${esc(note)}</small></li>`;
    }).join('');
  }
  function html() {
    const st = statusLine(), items = filtered(), cats = [{ id: 'all', title: { en: 'All', ar: 'الكل' } }, ...P.categories];
    const srcIds = new Set(all().map(x => x.source));
    return `<div class="xp pv">
      <header class="pu-head"><div class="xp-head"><p class="xp-kicker">${esc(tr('Stay informed'))}<b aria-hidden="true"></b></p><h2>${esc(tr('Industry Pulse'))}</h2>
        <p>${esc(tr('Industry intelligence, not incident news: innovation, research, technology adoption, standards and events in fire investigation, firefighting, forensic science and emergency response.'))}</p></div>
        <p class="pu-status s-${st.cls}"><i aria-hidden="true"></i><span>${esc(st.text)}</span></p></header>
      <div class="pu-cats" role="tablist" aria-label="${esc(tr('Categories'))}">${cats.map(c => `<button role="tab" class="pu-cat-b${S.cat === c.id ? ' on' : ''}" aria-selected="${S.cat === c.id}" data-pu-cat="${c.id}">${esc(L(c.title))}<small>${c.id === 'all' ? all().length : all().filter(x => x.category === c.id).length}</small></button>`).join('')}</div>
      <div class="pu-body">
        <div class="pu-col">
          <div class="pu-flt">
            ${sel('tech', tr('Technology'), TECH().map(t => [t.id, L(t.title)]))}
            ${sel('domain', tr('Domain'), DOMAINS().map(d => [d.id, L(d.title)]))}
            ${sel('source', tr('Source'), P.sources.filter(s => srcIds.has(s.id)).map(s => [s.id, s.name]))}
            <span class="pu-legend"><span class="pvn auto">${ic('rss')}${esc(tr('Automatic · from the publisher’s feed or official API'))}</span><span class="pvn cur">${ic('check')}${esc(tr('Curated · verified by hand'))}</span></span>
          </div>
          ${S.cat !== 'all' ? `<p class="pu-cat-text">${esc(L(P.categories.find(c => c.id === S.cat).text))}</p>` : ''}
          <div class="pu-list">${items.length ? items.map(rowHTML).join('') : `<p class="pu-empty">${ic('info')}<span>${esc(tr('No items match these filters yet.'))}</span></p>`}</div>
        </div>
        <aside class="pu-side">
          <section class="pu-box"><h3>${ic('calendar')}${esc(tr('Upcoming events'))}<small>${esc(tr('Dates from the organiser'))}</small></h3>
            ${upcoming().length ? `<ul class="pu-ev">${upcoming().map(e => `<li><time datetime="${esc(e.start)}">${esc(rangeLabel(e.start, e.end))}</time><a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" lang="en" dir="auto">${esc(e.name)}</a><small><bdi lang="en">${esc(e.organiser)}</bdi> · <bdi>${esc(L(e.place))}</bdi></small></li>`).join('')}</ul>` : ''}<p class="pu-note">${ic('info')}<span>${esc(L(P.eventsNote))}</span></p></section>
          <section class="pu-box"><h3>${ic('scales')}${esc(tr('Standards and regulation'))}</h3>
            <ul class="pu-std">${curated().filter(x => x.category === 'events-standards').slice(0, 4).map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" lang="en" dir="auto">${esc(x.title)}</a><small>${esc(x.publisher)} · ${esc(dateLabel(x.date))}</small></li>`).join('')}</ul></section>
          <section class="pu-box"><h3>${ic('rss')}${esc(tr('Sources'))}<small>${esc(tr('In priority order'))}</small></h3><ul class="pu-srcs">${sourcesHTML()}</ul>
            <p class="pu-note">${ic('info')}<span>${esc(tr('Fire investigation, firefighting, forensic science and emergency response sources come first; law enforcement and climate sources appear only for directly relevant items. Each source is read through its own feed or an official API; sources without permitted automated access are curated by hand.'))}</span></p></section>
        </aside>
      </div>
    </div>`;
  }
  function render(root) {
    if (bound !== root) {
      root.addEventListener('click', e => {
        const t = e.target.closest('[data-pu-cat],[data-pu-tech]'); if (!t) return;
        if (t.dataset.puCat) S.cat = t.dataset.puCat;
        if (t.dataset.puTech) { e.preventDefault(); S.tech = t.dataset.puTech; }
        root.innerHTML = html();
      });
      root.addEventListener('change', e => { const t = e.target.closest('[data-pu-filter]'); if (!t) return; S[t.dataset.puFilter] = t.value; root.innerHTML = html(); });
      bound = root;
    }
    root.innerHTML = html();
    if (window.FAIN_CONTEXT) window.FAIN_CONTEXT.publish();
  }
  window.FAIN_PULSEVIEW = { render, load, latest, all, upcoming, rangeLabel, dateLabel, catTitle, reset: () => { S = fresh(); }, current: () => ({ ...S, feed: feed ? feed.status : state }) };
})();
