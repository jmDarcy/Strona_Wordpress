/* Codex Illuminatus · v3: the two pillar "buckets"
   § IV.2 Fizyka i nauki przyrodnicze — a ripple tank behind a double slit
   § V.2  Nauki o człowieku          — a sociogram, a questionnaire, psychometric curves
   Loaded after plates.js (uses PW, PH, TAU, hex, rgba, rng, gauss, fadeSide, T, svgHead, win, moveWin, drawWin, glowDef, f1). */

/* ======================= § IV.2 FIZYKA ======================= */
const PHYS = { bx: 600, s1: 375, s2: 485, lam: 30, scr: 1140, L: 540 };
PHYS.I = y => { // fringe intensity on the screen (two-slit × single-slit envelope), 0..1
  const { s1, s2, scr, bx, lam } = PHYS, r1 = Math.hypot(scr - bx, y - s1), r2 = Math.hypot(scr - bx, y - s2);
  const ph = Math.PI * (r1 - r2) / lam, env = Math.exp(-Math.pow((y - 430) / 260, 2));
  return Math.cos(ph) ** 2 * env;
};

MOTIF.fizyka = function (ctx, P) {
  const G = hex(P.ground), W1 = hex(P.c1), W2 = hex(P.c3);
  const img = ctx.createImageData(PW, PH), d = img.data, { bx, s1, s2, lam } = PHYS, k = TAU / lam;
  for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    let v, a;
    if (px < bx) { v = Math.cos(k * px); a = 0.55; }            // incoming plane wave
    else {
      const r1 = Math.hypot(px - bx, py - s1), r2 = Math.hypot(px - bx, py - s2);
      const a1 = 1 / Math.sqrt(1 + r1 / 50), a2 = 1 / Math.sqrt(1 + r2 / 50);
      v = (a1 * Math.cos(k * r1) + a2 * Math.cos(k * r2)) / Math.max(a1 + a2, 1e-6); a = Math.min(1, (a1 + a2) * 1.15);
    }
    const t = (0.5 + 0.5 * v) * a, o = (py * PW + px) * 4;
    const c = t < 0.5 ? [G[0] + (W1[0] - G[0]) * t * 2, G[1] + (W1[1] - G[1]) * t * 2, G[2] + (W1[2] - G[2]) * t * 2]
                      : [W1[0] + (W2[0] - W1[0]) * (t - .5) * 1.1, W1[1] + (W2[1] - W1[1]) * (t - .5) * 1.1, W1[2] + (W2[2] - W1[2]) * (t - .5) * 1.1];
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // calm the far field a little and fade toward the text column
  const g = ctx.createRadialGradient(860, 430, 120, 860, 430, 700); g.addColorStop(0, rgba(G, 0)); g.addColorStop(1, rgba(G, .55));
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  fadeSide(ctx, G, 'right', 340, 560);
  return {};
};
LAYERS.fizyka = function (D, P) {
  const { bx, s1, s2, scr } = PHYS;
  let s = `<rect x="${bx - 5}" y="0" width="10" height="${s1 - 9}" fill="${P.ground}" stroke="${P.frame}"/><rect x="${bx - 5}" y="${s1 + 9}" width="10" height="${s2 - s1 - 18}" fill="${P.ground}" stroke="${P.frame}"/><rect x="${bx - 5}" y="${s2 + 9}" width="10" height="${PH - s2 - 9}" fill="${P.ground}" stroke="${P.frame}"/>`;
  s += `<line x1="${scr}" y1="120" x2="${scr}" y2="740" stroke="${P.c3}" stroke-opacity=".7" stroke-width="2"/>`;
  let d = ''; for (let y = 130; y <= 730; y += 3) d += `${d ? 'L' : 'M'}${(scr + 8 + 48 * PHYS.I(y)).toFixed(1)} ${y}`;
  s += `<path d="${d}" fill="none" stroke="${P.c2}" stroke-width="2"/>`;
  s += `<text x="${scr + 10}" y="112" class="pm" fill="${P.c2}">|ψ|²</text>`;
  s += `<text x="${bx + 18}" y="${s1 - 18}" class="pm" fill="${P.c3}">ψ₁</text><text x="${bx + 18}" y="${s2 + 32}" class="pm" fill="${P.c3}">ψ₂</text>`;
  s += `<text x="${bx - 14}" y="790" text-anchor="end" class="pm" fill="${P.c3}" fill-opacity=".85">d·sin θ = m·λ</text>`;
  s += `<path d="M${bx - 120} 112h30M${bx - 120} 106v12M${bx - 90} 106v12" stroke="${P.c3}" stroke-opacity=".8"/><text x="${bx - 105}" y="98" text-anchor="middle" class="pm" fill="${P.c3}" fill-opacity=".85">λ</text>`;
  const corner = `<circle cx="14" cy="14" r="2.6" fill="${P.accent}"/><ellipse cx="14" cy="14" rx="12" ry="4.6" fill="none" stroke="${P.frame}"/><ellipse cx="14" cy="14" rx="12" ry="4.6" fill="none" stroke="${P.frame}" transform="rotate(60 14 14)"/><ellipse cx="14" cy="14" rx="12" ry="4.6" fill="none" stroke="${P.frame}" transform="rotate(-60 14 14)"/>`;
  let ini = ''; for (let r = 10; r < 150; r += 12) ini += `<circle cx="20" cy="50" r="${r}" fill="none" stroke="${P.c1b}" stroke-opacity=".55"/><circle cx="20" cy="90" r="${r}" fill="none" stroke="${P.c1b}" stroke-opacity=".55"/>`;
  return { bg: s, orn: '', hov: '', corner, initial: ini };
};
TILES.fizyka = P => [24, `<path d="M0 11Q6 4 12 11T24 11" fill="none" stroke="${P.accent}" stroke-opacity=".55"/><circle cx="18" cy="11" r="1.4" fill="${P.c2}"/>`];
CROP.fizyka = [360, 180, 840];

RICH.fizyka = function (D) {
  const P = D.pal, { bx, s1, s2, scr, lam } = PHYS, dur = 12;
  let s = svgHead('fizyka', `.pw{animation:pw 1.6s linear infinite}@keyframes pw{from{transform:translateX(0)}to{transform:translateX(${lam * 2}px)}}`) +
    `<defs>${glowDef('g', 3)}<clipPath id="rt"><rect x="${bx + 5}" y="0" width="${PW}" height="${PH}"/></clipPath><clipPath id="lt"><rect x="300" y="0" width="${bx - 305}" height="${PH}"/></clipPath></defs>`;
  // incoming plane wave crests sliding toward the slits
  let crest = ''; for (let x = 300 - lam * 2; x < bx; x += lam) crest += `<line x1="${x}" y1="190" x2="${x}" y2="670" stroke="${P.c3}" stroke-opacity=".55" stroke-width="2"/>`;
  s += `<g clip-path="url(#lt)"><g class="pw">${crest}</g></g>`;
  // circular wavelets from both slits — their overlap is the interference
  let wv = ''; for (const sy of [s1, s2]) for (let k = 0; k < 8; k++) wv += `<circle cx="${bx}" cy="${sy}" fill="none" stroke="${P.c3}" stroke-width="1.6"><animate attributeName="r" values="0;${lam * 16}" dur="8s" begin="${(-k)}s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".8;0" dur="8s" begin="${(-k)}s" repeatCount="indefinite"/></circle>`;
  s += `<g clip-path="url(#rt)">${wv}</g>`;
  // single photons arrive one by one; together they build the fringes
  const r = rng(42), hits = [];
  while (hits.length < 70) { const y = 140 + r() * 580; if (r() < PHYS.I(y)) hits.push(y); }
  hits.forEach((y, i) => {
    const t0 = 0.03 + i * 0.0125, slit = i % 2 ? s1 : s2, path = `M${bx - 60} ${(s1 + s2) / 2}L${bx} ${slit}L${scr} ${y.toFixed(1)}`;
    if (i % 5 === 0) s += `<circle r="4" fill="${P.c2}" filter="url(#g)">${moveWin(path, Math.max(0.001, t0 - 0.05), t0, dur)}${win(Math.max(0.001, t0 - 0.05), t0, dur, 1, .005)}</circle>`;
    s += `<circle cx="${(scr - 3 + r() * 6).toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${P.c2}" filter="url(#g)">${win(t0, .95, dur, 1, .004)}</circle>`;
  });
  s += `<g>${win(.55, .95, dur)}${T(scr - 14, 152, 'pojedyncze fotony → prążki', { f: 'mono', s: 14, a: 'end', fill: P.c2 })}</g>`;
  s += T(420, 236, 'iħ ∂ψ/∂t = Ĥψ', { f: 'mono', s: 18, fill: P.accent });
  s += T(420, 262, 'fala i cząstka naraz', { f: 'cormi', s: 17, fill: P.c3, op: .9 });
  return s + '</svg>';
};

/* ======================= § V.2 NAUKI O CZŁOWIEKU ======================= */
const SOC = (() => { // a sociogram: four communities, local ties and a few bridges
  const r = rng(2026), C = [[820, 300], [1030, 270], [870, 560], [1090, 545]], nodes = [], edges = [];
  C.forEach(([cx, cy], c) => { for (let i = 0; i < 26; i++) nodes.push({ x: cx + gauss(r) * 52, y: cy + gauss(r) * 48, c }); });
  nodes.forEach((n, i) => {
    const near = nodes.map((m, j) => [j, Math.hypot(m.x - n.x, m.y - n.y)]).filter(([j]) => j !== i && nodes[j].c === n.c).sort((a, b) => a[1] - b[1]);
    for (let k = 0; k < 2; k++) { const j = near[k][0]; if (!edges.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) edges.push([i, j]); }
  });
  for (let k = 0; k < 9; k++) { const a = Math.floor(r() * nodes.length), b = Math.floor(r() * nodes.length); if (nodes[a].c !== nodes[b].c) edges.push([a, b]); }
  // breadth-first depth from a seed: the order in which an idea spreads
  const seed = 3, depth = nodes.map(() => -1), parent = nodes.map(() => -1); depth[seed] = 0; const q = [seed];
  while (q.length) { const u = q.shift(); for (const [a, b] of edges) { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && depth[v] < 0) { depth[v] = depth[u] + 1; parent[v] = u; q.push(v); } } }
  return { nodes, edges, depth, parent, seed };
})();

MOTIF.czlowiek = function (ctx, P) {
  const G = hex(P.ground), cols = [hex(P.accent), hex(P.c2), hex(P.c3), hex(P.c1b)];
  ctx.fillStyle = rgba(G, 1); ctx.fillRect(0, 0, PW, PH);
  const g0 = ctx.createRadialGradient(900, 420, 40, 900, 420, 520); g0.addColorStop(0, rgba(hex(P.c1), .35)); g0.addColorStop(1, rgba(G, 0));
  ctx.fillStyle = g0; ctx.fillRect(0, 0, PW, PH);
  ctx.lineWidth = 1;
  for (const [a, b] of SOC.edges) { const A = SOC.nodes[a], B = SOC.nodes[b]; ctx.strokeStyle = rgba(hex(P.c3), A.c === B.c ? .16 : .28); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); }
  for (const n of SOC.nodes) {
    const c = cols[n.c], gr = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 14); gr.addColorStop(0, rgba(c, .55)); gr.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = gr; ctx.fillRect(n.x - 14, n.y - 14, 28, 28); ctx.fillStyle = rgba(c, .95); ctx.beginPath(); ctx.arc(n.x, n.y, 3.6, 0, TAU); ctx.fill();
  }
  fadeSide(ctx, G, 'right', 340, 560);
  return {};
};
LAYERS.czlowiek = function (D, P) {
  // a questionnaire item (Likert) and the item characteristic curves of IRT
  let s = `<text x="450" y="228" class="pe" style="font-size:22px" fill="${P.c3}">„Łatwo nawiązuję nowe znajomości.”</text>`;
  ['zdecydowanie nie', '', '', '', 'zdecydowanie tak'].forEach((lab, i) => { const x = 468 + i * 52; s += `<circle cx="${x}" cy="262" r="11" fill="none" stroke="${P.c3}" stroke-opacity=".8" stroke-width="1.4"/>` + (lab ? `<text x="${x}" y="296" text-anchor="middle" class="pm" style="font-size:11px" fill="${P.c3}" fill-opacity=".7">${lab}</text>` : ''); });
  const gx = 460, gy = 360, gw = 250, gh = 140;
  s += `<line x1="${gx}" y1="${gy + gh}" x2="${gx + gw}" y2="${gy + gh}" stroke="${P.c3}" stroke-opacity=".6"/><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy + gh}" stroke="${P.c3}" stroke-opacity=".6"/>`;
  [[1.4, -1, P.accent], [2.4, 0, P.c2], [0.9, 1.2, P.c3]].forEach(([a, b, col]) => { let d = ''; for (let i = 0; i <= 50; i++) { const th = -3 + 6 * i / 50, p = 1 / (1 + Math.exp(-a * (th - b))); d += `${i ? 'L' : 'M'}${(gx + gw * i / 50).toFixed(1)} ${(gy + gh - gh * p).toFixed(1)}`; } s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>`; });
  s += `<text x="${gx}" y="${gy + gh + 26}" class="pm" fill="${P.c3}" fill-opacity=".85">P(θ) = 1 / (1 + e^(−a(θ−b)))</text><text x="${gx + gw}" y="${gy + gh + 18}" text-anchor="end" class="pm" style="font-size:12px" fill="${P.c3}" fill-opacity=".7">θ</text>`;
  const corner = `<path d="M14 3V26M8 26H20M5 7C5 15 8.5 18 14 18S23 15 23 7" fill="none" stroke="${P.accent}" stroke-width="1.6"/>`;
  let ini = ''; const rr = rng(8), pts = Array.from({ length: 14 }, () => [10 + rr() * 120, 10 + rr() * 120]);
  pts.forEach(([x, y], i) => { const j = (i * 5 + 3) % pts.length; ini += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${pts[j][0].toFixed(1)}" y2="${pts[j][1].toFixed(1)}" stroke="${P.c1b}" stroke-opacity=".6"/>`; });
  pts.forEach(([x, y]) => { ini += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${P.c1b}"/>`; });
  return { bg: s, orn: '', hov: '', corner, initial: ini };
};
TILES.czlowiek = P => [26, `<circle cx="8" cy="11" r="3.2" fill="none" stroke="${P.frame}" stroke-opacity=".75"/><circle cx="19" cy="11" r="1.6" fill="${P.accent}" fill-opacity=".8"/>`];
CROP.czlowiek = [330, 160, 870];

RICH.czlowiek = function (D) {
  const P = D.pal, dur = 10, { nodes, edges, depth, parent, seed } = SOC, maxD = Math.max(...depth);
  let s = svgHead('czlowiek') + `<defs>${glowDef('g', 3)}</defs>`;
  // an idea spreads through the network, one acquaintance at a time
  nodes.forEach((n, i) => {
    if (depth[i] < 0) return; const t = 0.04 + 0.6 * depth[i] / maxD;
    if (parent[i] >= 0) { const p = nodes[parent[i]]; s += `<path d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${n.x.toFixed(1)} ${n.y.toFixed(1)}" pathLength="1" stroke-dasharray="1" stroke="${P.accent}" stroke-width="2.2" filter="url(#g)">${drawWin(t - 0.05, t, .93, dur)}</path>`; }
    s += `<circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${i === seed ? 9 : 6}" fill="${P.accent}" filter="url(#g)">${win(t, .93, dur, 1, .01)}</circle>`;
  });
  const sd = nodes[seed]; s += `<circle cx="${sd.x.toFixed(1)}" cy="${sd.y.toFixed(1)}" fill="none" stroke="${P.accent}" stroke-width="2"><animate attributeName="r" values="8;46" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" repeatCount="indefinite"/></circle>`;
  s += `<g>${win(.66, .93, dur)}${T(1170, 690, 'zaraźliwość społeczna: idea obiega sieć', { f: 'cormi', s: 18, a: 'end', fill: P.accent })}</g>`;
  // the questionnaire is being answered
  [0, 1, 2, 3, 4].forEach(k => { const x = 468 + k * 52; s += `<circle cx="${x}" cy="262" r="7" fill="${P.accent}">${win(.05 + k * .03, .05 + k * .03 + .04, 4, 1, .01)}</circle>`; });
  s += `<circle cx="624" cy="262" r="8" fill="${P.accent}" filter="url(#g)">${win(.25, .95, 4, 1, .02)}</circle>`;
  // item characteristic curves light up one by one
  const gx = 460, gy = 360, gw = 250, gh = 140;
  [[1.4, -1, P.accent], [2.4, 0, P.c2], [0.9, 1.2, P.c3]].forEach(([a, b, col], j) => { let d = ''; for (let i = 0; i <= 50; i++) { const th = -3 + 6 * i / 50, p = 1 / (1 + Math.exp(-a * (th - b))); d += `${i ? 'L' : 'M'}${(gx + gw * i / 50).toFixed(1)} ${(gy + gh - gh * p).toFixed(1)}`; }
    s += `<path d="${d}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${col}" stroke-width="3.2" filter="url(#g)">${drawWin(.1 + j * .2, .25 + j * .2, .95, dur)}</path>`; });
  // Stroop: name the ink, not the word
  const st = [['CZERWONY', '#6f9ce8'], ['ZIELONY', '#e85d5d'], ['NIEBIESKI', '#7fc8a9'], ['ŻÓŁTY', '#e8a0b8']];
  st.forEach(([w, c], i) => { s += `<g>${win(i * .25 + .01, i * .25 + .22, 6, 1, .02)}${T(460, 600, w, { f: 'cinzel', s: 34, fill: c })}</g>`; });
  s += T(460, 634, 'efekt Stroopa: nazwij kolor, nie słowo', { f: 'cormi', s: 17, fill: P.c3, op: .9 });
  return s + '</svg>';
};
