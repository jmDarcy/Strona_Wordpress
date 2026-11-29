/* Atlas portals: procedural compositions for eight disciplines.
   Each portal = canvas (motif, 1200x860) + SVG overlay (frame, initial, text, ornaments, hover layer). */
const PW = 1200, PH = 860;
const TAU = Math.PI * 2;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }

/* fade the motif toward the text column */
function fadeSide(ctx, ground, side, from, to) {
  const g = side === 'right' ? ctx.createLinearGradient(from, 0, to, 0) : ctx.createLinearGradient(PW - from, 0, PW - to, 0);
  g.addColorStop(0, rgba(ground, 1)); g.addColorStop(1, rgba(ground, 0));
  ctx.fillStyle = g;
  if (side === 'right') ctx.fillRect(0, 0, to, PH); else ctx.fillRect(PW - to, 0, to, PH);
}
function vignette(ctx, ground, cx, cy, r0, r1, a) {
  const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  g.addColorStop(0, rgba(ground, 0)); g.addColorStop(1, rgba(ground, a));
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
}

/* ------------------------------------------------------------------ motifs */
const MOTIF = {
  /* I.1 Analysis: enhanced phase portrait of f(z) = (z^3 - 1) / (z^2 + 0.36) */
  analiza(ctx, P) {
    const img = ctx.createImageData(PW, PH), d = img.data;
    const A = hex(P.c1), B = hex(P.c3), G = hex(P.ground);
    const x0 = 470, sc = 300, cx = 820, cy = 430;
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const x = (px - cx) / sc, y = (cy - py) / sc;
      // numerator z^3 - 1
      const x2 = x * x - y * y, y2 = 2 * x * y;
      const nr = x2 * x - y2 * y - 1, ni = x2 * y + y2 * x;
      const dr = x2 + 0.36, di = y2;
      const den = dr * dr + di * di;
      const fr = (nr * dr + ni * di) / den, fi = (ni * dr - nr * di) / den;
      const ph = (Math.atan2(fi, fr) / TAU + 1) % 1;
      const mod = Math.log2(Math.hypot(fr, fi) + 1e-12);
      const band = mod - Math.floor(mod);                 // modulus contours
      const sect = (ph * 12) % 1;                          // isochromatic lines every 30 deg
      const t = 0.5 + 0.5 * Math.cos(TAU * ph);
      let c = mixc(A, B, t * t);
      const shade = 0.55 + 0.45 * Math.pow(band, 0.7);
      const iso = Math.min(1, Math.min(sect, 1 - sect) * 22);
      const k = shade * (0.72 + 0.28 * iso) * 0.66;
      const o = (py * PW + px) * 4;
      d[o] = G[0] + (c[0] - G[0]) * k; d[o + 1] = G[1] + (c[1] - G[1]) * k; d[o + 2] = G[2] + (c[2] - G[2]) * k; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    fadeSide(ctx, G, 'right', 330, 620);
    vignette(ctx, G, 820, 430, 300, 640, 0.75);
    return { pole: [cx, cy - 0.6 * sc], sc, cx, cy };
  },

  /* I.3 Computer science: Rule 110, a universal one-dimensional automaton */
  informatyka(ctx, P) {
    const G = hex(P.ground), C = hex(P.c1), Bn = hex(P.c3);
    ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
    const cell = 7, cols = Math.ceil(PW / cell), rows = Math.ceil(PH / cell);
    const r = rng(110); let row = new Uint8Array(cols);
    for (let i = 0; i < cols; i++) row[i] = r() < 0.5 ? 1 : 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) if (row[x]) {
        const t = y / rows;
        ctx.fillStyle = rgba(mixc(Bn, C, Math.min(1, t * 1.4)), 0.55 - 0.25 * t);
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      }
      const nx = new Uint8Array(cols);
      for (let x = 0; x < cols; x++) { const p = (row[(x + cols - 1) % cols] << 2) | (row[x] << 1) | row[(x + 1) % cols]; nx[x] = (110 >> p) & 1; }
      row = nx;
    }
    fadeSide(ctx, G, 'right', 380, 680);
    vignette(ctx, G, 820, 430, 280, 700, 0.7);
  },

  /* II.1 Probability: a sheaf of random walks, endpoints histogram against the Gaussian */
  prob(ctx, P) {
    const G = hex(P.ground);
    ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
    const r = rng(7), x0 = 500, x1 = 1040, y0 = 430, n = 220, steps = 260, sig = 13.2;
    const ends = [];
    ctx.lineWidth = 0.8;
    for (let k = 0; k < n; k++) {
      let y = y0; ctx.beginPath(); ctx.moveTo(x0, y);
      for (let s = 1; s <= steps; s++) { y += gauss(r) * sig / Math.sqrt(steps / 60); ctx.lineTo(x0 + (x1 - x0) * s / steps, y); }
      ends.push(y);
      ctx.strokeStyle = rgba(hex(P.c3), 0.13); ctx.stroke();
    }
    // envelope +-2 sigma sqrt(t)
    const sT = sig * Math.sqrt(60);  // sd at time 1
    ctx.setLineDash([4, 6]); ctx.strokeStyle = rgba(hex(P.c2), 0.7); ctx.lineWidth = 1.2;
    for (const sgn of [1, -1]) { ctx.beginPath(); for (let s = 0; s <= 100; s++) { const t = s / 100; ctx.lineTo(x0 + (x1 - x0) * t, y0 + sgn * 2 * sT * Math.sqrt(t)); } ctx.stroke(); }
    ctx.setLineDash([]);
    // histogram of endpoints (horizontal bars)
    const bin = 16, hist = {};
    for (const e of ends) { const b = Math.floor((e - y0) / bin); hist[b] = (hist[b] || 0) + 1; }
    for (const b in hist) { const w = hist[b] * 4.2; ctx.fillStyle = rgba(hex(P.c4), 0.55); ctx.fillRect(x1 + 8, y0 + b * bin + 1, w, bin - 2); }
    // theoretical density
    ctx.strokeStyle = rgba(hex(P.c3), 0.95); ctx.lineWidth = 1.6; ctx.beginPath();
    for (let yy = -3.4 * sT; yy <= 3.4 * sT; yy += 2) { const dens = Math.exp(-yy * yy / (2 * sT * sT)) / (sT * Math.sqrt(TAU)); ctx.lineTo(x1 + 8 + dens * n * bin * 4.2, y0 + yy); }
    ctx.stroke();
    fadeSide(ctx, G, 'right', 360, 520);
  },

  /* II.2 Dynamics: pendulum phase portrait, level sets of H = p^2/2 - cos(theta) */
  dyn(ctx, P) {
    const G = hex(P.ground);
    ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
    const cx = 780, cy = 430, sx = 118, sy = 118;
    const X = th => cx + th * sx, Y = p => cy - p * sy;
    const levels = [];
    for (let H = -0.95; H < 1; H += 0.12) levels.push(H);
    for (let H = 1.18; H < 4.6; H += 0.32) levels.push(H);
    for (const H of levels) {
      const closed = H < 1, a = closed ? Math.acos(-H) : Math.PI * 1.75;
      for (const sgn of [1, -1]) {
        ctx.beginPath(); let first = true;
        for (let s = 0; s <= 400; s++) {
          const th = closed ? -a + 2 * a * s / 400 : -a + 2 * a * s / 400;
          const q = 2 * (H + Math.cos(th)); if (q < 0) continue;
          const p = sgn * Math.sqrt(q);
          const xx = X(th), yy = Y(p); if (first) { ctx.moveTo(xx, yy); first = false; } else ctx.lineTo(xx, yy);
        }
        ctx.strokeStyle = rgba(hex(closed ? P.c2 : P.c1), closed ? 0.55 : 0.45);
        ctx.lineWidth = closed ? 1.1 : 1; ctx.stroke();
      }
    }
    // separatrix
    ctx.strokeStyle = rgba(hex(P.c4), 0.95); ctx.lineWidth = 1.8;
    for (const sgn of [1, -1]) { ctx.beginPath(); for (let s = 0; s <= 400; s++) { const th = -Math.PI * 1.75 + 3.5 * Math.PI * s / 400; const p = sgn * 2 * Math.abs(Math.cos(th / 2)); s ? ctx.lineTo(X(th), Y(p)) : ctx.moveTo(X(th), Y(p)); } ctx.stroke(); }
    // small flow arrows
    ctx.fillStyle = rgba(hex(P.c3), 0.6);
    for (let th = -5; th <= 5; th += 0.62) for (let p = -2.6; p <= 2.6; p += 0.62) {
      const u = p, v = -Math.sin(th), m = Math.hypot(u, v) || 1, xx = X(th), yy = Y(p);
      if (xx < 440 || xx > 1170) continue;
      ctx.save(); ctx.translate(xx, yy); ctx.rotate(Math.atan2(-v, u));
      ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-3, 2.2); ctx.lineTo(-3, -2.2); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    fadeSide(ctx, G, 'right', 330, 560);
    vignette(ctx, G, 780, 430, 320, 680, 0.7);
    return { X, Y };
  },

  /* III.1 Financial & actuarial: Lexis diagram with Gompertz-Makeham cohort lines */
  fin(ctx, P) {
    const G = hex(P.ground), Au = hex(P.c3), Ox = hex(P.c4);
    ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
    const x0 = 540, x1 = 1120, y0 = 740, y1 = 250, yrs = 120, ages = 105;
    const X = t => x0 + (x1 - x0) * t / yrs, Y = a => y0 - (y0 - y1) * a / ages;
    ctx.strokeStyle = rgba(Au, 0.12); ctx.lineWidth = 1;
    for (let t = 0; t <= yrs; t += 10) { ctx.beginPath(); ctx.moveTo(X(t), Y(0)); ctx.lineTo(X(t), Y(ages)); ctx.stroke(); }
    for (let a = 0; a <= ages; a += 10) { ctx.beginPath(); ctx.moveTo(X(0), Y(a)); ctx.lineTo(X(yrs), Y(a)); ctx.stroke(); }
    // period-dependent Gompertz-Makeham hazard: mortality improves with calendar time
    const c = 1.1, mu = (x, t) => 0.012 * Math.exp(-0.05 * t) + 0.0004 + 0.00012 * Math.exp(-0.012 * t) * Math.pow(c, x);
    const iso = { 0.9: [], 0.5: [], 0.1: [] };
    for (let b = -105; b < yrs; b += 5) {
      const hi = b === 30; let l = 1; const hit = { 0.9: 0, 0.5: 0, 0.1: 0 };
      for (let a = 0; a < ages; a += 0.5) {
        const t = b + a; l *= Math.exp(-mu(a, t) * 0.5); if (l < 0.003) break;
        for (const q of [0.9, 0.5, 0.1]) if (!hit[q] && l < q) { hit[q] = 1; if (t >= 0 && t <= yrs) iso[q].push([t, a]); }
        if (t < 0 || t > yrs) continue;
        ctx.strokeStyle = rgba(hi ? [255, 236, 190] : mixc(Ox, Au, Math.pow(l, 0.6)), (hi ? 0.45 : 0.1) + 0.7 * l);
        ctx.lineWidth = (hi ? 1 : 0.3) + 2.6 * l;
        ctx.beginPath(); ctx.moveTo(X(t), Y(a)); ctx.lineTo(X(t + 0.5), Y(a + 0.5)); ctx.stroke();
      }
    }
    ctx.lineWidth = 1.6; ctx.font = '14px "IBM Plex Mono", monospace';
    for (const q of [0.9, 0.5, 0.1]) {
      const pts = iso[q].sort((u, v) => u[0] - v[0]); if (pts.length < 2) continue;
      ctx.strokeStyle = rgba(Ox, 0.95); ctx.setLineDash([6, 5]); ctx.beginPath();
      pts.forEach(([t, a], i) => i ? ctx.lineTo(X(t), Y(a)) : ctx.moveTo(X(t), Y(a))); ctx.stroke(); ctx.setLineDash([]);
      const [tl, al] = pts[pts.length - 1]; ctx.fillStyle = rgba([240, 200, 190], 0.95); ctx.fillText(`l = ${q}`, X(tl) - 64, Y(al) - 8);
    }
    ctx.fillStyle = rgba(Au, 0.7);
    ctx.fillText('wiek', X(0) - 4 - 36, Y(ages) + 4); ctx.fillText('czas kalendarzowy', X(yrs) - 150, Y(0) + 22);
    fadeSide(ctx, G, 'right', 330, 470);
    return { X, Y };
  },

  /* III.2 Economics: Edgeworth box with Cobb-Douglas agents */
  econ(ctx, P) {
    const G = hex(P.ground);
    ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
    return null; // drawn in SVG (line art)
  },

  /* III.3 ML: two spirals and the decision function level sets */
  ml(ctx, P) {
    const G = hex(P.ground), Gr = hex(P.c1), Vi = hex(P.c2);
    const img = ctx.createImageData(PW, PH), d = img.data;
    const cx = 800, cy = 430, sc = 52, k = 1.0;
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const x = (px - cx) / sc, y = (cy - py) / sc, rr = Math.hypot(x, y), th = Math.atan2(y, x);
      const f = Math.sin(th - rr * k);                          // ideal two-spiral discriminant
      const band = 0.5 + 0.5 * Math.cos(f * 9);                 // op-art level sets
      const c = f > 0 ? Gr : Vi, edge = Math.max(0, 1 - Math.abs(f) * 14);
      const fall = Math.exp(-Math.max(0, rr - 4.5) * 0.6);
      const kk = (0.08 + 0.12 * band) * fall + edge * 0.5 * fall;
      const o = (py * PW + px) * 4;
      d[o] = G[0] + (c[0] - G[0]) * kk + edge * 120 * fall; d[o + 1] = G[1] + (c[1] - G[1]) * kk + edge * 120 * fall; d[o + 2] = G[2] + (c[2] - G[2]) * kk + edge * 120 * fall; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    fadeSide(ctx, G, 'right', 330, 560);
    return { cx, cy, sc };
  },

  algebra(ctx, P) { ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH); return null; }
};

/* ------------------------------------------------------------- SVG pieces */
function frame(P, band) {
  return `<rect x="14" y="14" width="${PW - 28}" height="${PH - 28}" fill="none" stroke="${P.frame}" stroke-width="2"/>
  <rect x="34" y="34" width="${PW - 68}" height="${PH - 68}" fill="none" stroke="${P.frame}" stroke-opacity=".55" stroke-width="1"/>
  ${band}`;
}
function corners(svg) { // svg: ornament drawn for top-left corner centred at (24,24)
  return [[24, 24, 0], [PW - 24, 24, 90], [PW - 24, PH - 24, 180], [24, PH - 24, 270]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${svg}</g>`).join('');
}
function bandAlong(fn, step) { // repeating element along the four edges at offset 24
  let s = '';
  for (let x = 60; x <= PW - 60; x += step) { s += fn(x, 24, 0); s += fn(x, PH - 24, 0); }
  for (let y = 60; y <= PH - 60; y += step) { s += fn(24, y, 90); s += fn(PW - 24, y, 90); }
  return s;
}
function textBlock(D, P, x) {
  const t = D.title.map((l, i) => `<text x="${x}" y="${336 + i * 46}" class="pt" fill="${P.ink}">${esc(l)}</text>`).join('');
  const yE = 336 + (D.title.length - 1) * 46 + 14;
  const sub = D.subs.map((l, i) => `<text x="${x}" y="${yE + 66 + i * 29}" class="ps" fill="${P.ink}" fill-opacity=".78">${esc(l)}</text>`).join('');
  return `<text x="${x}" y="122" class="pn" fill="${P.accent}">${esc(D.n)}</text>
  ${t}<text x="${x}" y="${yE + 20}" class="pe" fill="${P.accent}">${esc(D.epithet)}</text>
  <line x1="${x}" x2="${x + 300}" y1="${yE + 40}" y2="${yE + 40}" stroke="${P.frame}" stroke-opacity=".6"/>
  ${sub}`;
}
function initialBox(D, P, x, y, inner) {
  return `<g transform="translate(${x} ${y})">
    <rect width="140" height="140" fill="${P.ground}" stroke="${P.frame}" stroke-width="1.5"/>
    <rect x="6" y="6" width="128" height="128" fill="none" stroke="${P.accent}" stroke-opacity=".5"/>
    <clipPath id="clip-${D.id}"><rect x="6" y="6" width="128" height="128"/></clipPath><g clip-path="url(#clip-${D.id})">${inner}</g>
    <text x="70" y="112" text-anchor="middle" class="pi" fill="${P.accent2 || P.accent}">${esc(D.initial)}</text>
  </g>`;
}
const GLYPHS = {
  def: '<rect x="-7" y="-7" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  proof: '<rect x="-6" y="-6" width="12" height="12" fill="currentColor"/>',
  intu: '<circle r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><circle r="2.4" fill="currentColor"/>',
  lean: '<path d="M-6 -8V8M-6 0H8" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  comp: '<path d="M-7 8L0 -8M0 0L7 8" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  emp: '<circle cx="-5" cy="4" r="2" fill="currentColor"/><circle cx="0" cy="-4" r="2" fill="currentColor"/><circle cx="5" cy="3" r="2" fill="currentColor"/>'
};
function glyphRow(D, P, x, y) {
  return `<g transform="translate(${x} ${y})" style="color:${P.frame}">${D.persp.map((g, i) => `<g transform="translate(${i * 34} 0)" opacity="${D.strong && D.strong.includes(g) ? 1 : .45}">${GLYPHS[g]}</g>`).join('')}</g>`;
}

/* --- discipline-specific SVG layers (ornaments + hover) --- */
const LAYERS = {
  analiza(D, P, m) {
    let ruler = '';
    for (let i = 1; i < 128; i++) { let v = i, k = 0; while (v % 2 === 0) { v /= 2; k++; } const x = 470 + i * 5.2, h = 4 + k * 4.2; ruler += `<line x1="${x}" x2="${x}" y1="${PH - 48}" y2="${PH - 48 - h}" stroke="${P.accent}" stroke-opacity="${.35 + k * .09}"/>`; }
    const [px, py] = m.pole;
    const spiral = (() => { let s = 'M', z = [62, 0]; for (let n = 0; n < 40; n++) { const a = n * 0.55, r = 62 * Math.pow(0.9, n); s += `${(70 + r * Math.cos(a)).toFixed(1)} ${(70 + r * Math.sin(a)).toFixed(1)}L`; } return s.slice(0, -1); })();
    const eps = `<path d="M-4 18V-4H18" fill="none" stroke="${P.accent}" stroke-width="1.5"/><text x="6" y="16" class="pm" fill="${P.accent}">ε</text>`;
    return {
      orn: frame(P, ruler) + corners(eps) + initialBox(D, P, 70, 150, `<path d="${spiral}" fill="none" stroke="${P.c1b}" stroke-width="1.4" opacity=".9"/>`) +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">f(z) = (z³ − 1) / (z² + 0.36) · fazy i moduł</text>`,
      hov: `<g class="hv-spin" style="transform-origin:${px}px ${py}px"><circle cx="${px}" cy="${py}" r="58" fill="none" stroke="${P.accent}" stroke-width="1.5" stroke-dasharray="6 8"/><path d="M${px + 58} ${py - 8}l6 12l7 -12z" fill="${P.accent}"/></g>
        <text x="${px + 70}" y="${py - 66}" class="pm hv-show" fill="${P.accent}">∮ f(z) dz = 2πi · Res</text>`
    };
  },
  algebra(D, P) {
    // hexagonal lattice with 12-fold rosettes; fundamental domain in gold
    const cx = 800, cy = 430, a = 118, h = a * Math.sqrt(3) / 2;
    let pat = '';
    const pts = [];
    for (let j = -8; j <= 8; j++) for (let i = -10; i <= 10; i++) { const x = cx + (i + j / 2) * a, y = cy + j * h; if (Math.hypot(x - cx, y - cy) < 760 && x > -40) pts.push([x, y]); }
    const star = (x, y) => { let s = ''; const r = a * 0.5; for (let k = 0; k < 12; k++) { const t1 = k * TAU / 12, t2 = (k + 5) * TAU / 12; s += `M${(x + r * Math.cos(t1)).toFixed(1)} ${(y + r * Math.sin(t1)).toFixed(1)}L${(x + r * Math.cos(t2)).toFixed(1)} ${(y + r * Math.sin(t2)).toFixed(1)}`; } return s; };
    const hexa = (x, y) => { let s = 'M'; for (let k = 0; k < 6; k++) { const t = k * TAU / 6 + TAU / 12, r = a / Math.sqrt(3); s += `${(x + r * Math.cos(t)).toFixed(1)} ${(y + r * Math.sin(t)).toFixed(1)}L`; } return s.slice(0, -1) + 'Z'; };
    let d1 = '', d2 = '';
    for (const [x, y] of pts) { d1 += star(x, y); d2 += hexa(x, y); }
    pat = `<path d="${d2}" fill="none" stroke="${P.c1}" stroke-width="1.2" stroke-opacity=".55"/><path d="${d1}" fill="none" stroke="${P.c2}" stroke-width="1.1" stroke-opacity=".75"/>`;
    // fundamental domain of p6m: triangle (centre, edge midpoint, vertex of the hexagon)
    const r = a / Math.sqrt(3), v = [cx + r * Math.cos(TAU / 12), cy + r * Math.sin(TAU / 12)], mdp = [cx + a / 2, cy];
    const fd = `<path d="M${cx} ${cy}L${mdp[0]} ${mdp[1]}L${v[0].toFixed(1)} ${v[1].toFixed(1)}Z" fill="${P.accent}" fill-opacity=".55" stroke="${P.accent}"/>`;
    // Cayley table of D3 in the margin
    const D3 = [[0,1,2,3,4,5],[1,2,0,4,5,3],[2,0,1,5,3,4],[3,5,4,0,2,1],[4,3,5,1,0,2],[5,4,3,2,1,0]];
    const tones = [P.c1, P.c2, P.accent, P.c4, P.ink, P.c1b];
    let cay = ''; D3.forEach((row, i) => row.forEach((e, j) => { cay += `<rect x="${70 + j * 17}" y="${PH - 168 + i * 17}" width="15" height="15" fill="${tones[e]}" fill-opacity="${e === 0 ? .9 : .45}"/>`; }));
    const ros = `<g>${[0,1,2,3,4,5].map(k => `<path d="M0 0L${(15 * Math.cos(k * TAU / 6)).toFixed(1)} ${(15 * Math.sin(k * TAU / 6)).toFixed(1)}" stroke="${P.accent}" stroke-width="1.3"/>`).join('')}<circle r="3" fill="${P.accent}"/></g>`;
    let dots = ''; for (let x = 60; x < PW - 40; x += 14) { dots += `<circle cx="${x}" cy="24" r="1.4" fill="${P.frame}"/><circle cx="${x + 7}" cy="${PH - 24}" r="1.4" fill="${P.frame}"/>`; }
    return {
      bg: `<defs><linearGradient id="fadeA" x1="0" x2="1"><stop offset="0" stop-color="${P.ground}"/><stop offset="1" stop-color="${P.ground}" stop-opacity="0"/></linearGradient></defs>
        <g class="hv-rot" style="transform-origin:${cx}px ${cy}px">${pat}${fd}</g>
        <rect x="0" y="0" width="600" height="${PH}" fill="url(#fadeA)"/>`,
      orn: frame(P, dots) + corners(`<g transform="translate(14 14)">${ros}</g>`) +
        initialBox(D, P, 70, 150, `<path d="${star(70, 70).replace(/([0-9.]+) ([0-9.]+)/g, (m0, x, y) => `${(70 + (x - 70) * 1.7).toFixed(1)} ${(70 + (y - 70) * 1.7).toFixed(1)}`)}" stroke="${P.c2}" stroke-width="1" fill="none" opacity=".7"/>`) +
        cay + `<text x="186" y="${PH - 66}" class="pm" fill="${P.ink}" fill-opacity=".6">tabliczka Cayleya grupy D₃</text>` +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">grupa tapetowa p6m · złota dziedzina podstawowa</text>`,
      hov: ''
    };
  },
  informatyka(D, P) {
    // DFA for binary numbers divisible by 3 (states = remainder)
    const st = [[880, 330], [1010, 450], [880, 570]];
    const ed = [[0, 0, '0'], [0, 1, '1'], [1, 0, '1'], [1, 2, '0'], [2, 1, '0'], [2, 2, '1']];
    let g = `<g transform="translate(-20 0)">`;
    st.forEach(([x, y], i) => { g += `<circle cx="${x}" cy="${y}" r="34" fill="${P.ground}" stroke="${P.c3}" stroke-width="1.6"/>${i === 0 ? `<circle cx="${x}" cy="${y}" r="28" fill="none" stroke="${P.c3}"/>` : ''}<text x="${x}" y="${y + 9}" text-anchor="middle" class="pm2" fill="${P.c3}">q${i}</text>`; });
    for (const [a, b, l] of ed) {
      if (a === b) { const [x, y] = st[a]; g += `<path d="M${x - 14} ${y - 31}C${x - 50} ${y - 95} ${x + 50} ${y - 95} ${x + 14} ${y - 31}" fill="none" stroke="${P.c1}" stroke-width="1.4" ${a === 2 ? `transform="rotate(180 ${x} ${y})"` : ''}/><text x="${x}" y="${a === 2 ? y + 92 : y - 76}" text-anchor="middle" class="pm" fill="${P.c1}">${l}</text>`; continue; }
      const [x1, y1] = st[a], [x2, y2] = st[b]; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny); const bx = mx + nx / L * 26, by = my + ny / L * 26;
      g += `<path d="M${x1} ${y1}Q${bx} ${by} ${x2} ${y2}" fill="none" stroke="${P.c1}" stroke-width="1.3" stroke-opacity=".9"/><text x="${bx}" y="${by}" text-anchor="middle" class="pm" fill="${P.c1}">${l}</text>`;
    }
    g += `<rect x="760" y="250" width="300" height="400" fill="none"/></g>`;
    let holes = ''; for (let x = 58; x < PW - 50; x += 12) { const on = ((x * 7) % 5) < 2; holes += `<rect x="${x}" y="20" width="6" height="9" rx="1.5" fill="${on ? P.c1 : 'none'}" stroke="${P.frame}" stroke-opacity=".5"/><rect x="${x}" y="${PH - 29}" width="6" height="9" rx="1.5" fill="${on ? 'none' : P.c1}" fill-opacity=".7" stroke="${P.frame}" stroke-opacity=".5"/>`; }
    const turn = `<path d="M2 -6V18M2 6H18" stroke="${P.c1}" stroke-width="2" fill="none"/>`;
    let card = ''; for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) if ((i * 3 + j * 5) % 7 < 3) card += `<rect x="${22 + i * 13}" y="${18 + j * 12}" width="6" height="8" rx="1" fill="${P.c3}" fill-opacity=".55"/>`;
    return {
      bg: `<g opacity=".95">${g}</g>`,
      orn: frame(P, holes) + corners(turn) + initialBox(D, P, 70, 150, card) +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">reguła 110 · automat q₀q₁q₂ rozpoznaje liczby podzielne przez 3</text>` +
        `<text x="${PW / 2}" y="${PH - 44}" text-anchor="middle" class="pm" fill="${P.c1}" fill-opacity=".8">λf.λx. f (f x)</text>`,
      hov: `<g class="hv-scan"><rect x="40" y="40" width="${PW - 80}" height="3" fill="${P.c1}"/><rect x="40" y="16" width="${PW - 80}" height="24" fill="${P.c1}" fill-opacity=".08"/></g>`
    };
  },
  prob(D, P) {
    let peg = ''; for (let x = 60; x < PW - 40; x += 16) { peg += `<circle cx="${x}" cy="20" r="1.6" fill="${P.frame}"/><circle cx="${x + 8}" cy="28" r="1.6" fill="${P.frame}"/><circle cx="${x}" cy="${PH - 28}" r="1.6" fill="${P.frame}"/><circle cx="${x + 8}" cy="${PH - 20}" r="1.6" fill="${P.frame}"/>`; }
    let pas = ''; for (let n = 0; n < 8; n++) { let c = 1; for (let k = 0; k <= n; k++) { if (c % 2) pas += `<circle cx="${(k - n / 2) * 4.2 + 14}" cy="${n * 3.6 - 4}" r="1.5" fill="${P.c3}"/>`; c = c * (n - k) / (k + 1); } }
    const bell = (() => { let s = 'M10 118'; for (let i = 0; i <= 60; i++) { const x = -3 + 6 * i / 60; s += `L${(10 + i * 2).toFixed(1)} ${(118 - 92 * Math.exp(-x * x / 2)).toFixed(1)}`; } return s; })();
    // highlighted path for hover (seeded)
    const r = rng(42); let path = 'M500 430', y = 430; for (let s = 1; s <= 130; s++) { y += gauss(r) * 13.2 / Math.sqrt(130 / 60) * 1.0; path += `L${(500 + 540 * s / 130).toFixed(1)} ${y.toFixed(1)}`; }
    return {
      orn: frame(P, peg) + corners(pas) + initialBox(D, P, 70, 150, `<path d="${bell}" fill="none" stroke="${P.c2}" stroke-width="1.6"/>`) +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">220 błądzeń losowych · histogram końców wobec gęstości N(0, t)</text>`,
      hov: `<path class="hv-draw" d="${path}" fill="none" stroke="${P.c4}" stroke-width="2.2" pathLength="1"/>`
    };
  },
  dyn(D, P, m) {
    const { X, Y } = m;
    // closed orbit for the travelling bob (H = 0.2)
    const H = 0.2, a = Math.acos(-H); let orbit = '';
    for (let s = 0; s <= 120; s++) { const th = -a + 2 * a * s / 120; orbit += `${s ? 'L' : 'M'}${X(th).toFixed(1)} ${Y(Math.sqrt(Math.max(0, 2 * (H + Math.cos(th))))).toFixed(1)}`; }
    for (let s = 120; s >= 0; s--) { const th = -a + 2 * a * s / 120; orbit += `L${X(th).toFixed(1)} ${Y(-Math.sqrt(Math.max(0, 2 * (H + Math.cos(th))))).toFixed(1)}`; }
    orbit += 'Z';
    // Lorenz miniature for the initial box
    let lx = 1, ly = 1, lz = 1, lor = 'M'; for (let i = 0; i < 2600; i++) { const dt = 0.006; const dx = 10 * (ly - lx), dy = lx * (28 - lz) - ly, dz = lx * ly - 8 / 3 * lz; lx += dx * dt; ly += dy * dt; lz += dz * dt; if (i > 100) lor += `${(70 + lx * 2.4).toFixed(1)} ${(128 - lz * 2.1).toFixed(1)}L`; }
    let hatch = ''; for (let x = 50; x < PW - 30; x += 10) hatch += `<line x1="${x}" y1="18" x2="${x + 10}" y2="30" stroke="${P.frame}" stroke-opacity=".5"/><line x1="${x}" y1="${PH - 30}" x2="${x + 10}" y2="${PH - 18}" stroke="${P.frame}" stroke-opacity=".5"/>`;
    // Euler polyline vs exact circle (margin)
    let eu = 'M', ex = 1, ey = 0; for (let i = 0; i < 26; i++) { eu += `${(190 + ex * 40).toFixed(1)} ${(PH - 120 - ey * 40).toFixed(1)}L`; const nx = ex - 0.3 * ey, ny = ey + 0.3 * ex; ex = nx; ey = ny; if (Math.hypot(ex, ey) > 2.2) break; }
    const spir = `<circle cx="14" cy="14" r="7" fill="none" stroke="${P.c2}"/><circle cx="14" cy="14" r="2" fill="${P.c4}"/>`;
    return {
      orn: frame(P, hatch) + corners(spir) + initialBox(D, P, 70, 150, `<path d="${lor.slice(0, -1)}" fill="none" stroke="${P.c2}" stroke-width=".6" opacity=".8"/>`) +
        `<circle cx="190" cy="${PH - 120}" r="40" fill="none" stroke="${P.c3}" stroke-opacity=".6" stroke-dasharray="3 4"/><path d="${eu.slice(0, -1)}" fill="none" stroke="${P.c4}" stroke-width="1.2"/>` +
        `<text x="250" y="${PH - 150}" class="pm" fill="${P.ink}" fill-opacity=".6">metoda Eulera ucieka</text><text x="250" y="${PH - 130}" class="pm" fill="${P.ink}" fill-opacity=".6">od okręgu: ẋ = −y, ẏ = x</text>` +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">wahadło θ̈ = −sin θ · poziomice H = p²/2 − cos θ · separatrysa</text>`,
      hov: `<circle class="hv-bob" r="7" fill="${P.c4}" style="offset-path:path('${orbit}')"/>`
    };
  },
  fin(D, P, m) {
    const guil = (R, r, dd, n, sc) => { let s = 'M'; for (let i = 0; i <= n; i++) { const t = i / n * TAU * r / gcd(R, r); s += `${(sc * ((R - r) * Math.cos(t) + dd * Math.cos((R - r) / r * t))).toFixed(1)} ${(sc * ((R - r) * Math.sin(t) - dd * Math.sin((R - r) / r * t))).toFixed(1)}L`; } return s.slice(0, -1); };
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    const g1 = guil(48, 11, 26, 900, 1.0), g2 = guil(52, 13, 30, 900, 0.96);
    let ladder = ''; for (let t = 1; t <= 30; t++) { const v = Math.pow(1 / 1.04, t); ladder += `<rect x="${66 + t * 11}" y="${PH - 66 - v * 90}" width="7" height="${v * 90}" fill="${P.c3}" fill-opacity="${.35 + .5 * v}"/>`; }
    const micro = 'l(x+t) = l(x) · exp(−∫ μ(x+s) ds) · '.repeat(14);
    const rosette = `<g transform="translate(16 16) scale(.24)"><path d="${guil(48, 11, 26, 600, 1)}" fill="none" stroke="${P.c3}" stroke-width="3"/></g>`;
    return {
      orn: frame(P, `<text x="${PW / 2}" y="28" text-anchor="middle" class="pmicro" fill="${P.frame}" fill-opacity=".7">${micro}</text><text x="${PW / 2}" y="${PH - 20}" text-anchor="middle" class="pmicro" fill="${P.frame}" fill-opacity=".7">${micro}</text>`) +
        corners(rosette) + initialBox(D, P, 70, 150, `<g transform="translate(70 70) scale(.95)"><path d="${g1}" fill="none" stroke="${P.c3}" stroke-width=".6" opacity=".8"/></g>`) +
        ladder + `<text x="80" y="${PH - 50}" class="pm" fill="${P.ink}" fill-opacity=".6">v^t · 1, i = 4%: drabina przepływów</text>` +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">diagram Lexisa · kohorty wg prawa Gompertza–Makehama</text>`,
      hov: `<g transform="translate(1050 150)"><g class="hv-cw"><path d="${g1}" fill="none" stroke="${P.c3}" stroke-width=".7" opacity=".85"/></g><g class="hv-ccw"><path d="${g2}" fill="none" stroke="${P.c4}" stroke-width=".7" opacity=".7"/></g></g>`
    };
  },
  econ(D, P) {
    // Edgeworth box
    const bx = 520, by = 150, bw = 560, bh = 560, Xt = 10, Yt = 10;
    const X = x => bx + bw * x / Xt, Y = y => by + bh - bh * y / Yt;
    const a = 0.5, b = 0.35, wA = [7.5, 2], wB = [Xt - 7.5, Yt - 2];
    const uA = (x, y) => Math.pow(x, a) * Math.pow(y, 1 - a), uB = (x, y) => Math.pow(x, b) * Math.pow(y, 1 - b);
    let curves = '';
    const icA = u => { let s = ''; for (let x = 0.3; x <= Xt; x += 0.05) { const y = Math.pow(u / Math.pow(x, a), 1 / (1 - a)); if (y > Yt) continue; s += `${s ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; } return s; };
    const icB = u => { let s = ''; for (let x = 0.3; x <= Xt; x += 0.05) { const y = Math.pow(u / Math.pow(x, b), 1 / (1 - b)); if (y > Yt) continue; s += `${s ? 'L' : 'M'}${X(Xt - x).toFixed(1)} ${Y(Yt - y).toFixed(1)}`; } return s; };
    for (let u = 1; u <= 9; u += 1) curves += `<path d="${icA(u)}" fill="none" stroke="${P.c1}" stroke-opacity=".55" stroke-width="1.1"/>`;
    for (let u = 1; u <= 9; u += 1) curves += `<path d="${icB(u)}" fill="none" stroke="${P.c2}" stroke-opacity=".75" stroke-width="1.1"/>`;
    const uA0 = uA(...wA), uB0 = uB(...wB);
    curves += `<path d="${icA(uA0)}" fill="none" stroke="${P.c1}" stroke-width="2"/><path d="${icB(uB0)}" fill="none" stroke="${P.c2}" stroke-width="2"/>`;
    // contract curve: a/(1-a) yA/xA = b/(1-b) yB/xB
    let cc = ''; for (let x = 0.05; x < Xt; x += 0.05) { const k1 = a / (1 - a), k2 = b / (1 - b); // k1 y/x = k2 (Y-y)/(X-x)
      const y = k2 * Yt * x / (k1 * (Xt - x) + k2 * x); cc += `${cc ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }
    // Walrasian equilibrium price p (good x, y numeraire)
    const p = (a * wA[1] + b * wB[1]) / ((1 - a) * wA[0] + (1 - b) * wB[0]);
    const xe = a * (p * wA[0] + wA[1]) / p, ye = (1 - a) * (p * wA[0] + wA[1]);
    const ang = Math.atan2(-(Y(wA[1] - p * 1) - Y(wA[1])), X(wA[0] + 1) - X(wA[0])) * 180 / Math.PI;
    const ox = X(wA[0]), oy = Y(wA[1]);
    const p0 = 0.35, ang0 = Math.atan2(-(Y(wA[1] - p0) - Y(wA[1])), X(wA[0] + 1) - X(wA[0])) * 180 / Math.PI;
    const L = 900;
    const line = `<line x1="${ox - L}" y1="${oy}" x2="${ox + L}" y2="${oy}" stroke="${P.c4}" stroke-width="2"/>`;
    // payoff matrix (prisoner's dilemma)
    const pm = [['3, 3', '0, 5'], ['5, 0', '1, 1']];
    let mtx = '<g transform="translate(150 640)">';
    pm.forEach((row, i) => row.forEach((v, j) => { const nash = i === 1 && j === 1; mtx += `<rect x="${j * 74}" y="${i * 44}" width="70" height="40" fill="${nash ? P.c1 : 'none'}" fill-opacity="${nash ? .3 : 0}" stroke="${P.frame}" stroke-opacity=".7"/><text x="${j * 74 + 35}" y="${i * 44 + 26}" text-anchor="middle" class="pm" fill="${nash ? P.c1 : P.ink}">${v}</text>`; }));
    mtx += `<text x="0" y="-12" class="pm" fill="${P.ink}" fill-opacity=".6">dylemat więźnia · równowaga Nasha</text></g>`;
    let zig = ''; for (let i = 0; i < 46; i++) { const x = 60 + i * 24; zig += `<path d="M${x} 18L${x + 12} 30L${x + 24} 18" fill="none" stroke="${P.frame}" stroke-opacity=".55"/><path d="M${x} ${PH - 18}L${x + 12} ${PH - 30}L${x + 24} ${PH - 18}" fill="none" stroke="${P.frame}" stroke-opacity=".55"/>`; }
    // scatter + regression (empirical margin)
    const r = rng(3); let sc = ''; for (let i = 0; i < 40; i++) { const x = r() * 150, y = 0.55 * x + gauss(r) * 14; sc += `<circle cx="${1000 + x * 0.9}" cy="${790 - y * 0.6}" r="1.8" fill="${P.ink}" fill-opacity=".6"/>`; }
    return {
      bg: `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${P.frame}" stroke-width="1.4"/>
        <text x="${bx - 8}" y="${by + bh + 22}" text-anchor="end" class="pm2" fill="${P.c1}">O_A</text><text x="${bx + bw + 8}" y="${by - 8}" class="pm2" fill="${P.c2}">O_B</text>
        <clipPath id="cl-econ"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}"/></clipPath>
        <g clip-path="url(#cl-econ)">${curves}<path d="${cc}" fill="none" stroke="${P.accent}" stroke-width="2.2" stroke-dasharray="1 0"/>
          <g class="hv-tat" style="transform-origin:${ox}px ${oy}px;--a0:${(-ang0).toFixed(2)}deg;--a1:${(-ang).toFixed(2)}deg">${line}</g></g>
        <circle cx="${ox}" cy="${oy}" r="6" fill="${P.ink}"/><text x="${ox + 10}" y="${oy + 22}" class="pm2" fill="${P.ink}">ω</text>
        <circle cx="${X(xe)}" cy="${Y(ye)}" r="7" fill="${P.c4}" class="hv-show"/>`,
      orn: frame(P, zig) + corners(`<rect x="4" y="4" width="20" height="20" fill="none" stroke="${P.c1}"/><rect x="14" y="14" width="10" height="10" fill="${P.c1}" fill-opacity=".6"/>`) +
        initialBox(D, P, 70, 150, `<path d="M20 30Q40 110 130 120" fill="none" stroke="${P.c1}" stroke-width="1.5"/><path d="M10 60Q40 120 130 130" fill="none" stroke="${P.c1}" stroke-opacity=".5"/>`) +
        mtx + `<g opacity=".9">${sc}<line x1="1000" y1="790" x2="1135" y2="${790 - 0.55 * 150 * 0.6 / 0.9 * 0.9}" stroke="${P.c1}" stroke-width="1.5"/></g>` +
        `<text x="1150" y="${PH - 60 + 0}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55" transform="translate(0 -70)">pudełko Edgewortha · krzywa kontraktowa</text>`,
      hov: ''
    };
  },
  ml(D, P, m) {
    const { cx, cy, sc } = m; const r = rng(9);
    let ptsA = '', ptsB = '', repA = '', repB = '';
    for (let i = 0; i < 150; i++) {
      const t = 0.25 + i / 150 * 4.1, rr = t, th = rr * 1.0;
      for (const [cls, off] of [[0, 0], [1, Math.PI]]) {
        const x = rr * Math.cos(th + off + Math.PI / 2) + gauss(r) * 0.08, y = rr * Math.sin(th + off + Math.PI / 2) + gauss(r) * 0.08;
        const px = cx + x * sc, py = cy - y * sc;
        const circ = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3" fill="${cls ? P.c2 : P.c1}"/>`;
        // representation: unrolled (phase, radius) -> separable by a horizontal line
        const ph = ((Math.atan2(y, x) - Math.hypot(x, y) + 4 * TAU) % TAU) / TAU;
        const qx = 520 + Math.hypot(x, y) / 4.5 * 600, qy = 200 + ph * 460;
        const circ2 = `<circle cx="${qx.toFixed(1)}" cy="${qy.toFixed(1)}" r="3" fill="${cls ? P.c2 : P.c1}"/>`;
        if (cls) { ptsB += circ; repB += circ2; } else { ptsA += circ; repA += circ2; }
      }
    }
    let heat = ''; const r2 = rng(5); for (let x = 60; x < PW - 40; x += 10) { const v1 = r2(), v2 = r2(); heat += `<rect x="${x}" y="19" width="9" height="10" fill="${v1 > .5 ? P.c1 : P.c2}" fill-opacity="${(Math.abs(v1 - .5) * 1.4).toFixed(2)}"/><rect x="${x}" y="${PH - 29}" width="9" height="10" fill="${v2 > .5 ? P.c1 : P.c2}" fill-opacity="${(Math.abs(v2 - .5) * 1.4).toFixed(2)}"/>`; }
    // pairs plot miniature (data science)
    let pairs = ''; const r3 = rng(11);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const ox = 70 + j * 46, oy = PH - 190 + i * 46; pairs += `<rect x="${ox}" y="${oy}" width="42" height="42" fill="none" stroke="${P.frame}" stroke-opacity=".5"/>`; if (i === j) { pairs += `<path d="M${ox + 4} ${oy + 38}Q${ox + 21} ${oy - 10} ${ox + 38} ${oy + 38}" fill="none" stroke="${P.c3}"/>`; } else for (let k = 0; k < 14; k++) { const u = r3(), v = (i + j) % 2 ? u * 0.8 + r3() * 0.2 : r3(); pairs += `<circle cx="${ox + 4 + u * 34}" cy="${oy + 38 - v * 34}" r="1.3" fill="${k % 2 ? P.c1 : P.c2}"/>`; } }
    const node = `<circle cx="14" cy="14" r="6" fill="none" stroke="${P.c1}" stroke-width="1.4"/><circle cx="14" cy="14" r="2" fill="${P.c2}"/>`;
    return {
      bg: `<g class="hv-out">${ptsA}${ptsB}</g><g class="hv-in"><line x1="510" y1="${200 + 460 * 0.5}" x2="1140" y2="${200 + 460 * 0.5}" stroke="${P.c3}" stroke-width="1.5" stroke-dasharray="6 6"/>${repA}${repB}<text x="1140" y="186" text-anchor="end" class="pm" fill="${P.c3}">przestrzeń reprezentacji: klasy rozdziela prosta</text></g>`,
      orn: frame(P, heat) + corners(node) + initialBox(D, P, 70, 150, `<g transform="translate(70 70)">${Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 3.2, rr2 = t * 18; return `<circle cx="${(rr2 * Math.cos(t * 1.9)).toFixed(1)}" cy="${(rr2 * Math.sin(t * 1.9)).toFixed(1)}" r="1.8" fill="${P.c1}"/><circle cx="${(-rr2 * Math.cos(t * 1.9)).toFixed(1)}" cy="${(-rr2 * Math.sin(t * 1.9)).toFixed(1)}" r="1.8" fill="${P.c2}"/>`; }).join('')}</g>`) +
        pairs + `<text x="70" y="${PH - 200}" class="pm" fill="${P.ink}" fill-opacity=".6">macierz wykresów rozrzutu</text>` +
        `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">dwie spirale · poziomice funkcji decyzyjnej</text>`,
      hov: ''
    };
  }
};

function renderPortal(el, D) {
  const P = D.pal;
  el.classList.add('portal', 'portal--' + D.id);
  el.style.setProperty('--pg', P.ground);
  el.innerHTML = '';
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d');
  const m = MOTIF[D.id](ctx, P) || {};
  ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, 34); ctx.fillRect(0, PH - 34, PW, 34); ctx.fillRect(0, 0, 34, PH); ctx.fillRect(PW - 34, 0, 34, PH);
  const L = LAYERS[D.id](D, P, m);
  const svg = `<svg viewBox="0 0 ${PW} ${PH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(D.title.join(' '))}: ${esc(D.alt)}">
    <clipPath id="inner-${D.id}"><rect x="34" y="34" width="${PW - 68}" height="${PH - 68}"/></clipPath><g clip-path="url(#inner-${D.id})">${L.bg || ''}</g>${L.orn}${textBlock(D, P, 70)}${glyphRow(D, P, 250, 115)}<g class="hv">${L.hov || ''}</g></svg>`;
  el.append(cv); el.insertAdjacentHTML('beforeend', svg);
}

/* ===================== IV. Sermo et mens: two new plates ===================== */
MOTIF.filozofia = function (ctx, P) {
  const G = hex(P.ground), M = hex(P.c3), Pp = hex(P.c1);
  const img = ctx.createImageData(PW, PH), d = img.data;
  // porphyry: deep purple stone with pale feldspar flecks (value noise from sines)
  const r = rng(77); const fl = []; for (let i = 0; i < 2600; i++) fl.push([r() * PW, r() * PH, 0.6 + r() * 2.2]);
  for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    const n = Math.sin(px * 0.011 + Math.sin(py * 0.017) * 2.2) * 0.5 + Math.sin(py * 0.007 + px * 0.004) * 0.5;
    const k = 0.12 + 0.07 * n, o = (py * PW + px) * 4;
    d[o] = G[0] + (Pp[0] - G[0]) * k; d[o + 1] = G[1] + (Pp[1] - G[1]) * k; d[o + 2] = G[2] + (Pp[2] - G[2]) * k; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  for (const [x, y, s] of fl) { ctx.fillStyle = rgba(M, 0.05 + 0.08 * (s / 3)); ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.6, x, 0, TAU); ctx.fill(); }
  fadeSide(ctx, G, 'right', 340, 560);
};
LAYERS.filozofia = function (D, P) {
  const cx = 830, lv = [['SVBSTANTIA', 108], ['CORPVS', 212], ['CORPVS ANIMATVM', 316], ['ANIMAL', 420], ['ANIMAL RATIONALE', 524], ['HOMO', 628]];
  const df = [['corporea', 'incorporea'], ['animatum', 'inanimatum'], ['sensibile', 'insensibile'], ['rationale', 'irrationale'], ['mortale', 'immortale']];
  let s = `<line x1="${cx - 4}" y1="${lv[0][1]}" x2="${cx - 4}" y2="${lv[5][1]}" stroke="${P.frame}" stroke-width="1.4"/><line x1="${cx + 4}" y1="${lv[0][1]}" x2="${cx + 4}" y2="${lv[5][1]}" stroke="${P.frame}" stroke-width="1.4"/>`;
  let gold = '';
  df.forEach(([a, b], i) => {
    const y = (lv[i][1] + lv[i + 1][1]) / 2;
    s += `<path d="M${cx - 6} ${y}C${cx - 60} ${y - 26} ${cx - 120} ${y - 10} ${cx - 150} ${y}" fill="none" stroke="${P.c3}" stroke-opacity=".7"/><path d="M${cx + 6} ${y}C${cx + 60} ${y - 26} ${cx + 120} ${y - 10} ${cx + 150} ${y}" fill="none" stroke="${P.c3}" stroke-opacity=".35"/>`;
    s += `<text x="${cx - 160}" y="${y + 7}" text-anchor="end" class="pf" fill="${P.c3}">${a}</text><text x="${cx + 160}" y="${y + 7}" class="pf" fill="${P.c3}" fill-opacity=".45">${b}</text>`;
    gold += `<g class="hv-step" style="transition-delay:${0.25 + i * 0.32}s"><path d="M${cx - 6} ${y}C${cx - 60} ${y - 26} ${cx - 120} ${y - 10} ${cx - 150} ${y}" fill="none" stroke="${P.accent}" stroke-width="2.4"/><text x="${cx - 160}" y="${y + 7}" text-anchor="end" class="pf" fill="${P.accent}">${a}</text></g>`;
  });
  lv.forEach(([t, y], i) => {
    const w = Math.max(130, t.length * 15 + 40);
    s += `<ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="27" fill="${P.ground}" stroke="${P.c3}" stroke-width="1.3"/><ellipse cx="${cx}" cy="${y}" rx="${w / 2 - 5}" ry="22" fill="none" stroke="${P.c3}" stroke-opacity=".35"/><text x="${cx}" y="${y + 7}" text-anchor="middle" class="pl" fill="${P.ink}">${t}</text>`;
    gold += `<g class="hv-step" style="transition-delay:${0.1 + i * 0.32}s"><ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="27" fill="none" stroke="${P.accent}" stroke-width="2.6"/></g>`;
  });
  // individuals
  [['SOCRATES', cx - 200], ['PLATO', cx], ['ARISTOTELES', cx + 210]].forEach(([t, x]) => {
    s += `<path d="M${cx} ${lv[5][1] + 27}Q${cx} ${690} ${x} ${706}" fill="none" stroke="${P.frame}" stroke-opacity=".7"/><text x="${x}" y="${730}" text-anchor="middle" class="pl" style="font-size:15px" fill="${P.ink}" fill-opacity=".8">${t}</text>`;
  });
  // square of opposition (margin)
  const q = { x: 92, y: 630, w: 150 };
  const sq = `<g transform="translate(${q.x} ${q.y})"><rect width="${q.w}" height="${q.w}" fill="none" stroke="${P.c3}" stroke-opacity=".7"/><line x1="0" y1="0" x2="${q.w}" y2="${q.w}" stroke="${P.c4}" stroke-dasharray="4 4"/><line x1="${q.w}" y1="0" x2="0" y2="${q.w}" stroke="${P.c4}" stroke-dasharray="4 4"/>
    ${[['A', 0, 0], ['E', q.w, 0], ['I', 0, q.w], ['O', q.w, q.w]].map(([l, x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${P.ground}" stroke="${P.accent}"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="pl" style="font-size:14px" fill="${P.accent}">${l}</text>`).join('')}
    <text x="${q.w / 2}" y="-8" text-anchor="middle" class="pf" style="font-size:13px" fill="${P.ink}" fill-opacity=".7">contrariae</text><text x="${q.w / 2}" y="${q.w + 20}" text-anchor="middle" class="pf" style="font-size:13px" fill="${P.ink}" fill-opacity=".7">subcontrariae</text></g>`;
  // Plato's divided line as top and bottom border: ratio k, middle segments equal
  const L0 = 60, L1 = PW - 60, k = 0.618, A = L0 + (L1 - L0) * k / (1 + k), a1 = L0 + (A - L0) * k / (1 + k), a2 = A + (L1 - A) * k / (1 + k);
  const dl = (y) => `<line x1="${L0}" y1="${y}" x2="${L1}" y2="${y}" stroke="${P.frame}"/>${[L0, a1, A, a2, L1].map(x => `<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 6}" stroke="${P.accent}" stroke-width="1.6"/>`).join('')}`;
  const greek = [['εἰκασία', (L0 + a1) / 2], ['πίστις', (a1 + A) / 2], ['διάνοια', (A + a2) / 2], ['νόησις', (a2 + L1) / 2]].map(([t, x]) => `<text x="${x}" y="${PH - 30}" text-anchor="middle" class="pf" style="font-size:12px" fill="${P.ink}" fill-opacity=".7">${t}</text>`).join('');
  const euler = `<g transform="translate(16 16)"><circle cx="-3" cy="0" r="7" fill="none" stroke="${P.c3}"/><circle cx="4" cy="0" r="7" fill="none" stroke="${P.c3}"/><circle cx="0.5" cy="-6" r="7" fill="none" stroke="${P.c3}"/></g>`;
  return {
    bg: s + `<g class="hv-gold">${gold}</g>`,
    orn: frame(P, dl(24) + dl(PH - 46) + greek) + corners(euler) +
      initialBox(D, P, 70, 150, `<g transform="translate(36 30) scale(.45)"><rect width="150" height="150" fill="none" stroke="${P.c3}" stroke-opacity=".6"/><line x1="0" y1="0" x2="150" y2="150" stroke="${P.c4}"/><line x1="150" y1="0" x2="0" y2="150" stroke="${P.c4}"/></g>`) + sq +
      `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">arbor porphyriana · kwadrat logiczny · linia podzielona</text>`,
    hov: ''
  };
};

MOTIF.lingwistyka = function (ctx, P) {
  const G = hex(P.ground), V = hex(P.c3);
  ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
  // manuscript ruling: dry-point lines and pricking holes
  ctx.strokeStyle = rgba(V, 0.05); ctx.lineWidth = 1;
  for (let y = 70; y < PH - 40; y += 26) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(PW - 40, y); ctx.stroke(); }
  ctx.fillStyle = rgba(V, 0.12); for (let y = 70; y < PH - 40; y += 26) { ctx.beginPath(); ctx.arc(PW - 52, y, 1.6, 0, TAU); ctx.fill(); }
  fadeSide(ctx, G, 'right', 300, 520);
};
LAYERS.lingwistyka = function (D, P) {
  const cx = 800, base = 600;
  // Chomsky hierarchy as archivolts
  const arch = [[330, 'języki rekurencyjnie przeliczalne'], [270, 'języki kontekstowe'], [210, 'języki bezkontekstowe'], [150, 'języki regularne']];
  let s = '';
  arch.forEach(([r, t], i) => {
    s += `<path id="ar${i}" d="M${cx - r} ${base}A${r} ${r} 0 0 1 ${cx + r} ${base}" fill="none" stroke="${i === 3 ? P.accent : P.c2}" stroke-opacity="${0.35 + i * 0.12}" stroke-width="${1.2 + i * 0.3}"/>`;
    s += `<path d="M${cx - r + 14} ${base}A${r - 14} ${r - 14} 0 0 1 ${cx + r - 14} ${base}" fill="none" stroke="${P.c2}" stroke-opacity=".18"/>`;
    s += `<path id="at${i}" d="M${cx - r - 9} ${base}A${r + 9} ${r + 9} 0 0 1 ${cx + r + 9} ${base}" fill="none"/><text class="pf" style="font-size:15px" fill="${P.ink}" fill-opacity=".62"><textPath href="#at${i}" startOffset="50%" text-anchor="middle">${t}</textPath></text>`;
  });
  // sentence (Bruno Schulz, "Sierpień", 1934), dependency arcs above
  const words = ['W', 'lipcu', 'ojciec', 'mój', 'wyjeżdżał', 'do', 'wód'];
  const mctx = document.createElement('canvas').getContext('2d'); mctx.font = '26px Uncial, "Uncial Antiqua", Georgia, serif';
  const wid = words.map(w => mctx.measureText(w).width + 24), tot = wid.reduce((a, b) => a + b, 0);
  let x = cx - tot / 2; const xs = wid.map(w => { const c = x + w / 2; x += w; return c; });
  const y0 = 690;
  const arcs = [[1, 0, 'case'], [4, 1, 'obl'], [4, 2, 'nsubj'], [2, 3, 'det:poss'], [6, 5, 'case'], [4, 6, 'obl']];
  let arcsS = '';
  arcs.forEach(([h, dpt, lab]) => {
    const x1 = xs[h], x2 = xs[dpt], hgt = 26 + Math.abs(h - dpt) * 22, mx = (x1 + x2) / 2;
    arcsS += `<path d="M${x1} ${y0 - 34}C${x1} ${y0 - 34 - hgt} ${x2} ${y0 - 34 - hgt} ${x2} ${y0 - 38}" fill="none" stroke="${P.accent}" stroke-width="1.5"/><path d="M${x2 - 4} ${y0 - 44}l4 7l4 -7" fill="none" stroke="${P.accent}" stroke-width="1.5"/><text x="${mx}" y="${y0 - 40 - hgt * 0.76}" text-anchor="middle" class="pm" style="font-size:12px" fill="${P.ink}" fill-opacity=".75">${lab}</text>`;
  });
  arcsS += `<line x1="${xs[4]}" y1="${y0 - 34}" x2="${xs[4]}" y2="${y0 - 120}" stroke="${P.accent}" stroke-width="1.5"/><text x="${xs[4]}" y="${y0 - 126}" text-anchor="middle" class="pm" style="font-size:12px" fill="${P.accent}">root</text>`;
  const sent = words.map((w, i) => `<text x="${xs[i]}" y="${y0}" text-anchor="middle" class="pu" fill="${P.ink}">${w}</text>`).join('');
  const toks = ['▁W', '▁lip|cu', '▁oj|ciec', '▁mój', '▁wy|jeż|dżał', '▁do', '▁wód'];
  const tokS = toks.map((t, i) => `<text x="${xs[i]}" y="${y0 + 34}" text-anchor="middle" class="pm" style="font-size:14px" fill="${P.c3}">${t}</text>`).join('');
  // Zipf margin (schematic)
  let zipf = '<g transform="translate(92 640)"><line x1="0" y1="0" x2="0" y2="130" stroke="' + P.frame + '"/><line x1="0" y1="130" x2="160" y2="130" stroke="' + P.frame + '"/>';
  for (let r = 1; r <= 40; r++) { const lx = Math.log10(r) / Math.log10(40) * 150, ly = 130 - (1 - Math.log10(r) / Math.log10(40)) * 118; zipf += `<circle cx="${(lx + 4).toFixed(1)}" cy="${ly.toFixed(1)}" r="1.8" fill="${P.c3}"/>`; }
  zipf += `<text x="0" y="-10" class="pm" fill="${P.ink}" fill-opacity=".6">prawo Zipfa: f ∝ 1/r (schemat)</text></g>`;
  let marks = ''; for (let xx = 60; xx < PW - 50; xx += 18) marks += `<text x="${xx}" y="30" class="pm" style="font-size:12px" fill="${P.frame}" fill-opacity=".6">▁</text><text x="${xx + 9}" y="${PH - 18}" class="pm" style="font-size:12px" fill="${P.frame}" fill-opacity=".6">▁</text>`;
  const cornerArc = `<path d="M4 20C4 4 22 4 22 18" fill="none" stroke="${P.accent}" stroke-width="1.4"/><path d="M18 14l4 6l4 -6" fill="none" stroke="${P.accent}" stroke-width="1.4"/>`;
  return {
    bg: s + arcsS + sent + `<g class="hv-in">${tokS}</g>`,
    orn: frame(P, marks) + corners(cornerArc) +
      initialBox(D, P, 70, 150, `<path d="M30 112C30 40 110 40 110 104" fill="none" stroke="${P.c2}" stroke-width="1.6"/><path d="M104 96l6 10l6 -10" fill="none" stroke="${P.c2}" stroke-width="1.6"/>`) + zipf +
      `<text x="1150" y="${PH - 60}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".55">B. Schulz, „Sierpień” (1934) · drzewo zależności UD · hierarchia Chomsky’ego</text>`,
    hov: ''
  };
};
