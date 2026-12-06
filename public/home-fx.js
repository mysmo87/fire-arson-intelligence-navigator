'use strict';
/* =====================================================================
   HOME STAGE BACKGROUND: THE INCIDENT INTELLIGENCE FIELD
   Follows the approach of the framework's home stage (static layer drawn once per resize,
   a quiet occasional signal, a touch ripple, nothing running in between), with its own
   imagery:
   - a faint survey grid and isotherm-like contour lines around a point of origin, as on a
     thermal survey or a GIS fire-spread view, computed once per resize (marching squares)
     and faded out towards the headline so the text stays clean
   - four numbered evidence markers, as placed on a fire scene
   - the quiet signal: every 4.5 to 7.5 seconds (randomised) a thin scan ring leaves the
     point of origin and briefly lights the contours it crosses; only while the home screen
     is visible, never with reduced motion
   - a scan ring where a visitor touches the background
   The origin marker and its light are positioned in CSS (styles.css, .hm-origin); the centre
   used here must match: 70% / 46% of the stage, mirrored in Arabic.
   ===================================================================== */
(function () {
  const CX = 0.70, CY = 0.46;
  const LEVELS = [0.06, 0.12, 0.19, 0.27, 0.36, 0.46, 0.57, 0.69, 0.82];
  /* marching squares: corner bits tl 8, tr 4, br 2, bl 1; edges T R B L */
  const CASES = { 1: [['L', 'B']], 2: [['B', 'R']], 3: [['L', 'R']], 4: [['T', 'R']], 5: [['L', 'T'], ['B', 'R']], 6: [['T', 'B']], 7: [['L', 'T']],
    8: [['L', 'T']], 9: [['T', 'B']], 10: [['T', 'R'], ['L', 'B']], 11: [['T', 'R']], 12: [['L', 'R']], 13: [['B', 'R']], 14: [['L', 'B']] };
  const MARKERS = [[-0.064, 0.058, 1], [0.092, -0.028, 2], [0.05, -0.105, 3], [-0.118, -0.07, 4]];

  function create({ stage, bg, fx, reduced }) {
    const bx = bg.getContext('2d'), x = fx.getContext('2d');
    let W = 0, H = 0, D = 1, O = { x: 0, y: 0 }, dir = 1, segs = [], rings = [], raf = 0, grain = null;
    const view = stage.closest('.view');

    /* the field: an elongated plume spreading up and away from the origin, a second lobe, a
       small counter-lobe and a sharp peak at the origin, with a little organic variation */
    function field(px, py) {
      const u = (px - O.x) / W * dir, v = (py - O.y) / W;
      const g = (cu, cv, su, sv, rot, amp) => { const du = u - cu, dv = v - cv, c = Math.cos(rot), s = Math.sin(rot), a = du * c + dv * s, b = -du * s + dv * c; return amp * Math.exp(-(a * a) / (2 * su * su) - (b * b) / (2 * sv * sv)); };
      let val = g(0.05, -0.075, 0.16, 0.08, -0.98, 0.62) + g(0.17, -0.2, 0.075, 0.06, -0.4, 0.34) + g(-0.1, 0.03, 0.06, 0.045, 0.3, 0.2) + g(0, 0, 0.022, 0.022, 0, 0.32);
      val += 0.018 * (Math.sin(u * 27 + v * 13) + Math.sin(v * 33 - u * 9 + 1.3) + Math.sin((u + v) * 19 + 2.1));
      return val;
    }
    function buildContours() {
      segs = [];
      const g = W / 150, cols = Math.ceil(W / g) + 1, rows = Math.ceil(H / g) + 1, F = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) F[j * cols + i] = field(i * g, j * g);
      LEVELS.forEach((l, li) => {
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const a = F[j * cols + i], b = F[j * cols + i + 1], c = F[(j + 1) * cols + i + 1], d = F[(j + 1) * cols + i];
          const k = (a > l ? 8 : 0) | (b > l ? 4 : 0) | (c > l ? 2 : 0) | (d > l ? 1 : 0), cs = CASES[k]; if (!cs) continue;
          const X = i * g, Y = j * g, t = (p, q) => (l - p) / (q - p || 1e-6);
          const P = { T: [X + g * t(a, b), Y], R: [X + g, Y + g * t(b, c)], B: [X + g * t(d, c), Y + g], L: [X, Y + g * t(a, d)] };
          for (const [e1, e2] of cs) { const p = P[e1], q = P[e2]; segs.push({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], l: li, d: Math.hypot((p[0] + q[0]) / 2 - O.x, (p[1] + q[1]) / 2 - O.y) }); }
        }
      });
    }
    /* steel blue far from the origin, ember near it */
    const levelColour = (li, a) => { const t = li / (LEVELS.length - 1), r = Math.round(92 + t * 163), gg = Math.round(128 + t * 12 - t * t * 20), b = Math.round(160 - t * 100); return `rgba(${r},${gg},${b},${a})`; };

    function drawBackground() {
      bx.setTransform(D, 0, 0, D, 0, 0);
      const bgG = bx.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, '#080B10'); bgG.addColorStop(.6, '#0B1016'); bgG.addColorStop(1, '#0F141B');
      bx.fillStyle = bgG; bx.fillRect(0, 0, W, H);
      const l = bx.createRadialGradient(O.x, O.y, 0, O.x, O.y, W * 0.42);
      l.addColorStop(0, 'rgba(255,120,50,.11)'); l.addColorStop(.4, 'rgba(255,120,50,.035)'); l.addColorStop(1, 'rgba(255,120,50,0)');
      bx.fillStyle = l; bx.fillRect(0, 0, W, H);
      const cool = bx.createRadialGradient(W * (dir > 0 ? 0.12 : 0.88), H * 1.05, 0, W * (dir > 0 ? 0.12 : 0.88), H * 1.05, W * 0.55);
      cool.addColorStop(0, 'rgba(60,110,160,.08)'); cool.addColorStop(1, 'rgba(60,110,160,0)');
      bx.fillStyle = cool; bx.fillRect(0, 0, W, H);

      // the survey grid and the contours are drawn on their own layer, then faded towards the headline
      const lay = document.createElement('canvas'); lay.width = Math.round(W * D); lay.height = Math.round(H * D);
      const c = lay.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0);
      const step = W / 40; c.lineWidth = Math.max(1, W / 2400);
      for (let k = 0, gx = O.x % step; gx < W; gx += step, k++) { c.strokeStyle = `rgba(150,180,210,${Math.round((gx - O.x) / step) % 5 === 0 ? .075 : .035})`; c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
      for (let gy = O.y % step; gy < H; gy += step) { c.strokeStyle = `rgba(150,180,210,${Math.round((gy - O.y) / step) % 5 === 0 ? .075 : .035})`; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }
      c.lineWidth = Math.max(1, W / 1700); c.lineJoin = 'round'; c.lineCap = 'round';
      LEVELS.forEach((_, li) => {
        c.beginPath(); for (const s of segs) if (s.l === li) { c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); }
        c.strokeStyle = levelColour(li, 0.16 + li * 0.045); c.stroke();
      });
      // evidence markers
      const ms = W * 0.0075; c.font = `600 ${Math.round(ms * 1.05)}px Inter, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const [mu, mv, n] of MARKERS) {
        const mx = O.x + mu * W * dir, my = O.y + mv * W;
        c.beginPath(); c.moveTo(mx, my - ms * 1.15); c.lineTo(mx + ms, my + ms * .7); c.lineTo(mx - ms, my + ms * .7); c.closePath();
        c.fillStyle = 'rgba(255,190,90,.14)'; c.fill(); c.strokeStyle = 'rgba(255,190,90,.62)'; c.lineWidth = Math.max(1, W / 1500); c.stroke();
        c.fillStyle = 'rgba(255,214,150,.9)'; c.fillText(String(n), mx, my + ms * .12);
      }
      // fade: strongest around the origin, gone towards the headline side
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in';
      const rad = c.createRadialGradient(O.x * D, O.y * D, 0, O.x * D, O.y * D, W * D * 0.5);
      rad.addColorStop(0, 'rgba(0,0,0,1)'); rad.addColorStop(.55, 'rgba(0,0,0,.85)'); rad.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rad; c.fillRect(0, 0, lay.width, lay.height);
      const lin = c.createLinearGradient(dir > 0 ? W * D * 0.3 : W * D * 0.7, 0, dir > 0 ? W * D * 0.52 : W * D * 0.48, 0);
      lin.addColorStop(0, 'rgba(0,0,0,0)'); lin.addColorStop(1, 'rgba(0,0,0,1)');
      c.fillStyle = lin; c.fillRect(0, 0, lay.width, lay.height);
      bx.save(); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(lay, 0, 0); bx.restore();

      // a very fine grain keeps the dark field from banding
      if (!grain) {
        const g2 = document.createElement('canvas'); g2.width = g2.height = 160; const gx = g2.getContext('2d'), img = gx.createImageData(160, 160);
        for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
        gx.putImageData(img, 0, 0); grain = g2;
      }
      bx.save(); bx.globalAlpha = 0.02; bx.globalCompositeOperation = 'overlay'; bx.fillStyle = bx.createPattern(grain, 'repeat'); bx.fillRect(0, 0, W, H); bx.restore();
    }

    /* the scan rings: a thin circle that lights the contour lines it crosses, then fades */
    function draw(now) {
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      rings = rings.filter(r => now - r.t0 < r.dur);
      x.lineCap = 'round';
      for (const r of rings) {
        /* a ring created after this frame's timestamp starts at zero, never at a negative radius */
        const p = Math.max(0, (now - r.t0) / r.dur), rad =r.reach * (1 - Math.pow(1 - p, 2)), fade = Math.sin(Math.min(1, p * 1.15) * Math.PI) * r.amp, band = W * 0.012;
        x.beginPath(); x.arc(r.x, r.y, rad, 0, Math.PI * 2); x.strokeStyle = `rgba(255,150,80,${(0.22 * fade).toFixed(3)})`; x.lineWidth = Math.max(1, W / 1600); x.stroke();
        x.beginPath();
        for (const s of segs) { const d = r.origin ? s.d : Math.hypot((s.x1 + s.x2) / 2 - r.x, (s.y1 + s.y2) / 2 - r.y); if (Math.abs(d - rad) < band) { x.moveTo(s.x1, s.y1); x.lineTo(s.x2, s.y2); } }
        x.strokeStyle = `rgba(255,170,100,${(0.55 * fade).toFixed(3)})`; x.lineWidth = Math.max(1.2, W / 1200); x.stroke();
      }
    }
    function frame(now) { raf = 0; if (document.hidden) { rings = []; draw(now); return; } draw(now); if (rings.length) raf = requestAnimationFrame(frame); }
    function start() { if (!raf) raf = requestAnimationFrame(frame); }

    function layout() {
      const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
      D = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
      for (const c of [bg, fx]) { c.width = Math.round(W * D); c.height = Math.round(H * D); }
      dir = document.documentElement.dir === 'rtl' ? -1 : 1;
      O = { x: W * (dir > 0 ? CX : 1 - CX), y: H * CY };
      buildContours(); drawBackground(); rings = []; draw(performance.now());
    }

    const homeVisible = () => !document.hidden && (!view || view.classList.contains('active'));
    function signal() {
      setTimeout(signal, 4500 + Math.random() * 3000);
      if (!homeVisible() || !segs.length || rings.length) return;
      rings.push({ x: O.x, y: O.y, origin: true, t0: performance.now(), reach: W * 0.34, dur: 2800, amp: 0.9 });
      start();
    }
    if (!reduced) setTimeout(signal, 1600 + Math.random() * 1200);

    stage.addEventListener('pointerdown', e => {
      if (reduced || e.target.closest('button, a, input')) return;
      const r = stage.getBoundingClientRect();
      rings.push({ x: e.clientX - r.left, y: e.clientY - r.top, origin: false, t0: performance.now(), reach: W * 0.16, dur: 1400, amp: 1 });
      start();
    });
    new ResizeObserver(layout).observe(stage);
    return { layout };
  }

  window.FAIN_HOMEFX = { create };
})();
