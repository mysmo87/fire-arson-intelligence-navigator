'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN MOTIFS

   One schematic line drawing per domain, used on the domain cards and in each domain's hero.
   They stand in for photography: restrained, technical views of the kind of interface each
   domain works with (incident command plan, origin isotherms, link chart, multi-source
   timeline, entity ledger, building risk map, agent workflow with an investigator gate).
   Drawn in a 400 × 240 box with `currentColor` for the accent and CSS classes for the
   neutrals (domain.css). Deterministic: the same drawing every time.
   ===================================================================== */
(function () {
  const W = 400, H = 240;
  /* small seeded generator so every motif is identical on every screen */
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const f = n => Math.round(n * 10) / 10;
  const svg = (body, cls) => `<svg class="motif ${cls || ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
  const grid = (step, cls = 'm-grid') => { let d = ''; for (let x = step; x < W; x += step) d += `M${x} 0V${H}`; for (let y = step; y < H; y += step) d += `M0 ${y}H${W}`; return `<path class="${cls}" d="${d}"/>`; };
  const marker = (x, y, n) => `<g class="m-marker" transform="translate(${f(x)} ${f(y)})"><path d="M0 -7L6.5 5H-6.5z"/><text y="3.6" text-anchor="middle">${n}</text></g>`;

  const MOTIFS = {
    /* 01 incident command: a block plan, three responding units and their routes, the incident with its perimeter */
    command() {
      const r = rng(11); let b = grid(20);
      for (let i = 0; i < 26; i++) { const x = 10 + Math.floor(r() * 18) * 21, y = 10 + Math.floor(r() * 10) * 22, w = 14 + r() * 26, h = 12 + r() * 18; b += `<rect class="m-block" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="1.5"/>`; }
      const ix = 268, iy = 104;
      b += `<path class="m-route" d="M40 210 L40 150 L150 150 L150 104 L${ix - 14} 104"/><path class="m-route" d="M360 20 L360 70 L${ix} 70 L${ix} ${iy - 14}"/><path class="m-route" d="M380 220 L300 220 L300 ${iy + 30} L${ix + 10} ${iy + 12}"/>`;
      b += [[40, 210], [360, 20], [380, 220]].map(([x, y]) => `<rect class="m-unit" x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2"/>`).join('');
      b += `<circle class="m-ring" cx="${ix}" cy="${iy}" r="46"/><circle class="m-ring" cx="${ix}" cy="${iy}" r="28"/><circle class="m-acc-fill" cx="${ix}" cy="${iy}" r="6"/><circle class="m-acc" cx="${ix}" cy="${iy}" r="12"/>`;
      b += `<path class="m-acc thin" d="M${ix - 70} ${iy}H${ix - 52}M${ix + 52} ${iy}H${ix + 70}M${ix} ${iy - 70}V${iy - 52}"/>`;
      return svg(b, 'mo-command');
    },
    /* 02 origin and cause: a room plan, isotherm-like contours from a point of origin, numbered evidence markers */
    origin() {
      let b = grid(24);
      b += `<path class="m-wall" d="M40 30H250M280 30H370V210H40V30M40 120H120M150 120H200V210"/>`;
      const ox = 300, oy = 160;
      for (let k = 1; k <= 7; k++) {
        const rx = 14 * k + k * k * 1.6, ry = 9 * k + k * k * 1.1, pts = [];
        for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, w = 1 + .08 * Math.sin(t * 3 + k) + .05 * Math.sin(t * 5 - k); pts.push(`${f(ox - k * 6 + Math.cos(t) * rx * w)} ${f(oy - k * 5 + Math.sin(t) * ry * w)}`); }
        b += `<path class="${k < 3 ? 'm-acc' : k < 5 ? 'm-iso' : 'm-iso faint'}" d="M${pts.join('L')}Z"/>`;
      }
      b += `<circle class="m-acc-fill" cx="${ox}" cy="${oy}" r="4"/><path class="m-acc thin" d="M${ox - 16} ${oy}h8M${ox + 8} ${oy}h8M${ox} ${oy - 16}v8M${ox} ${oy + 8}v8"/>`;
      b += marker(222, 178, 1) + marker(338, 92, 2) + marker(258, 64, 3) + marker(176, 150, 4);
      b += `<path class="m-vec" d="M${ox} ${oy}L214 82"/><path class="m-vec-head" d="M214 82l9 1.5-4.5 7.5z"/>`;
      return svg(b, 'mo-origin');
    },
    /* 03 criminal intelligence: a link chart with confirmed and suggested (dashed) links */
    network() {
      const r = rng(7), N = [];
      for (let i = 0; i < 16; i++) N.push({ x: 30 + r() * 340, y: 24 + r() * 192, s: 3 + r() * 5 });
      N[0] = { x: 200, y: 120, s: 11 }; N[1] = { x: 300, y: 70, s: 8 }; N[2] = { x: 110, y: 70, s: 7 };
      let b = grid(40, 'm-grid faint');
      const E = [[0, 1], [0, 2], [0, 4], [0, 5], [1, 3], [1, 6], [2, 7], [2, 8], [4, 9], [5, 10], [6, 11], [3, 12], [8, 13], [10, 14], [7, 15]];
      E.forEach(([a, c]) => { b += `<line class="m-edge" x1="${f(N[a].x)}" y1="${f(N[a].y)}" x2="${f(N[c].x)}" y2="${f(N[c].y)}"/>`; });
      [[1, 2], [9, 12]].forEach(([a, c]) => { b += `<line class="m-suggest" x1="${f(N[a].x)}" y1="${f(N[a].y)}" x2="${f(N[c].x)}" y2="${f(N[c].y)}"/>`; });
      N.forEach((n, i) => { b += `<circle class="${i < 3 ? 'm-node-acc' : 'm-node'}" cx="${f(n.x)}" cy="${f(n.y)}" r="${f(n.s)}"/>`; });
      b += `<circle class="m-acc" cx="200" cy="120" r="19"/>`;
      return svg(b, 'mo-network');
    },
    /* 04 digital and forensic: four source lanes on one timeline, video frames and a playhead */
    timeline() {
      const r = rng(3); let b = '';
      const lanes = [44, 92, 140, 188];
      lanes.forEach((y, i) => {
        b += `<line class="m-lane" x1="20" y1="${y}" x2="380" y2="${y}"/>`;
        for (let k = 0; k < 7 + i; k++) { const x = 30 + r() * 340; b += i === 0 ? `<rect class="m-frame" x="${f(x)}" y="${y - 12}" width="22" height="16" rx="1.5"/>` : `<rect class="m-tick" x="${f(x)}" y="${y - 6}" width="3" height="12" rx="1"/>`; }
      });
      for (let x = 20; x <= 380; x += 30) b += `<line class="m-scale" x1="${x}" y1="214" x2="${x}" y2="${x % 90 === 20 ? 222 : 218}"/>`;
      b += `<line class="m-scale" x1="20" y1="214" x2="380" y2="214"/>`;
      b += `<rect class="m-window" x="228" y="24" width="64" height="184" rx="3"/><line class="m-acc" x1="252" y1="18" x2="252" y2="214"/><path class="m-acc-fill" d="M246 12h12l-6 7z"/>`;
      [[252, 92], [252, 140], [252, 188]].forEach(([x, y]) => { b += `<circle class="m-acc-fill" cx="${x}" cy="${y}" r="3.6"/>`; });
      return svg(b, 'mo-timeline');
    },
    /* 05 insurance and financial: linked entities on one side, claim history bars on the other, one flagged */
    ledger() {
      let b = grid(20, 'm-grid faint');
      const E = [{ x: 60, y: 60 }, { x: 150, y: 40 }, { x: 110, y: 130 }, { x: 40, y: 190 }, { x: 180, y: 170 }];
      [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [1, 4]].forEach(([a, c]) => { b += `<line class="${a === 2 && c === 4 ? 'm-suggest' : 'm-edge'}" x1="${E[a].x}" y1="${E[a].y}" x2="${E[c].x}" y2="${E[c].y}"/>`; });
      E.forEach((e, i) => { b += `<rect class="${i === 2 ? 'm-node-acc' : 'm-node'}" x="${e.x - 9}" y="${e.y - 9}" width="18" height="18" rx="3"/>`; });
      const v = [28, 34, 31, 40, 37, 45, 42, 118, 48, 52];
      v.forEach((h, i) => { const x = 222 + i * 16; b += `<rect class="${i === 7 ? 'm-bar-acc' : 'm-bar'}" x="${x}" y="${206 - h}" width="10" height="${h}" rx="1.5"/>`; });
      b += `<line class="m-scale" x1="214" y1="206" x2="384" y2="206"/><path class="m-trend" d="M222 170 L382 148"/>`;
      b += `<circle class="m-acc" cx="339" cy="80" r="13"/><path class="m-acc thin" d="M339 74v7M339 85v.5"/>`;
      return svg(b, 'mo-ledger');
    },
    /* 06 prevention and risk: a district of buildings shaded by assessed risk, with an inspection route */
    risk() {
      const r = rng(19); let b = '';
      const cols = 9, rows = 5, cw = 40, ch = 40;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        if (r() < .18) continue;
        const v = r(), lvl = v > .9 ? 3 : v > .7 ? 2 : v > .4 ? 1 : 0, x = 18 + i * cw, y = 18 + j * ch, s = 26 + r() * 6;
        b += `<rect class="m-risk r${lvl}" x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s * .8)}" rx="2"/>`;
      }
      b += `<path class="m-route" d="M30 222 H130 V110 H250 V60 H350"/><circle class="m-acc-fill" cx="350" cy="60" r="4"/><circle class="m-acc" cx="130" cy="110" r="5"/><circle class="m-acc" cx="250" cy="60" r="5"/>`;
      return svg(b, 'mo-risk');
    },
    /* 07 AI and agentic: case file, an assistant, its checks, and the investigator's gate before the report */
    agent() {
      let b = grid(24, 'm-grid faint');
      b += `<rect class="m-doc" x="26" y="78" width="54" height="70" rx="3"/><rect class="m-doc" x="32" y="72" width="54" height="70" rx="3"/><path class="m-line" d="M42 92h34M42 102h34M42 112h22"/>`;
      b += `<path class="m-acc" d="M150 82l24 14v28l-24 14-24-14V96z"/><circle class="m-acc-fill" cx="150" cy="110" r="5"/>`;
      b += `<rect class="m-doc" x="210" y="70" width="64" height="80" rx="3"/>${[88, 104, 120, 136].map((y, i) => `<path class="${i === 2 ? 'm-acc thin' : 'm-line'}" d="M220 ${y}l4 4 7-8M238 ${y}h28"/>`).join('')}`;
      b += `<path class="m-gate" d="M318 86l24 24-24 24-24-24z"/><circle class="m-gate-dot" cx="318" cy="110" r="5"/>`;
      b += `<rect class="m-doc" x="356" y="84" width="34" height="46" rx="3"/>`;
      b += `<path class="m-flow" d="M88 110H124M176 110H208M276 110H292M344 110H354"/>`;
      b += `<path class="m-line" d="M318 140v34H150v-34" stroke-dasharray="4 4"/>`;
      return svg(b, 'mo-agent');
    }
  };

  window.FAIN_MOTIFS = { draw: name => (MOTIFS[name] ? MOTIFS[name]() : '') };
})();
