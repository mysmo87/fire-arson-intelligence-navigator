/* Shared helpers for the concept boards: icons (the application's own set), the training
   district drawn from public/cases/district.js, and the board scaffolding. Not part of the app. */
(function () {
  const IC = {
"grid": "<rect x=\"4\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"1.3\"/><rect x=\"13.5\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"1.3\"/><rect x=\"4\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"1.3\"/><rect x=\"13.5\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"1.3\"/>",
"route": "<circle cx=\"6\" cy=\"18\" r=\"2.2\"/><circle cx=\"18\" cy=\"6\" r=\"2.2\"/><path d=\"M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8\"/>",
"badge": "<path d=\"M12 2.8l7.5 2.7v5.8c0 4.7-3.2 8.3-7.5 9.9-4.3-1.6-7.5-5.2-7.5-9.9V5.5z\"/><path d=\"M12 8l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z\"/>",
"arrow": "<path d=\"M5 12h14M13 6l6 6-6 6\"/>",
"camera": "<path d=\"M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z\"/><circle cx=\"12\" cy=\"13\" r=\"3.4\"/>",
"lab": "<path d=\"M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3\"/><path d=\"M7 15h10\"/>",
"network": "<circle cx=\"5\" cy=\"6\" r=\"2\"/><circle cx=\"19\" cy=\"6\" r=\"2\"/><circle cx=\"12\" cy=\"19\" r=\"2\"/><circle cx=\"12\" cy=\"11\" r=\"2\"/><path d=\"M6.8 6.9l3.5 2.9M17.2 6.9l-3.5 2.9M12 13v4\"/>",
"list": "<rect x=\"4\" y=\"3.5\" width=\"16\" height=\"17\" rx=\"2\"/><path d=\"M8 8h8M8 12h8M8 16h5\"/>",
"doc": "<path d=\"M7 3h7l4 4v14H7z\"/><path d=\"M14 3v4h4M9.5 12h6M9.5 15.5h6M9.5 8.5h2.5\"/>",
"lock": "<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5\"/>",
"play": "<path d=\"M7 4.5v15l12.5-7.5z\"/>",
"pause": "<path d=\"M8.5 5v14M15.5 5v14\"/>",
"prev": "<path d=\"M15 5l-7 7 7 7\"/>",
"next": "<path d=\"M9 5l7 7-7 7\"/>",
"siren": "<path d=\"M7 18v-5a5 5 0 0 1 10 0v5\"/><path d=\"M5 18h14v2.5H5zM12 3v2M4.2 6.2l1.4 1.4M19.8 6.2l-1.4 1.4M2.5 12h2M19.5 12h2\"/>",
"origin": "<circle cx=\"12\" cy=\"17\" r=\"1.6\"/><path d=\"M12 17c-4.5-2-6.5-6-5-10M12 17c4.5-2 6.5-6 5-10\"/><path d=\"M12 17c-2.4-1.8-3.2-4.6-2.4-7.4M12 17c2.4-1.8 3.2-4.6 2.4-7.4\"/>",
"evidence": "<path d=\"M12 4l8.5 15h-17z\"/><path d=\"M10.6 11.2h2.4v4.6M10.6 15.8h4\"/>",
"ledger": "<rect x=\"4\" y=\"3.5\" width=\"16\" height=\"17\" rx=\"2\"/><path d=\"M8 8h8M8 12h3M13.5 12H16M8 16h3M13.5 16H16\"/>",
"map": "<path d=\"M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z\"/><path d=\"M9 4v14M15 6v14\"/>",
"shield": "<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z\"/><path d=\"M9 12l2 2 4-4\"/>",
"search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4-4\"/>",
"target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1.2\"/>",
"folder": "<path d=\"M3 7.5V18a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 18V9a1.5 1.5 0 0 0-1.5-1.5h-7.7L9.8 5H4.5A1.5 1.5 0 0 0 3 6.5z\"/>",
"award": "<circle cx=\"12\" cy=\"9\" r=\"5.5\"/><path d=\"M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6\"/><path d=\"M12 6.4l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z\"/>",
"home": "<path d=\"M3 11l9-7 9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-6h4v6\"/>",
"expandScreen": "<path d=\"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5\"/>",
"building": "<path d=\"M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13M13 10h3M13 13h3M13 16h3M7 12h1M7 15h1\"/>",
"flame": "<path d=\"M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.2-5.3 3.6-7.1.3 1.6 1 2.7 2.1 3.4C11.4 7.6 12.6 4.9 15 3c-.3 2.8.8 4.7 2.1 6.4 1 1.3 1.4 2.6 1.4 4.4 0 4.4-2.6 7.2-6.5 7.2z\"/><path d=\"M12 21c-1.7 0-2.8-1.2-2.8-2.8 0-1.8 1.4-2.6 2.1-3.9.4 1 1 1.5 1.6 1.8.4-.8.9-1.4 1.6-1.8.3 2.4.3 6.7-2.5 6.7z\"/>",
"spark": "<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z\"/>",
"info": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6M12 7.5h.01\"/>",
"check": "<path d=\"M5 12l5 5L20 7\"/>",
"phone": "<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2\"/><path d=\"M11 18.5h2\"/>",
"cctv": "<path d=\"M3 8l13-4 2 6-13 4z\"/><path d=\"M8 13l1.5 4H5M16.5 9.5L21 11\"/>",
"coin": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M14.8 9.2c-.5-1-1.6-1.6-2.8-1.6-1.6 0-2.8.9-2.8 2.1 0 2.8 5.8 1.6 5.8 4.4 0 1.2-1.2 2.2-3 2.2-1.3 0-2.4-.6-2.9-1.7M12 6v1.6M12 16.4V18\"/>",
"aispark": "<path d=\"M10 3.5l1.6 4.6 4.6 1.6-4.6 1.6L10 15.9l-1.6-4.6-4.6-1.6 4.6-1.6z\"/><path d=\"M18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2-2.2-.8 2.2-.8z\"/>",
"diamond": "<path d=\"M12 3l9 9-9 9-9-9z\"/>",
"ext": "<path d=\"M14 4h6v6M20 4l-9 9\"/><path d=\"M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5\"/>",
"data": "<path d=\"M4 20V11M10 20V5M16 20v-7M21 20H3\"/>",
"users": "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5\"/><path d=\"M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.8 5\"/>",
"openbook": "<path d=\"M12 6.5C10 4.8 7 4.3 3.5 4.8v13c3.5-.5 6.5 0 8.5 1.7 2-1.7 5-2.2 8.5-1.7v-13c-3.5-.5-6.5 0-8.5 1.7zM12 6.5v13\"/>",
"alert": "<path d=\"M12 3l10 18H2z\"/><path d=\"M12 10v5M12 18h.01\"/>",
"clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
"agent": "<rect x=\"5\" y=\"7\" width=\"14\" height=\"11\" rx=\"3\"/><path d=\"M12 3v4M9.5 12h.01M14.5 12h.01M9.5 15h5\"/><path d=\"M2 11.5v3M22 11.5v3\"/>",
"layers": "<path d=\"M12 3l9 5-9 5-9-5z\"/><path d=\"M3 13l9 5 9-5\"/>",
"cpu": "<rect x=\"7\" y=\"7\" width=\"10\" height=\"10\" rx=\"1.5\"/><path d=\"M10 10h4v4h-4zM9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4\"/>",
"genai": "<path d=\"M5 4h9l5 5v11H5z\"/><path d=\"M14 4v5h5\"/><path d=\"M10.5 11l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z\"/>",
"rag": "<path d=\"M4 5.5C4 4.7 4.7 4 5.5 4H11v14H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 1 5.5 18H11\"/><circle cx=\"16.5\" cy=\"12.5\" r=\"3.5\"/><path d=\"M19 15l2.5 2.5\"/>",
"trend": "<path d=\"M3 20h18\"/><path d=\"M4 16l5-5 4 3 7-8\"/><path d=\"M15 6h5v5\"/>",
"eye": "<path d=\"M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
"twin": "<path d=\"M12 3l7.5 4.3v8.4L12 20l-7.5-4.3V7.3z\"/><path d=\"M4.5 7.3L12 11.6l7.5-4.3M12 11.6V20\"/>",
"sensor": "<circle cx=\"12\" cy=\"14\" r=\"2\"/><path d=\"M8.5 10.5a5 5 0 0 1 7 0M5.6 7.6a9 9 0 0 1 12.8 0\"/><path d=\"M12 16v5\"/>",
"drone": "<circle cx=\"5.5\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"5.5\" cy=\"18.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"18.5\" r=\"2.5\"/><rect x=\"9.5\" y=\"9.5\" width=\"5\" height=\"5\" rx=\"1\"/><path d=\"M7.3 7.3l2.2 2.2M16.7 7.3l-2.2 2.2M7.3 16.7l2.2-2.2M16.7 16.7l-2.2-2.2\"/>",
"pin": "<path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.4\"/>",
"forensic": "<rect x=\"3\" y=\"4\" width=\"13\" height=\"10\" rx=\"1.5\"/><path d=\"M6 18h7M9.5 14v4\"/><circle cx=\"17.5\" cy=\"15.5\" r=\"3\"/><path d=\"M19.7 17.7L22 20\"/>",
"news": "<path d=\"M4 5h13v14H6a2 2 0 0 1-2-2z\"/><path d=\"M17 9h3v8a2 2 0 0 1-2 2\"/><path d=\"M7.5 9h6M7.5 12.5h6M7.5 16h4\"/>",
"calendar": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2\"/><path d=\"M4 10h16M8.5 3v4M15.5 3v4\"/>",
"horizon": "<path d=\"M3 18h18\"/><path d=\"M6 18a6 6 0 0 1 12 0\"/><path d=\"M12 6V4M5.6 8.6L4.2 7.2M18.4 8.6l1.4-1.4M2.5 13.5h2M19.5 13.5h2\"/>",
"scales": "<path d=\"M12 4v16M7 20h10M5 8h14\"/><path d=\"M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z\"/>",
"compass": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>",
"rss": "<path d=\"M5 19h.01\"/><path d=\"M5 12a7 7 0 0 1 7 7M5 5a14 14 0 0 1 14 14\"/>"
};
  const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
  const emblem = (cls = 'mark') => `<svg class="${cls}" viewBox="0 0 40 40" style="color:var(--accent)"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 2.5L35.2 11.2V28.8L20 37.5 4.8 28.8V11.2z" opacity=".55"/><path d="M20 31C12.5 28 11.6 19.2 16.4 11.2c.6 4.4 2.4 6.6 3.6 7.6 1.4-3.4 2.9-6 4.4-8.4C29.4 18.2 28 28 20 31z"/><path d="M20 31c-4.6-2.2-5.2-7.4-2.6-11.8.9 2.3 1.8 3.4 2.6 4 .9-1.8 1.9-3.2 2.9-4.6 2.5 4.4 2 10.2-2.9 12.4z" opacity=".8"/></g><circle cx="20" cy="31" r="1.9" fill="currentColor"/></svg>`;

  /* the training district (1000 x 620): zones, water, roads, stations; o.dim lowers everything */
  function district(o = {}) {
    const W = window.FAIN_WORLD; if (!W) return '';
    const op = o.dim ? .62 : 1;
    return `<g class="district" opacity="${op}">
      <path d="${W.water}" fill="rgba(127,166,201,.06)" stroke="rgba(127,166,201,.18)"/>
      ${W.zones.map(z => `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="6" fill="rgba(160,190,220,.025)" stroke="rgba(160,190,220,.16)"/>
        <text x="${z.x + 12}" y="${z.y + 22}" font-size="13" font-weight="600" letter-spacing="2" fill="rgba(180,191,203,.55)" font-family="Inter Variable">SECTOR ${z.id}</text>`).join('')}
      ${W.roads.map(r => `<path d="${r.d}" fill="none" stroke="rgba(160,190,220,${r.major ? .30 : .16})" stroke-width="${r.major ? 3 : 1.6}"/>`).join('')}
      ${o.stations === false ? '' : W.stations.map(s => `<g transform="translate(${s.x} ${s.y})"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="#0C1117" stroke="rgba(127,166,201,.7)" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="9.5" font-weight="700" fill="#7FA6C9" font-family="Inter Variable">${s.id.slice(1)}</text></g>`).join('')}
    </g>`;
  }
  /* a text label with a halo in the background colour: the legibility rule for maps */
  const halo = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="${o.w || 600}" ${o.anchor ? `text-anchor="${o.anchor}"` : ''} fill="${o.fill || '#ECF0F4'}" stroke="${o.halo || '#080B10'}" stroke-width="${o.hw || 5}" paint-order="stroke" stroke-linejoin="round" font-family="${o.ar ? 'IBM Plex Sans Arabic' : 'Inter Variable'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''}>${t}</text>`;


  /* the portal chrome (concepts 09 to 13): the slim disclosure line and the five-part navigation */
  const PNAV = [['home', 'Home'], ['usecases', 'Explore Use Cases'], ['tech', 'Discover Technologies'], ['pulse', 'Industry Pulse'], ['outlook', 'Industry Outlook']];
  const chrome = (on, o = {}) => `<div class="notice"><span class="tr" style="color:var(--steel)"><i style="background:var(--steel)"></i>Interactive showcases use synthetic data</span><span class="sep"></span><span>AI is simulated</span><span class="sig">AI informs. People decide.</span></div>
    <div class="top"><div class="brand">${emblem()}<div><b>Fire &amp; Arson</b><span>Intelligence Navigator</span></div></div>
      <nav class="nav">${PNAV.map(([k, t]) => `<a${k === on ? ' class="on"' : ''}>${t}</a>`).join('')}</nav>
      <div class="r"><span class="ghost">${icon('shield')}Responsible AI</span><span class="clock">${o.clock || '14:42'}<small>Dubai</small></span><span class="ghost">العربية</span><span class="ghost">${icon('expandScreen')}</span></div></div>`;
  function boot() {
    if (/[?&]bare\b/.test(location.search)) document.body.classList.add('bare');
    document.querySelectorAll('[data-ic]').forEach(el => { el.insertAdjacentHTML('afterbegin', icon(el.dataset.ic)); });
    document.querySelectorAll('[data-chrome]').forEach(el => { el.outerHTML = chrome(el.dataset.chrome); });
    document.querySelectorAll('[data-emblem]').forEach(el => { el.innerHTML = emblem(el.dataset.emblem || 'mark'); });
  }
  window.CX = { icon, emblem, district, halo, chrome, boot };
})();
