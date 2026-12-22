/* Codex Illuminatus · v2 interactive map.
   base.svg   — the elevation (1640 × 900) incl. a caption band at the bottom
   life.svg   — ambient sparks travelling along every relation (motion only)
   focus/<id> — overlay shown while a node (a real Kubio button) is hovered/focused
   Loaded after generator.js (uses ELEV, EDGES, RTYPES, medallion, T, byIdG). */

const MW = 1640, MH = 900, MC = MW / 2;
// v4: broader still — wide gaps between the pillars and the bay, so the
// epistemological and linguistic relations can enter the bay cleanly
const BL = 360, BR = 1280, PLX = 72, PRX = 1412;            // bay walls, pillar left edges
const EL = {
  fin: [500, 190], econ: [820, 190], ml: [1140, 190],
  prob: [620, 410], stoch: [820, 410], dyn: [1020, 410],
  analiza: [500, 632], algebra: [820, 632], informatyka: [1140, 632],
  filozofia: [150, 250], fizyka: [150, 540], lingwistyka: [1490, 250], czlowiek: [1490, 540]
};
const PILLAR = new Set(['filozofia', 'fizyka', 'lingwistyka', 'czlowiek']);
const NAME_LINES = { fizyka: ['FIZYKA I NAUKI', 'PRZYRODNICZE'], czlowiek: ['NAUKI', 'O CZŁOWIEKU'], analiza: ['ANALIZA'], algebra: ['ALGEBRA', 'I GEOMETRIA'], informatyka: ['INFORMATYKA', 'I LOGIKA'], prob: ['PROBABILISTYKA', 'I STATYSTYKA'], dyn: ['UKŁADY', 'DYNAMICZNE'], stoch: ['PROCESY I ANALIZA', 'STOCHASTYCZNA'], fin: ['MATEMATYKA FIN.', 'I AKTUARIALNA'], econ: ['EKONOMIA', 'I EKONOMETRIA'], ml: ['MACHINE LEARNING', 'I DATA SCIENCE'], filozofia: ['FILOZOFIA'], lingwistyka: ['LINGWISTYKA', 'I MODELE JĘZYKOWE'] };
// the names stand on a dark ground, so relations never strike through the letters
const LDY = () => 64;
const nameTag = (id, x, y, fill = '#ece6da') => { const ls = NAME_LINES[id], z = PILLAR.has(id) ? 13 : 15;
  return ls.map((l, i) => T(x, y + LDY(id) + i * 19, l, { f: 'cinzel', s: z, a: 'middle', fill, ls: 1 })).join(''); };
/* No box behind the names: the lines fade out before they reach the letters.
   Still images use a soft mask; the animated overlays use a plain clip, which costs
   the browser far less per frame. */
const fadeMask = (mid, W, H, boxes, discs = [], extra = '') => `<filter id="${mid}b" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g filter="url(#${mid}b)">` +
  boxes.map(([x0, y0, x1, y1]) => `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(y1 - y0).toFixed(1)}" rx="8"/>`).join('') + '</g>' + discs.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}"/>`).join('') + extra + '</mask>';
const nameBox = id => { const [x, y] = EL[id], ls = NAME_LINES[id], z = PILLAR.has(id) ? 13 : 15, w = Math.max(...ls.map(l => l.length)) * z * .74 + 14; return [x - w / 2, y + LDY(id) - 17, x + w / 2, y + LDY(id) - 12 + ls.length * 19]; };
const BOOKS = [[140, 'LIBER III · USUS'], [322, 'LIBER II · MUTATIO ET CASUS'], [542, 'LIBER I · FUNDAMENTA']];
// everything except the names and the medallions (even-odd clip)
const clipNames = fid => `<clipPath id="cn"><path clip-rule="evenodd" d="M0 0H${MW}V${MH}H0Z` + DISC.map(d => { const [x0, y0, x1, y1] = nameBox(d.id), [x, y] = EL[d.id], q = d.id === fid ? 48 : 41;
  return `M${x0.toFixed(1)} ${y0}H${x1.toFixed(1)}V${y1}H${x0.toFixed(1)}ZM${x - q} ${y}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`; }).join('') + '"/></clipPath>';
// (the veil that dims the map is a still CSS layer, css/pages/map.css: inside the
// animated image the browser would repaint it in every frame)
const bookBox = ([y, t]) => [BL + 8, y - 14, BL + 14 + t.length * 8.7, y + 5];
const capBand = inner => `<rect x="${MC - 450}" y="823" width="900" height="74" fill="#0b0c0e" stroke="#b89b5e" stroke-opacity=".5"/>` + inner;

/* ---- routing: straight lines inside the bay; the side pillars' relations get
   a cubic curve chosen to avoid medallions, labels and the bay's own lines ---- */
const cub = (p0, c1, c2, p3, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1]]; };
const ROUTES = {};
// book captions inside the bay must stay legible
const TEXTBOXES = [[BL + 8, 126, BL + 190, 148], [BL + 8, 308, BL + 290, 330], [BL + 8, 528, BL + 230, 550]];
function obstacleScore(pts, a, b, others) {
  let sc = 0;
  for (const [x, y] of pts) {
    if (x < 30 || x > MW - 30 || y < 118 || y > 712) sc += 400;
    for (const bx of TEXTBOXES) if (x > bx[0] && x < bx[2] && y > bx[1] && y < bx[3]) sc += 300;
    for (const k in EL) { if (k === a || k === b) continue; const [nx, ny] = EL[k], d = Math.hypot(x - nx, y - ny); const rr = k === 'stoch' ? 74 : 58; if (d < rr) sc += 600 + (rr - d) * 30;
      const lw = Math.max(...NAME_LINES[k].map(l => l.length)) * 5.6 + 12, ly = LDY(k) - 16, lb = [nx - lw, ny + ly, nx + lw, ny + ly + 4 + NAME_LINES[k].length * 19]; if (x > lb[0] && x < lb[2] && y > lb[1] && y < lb[3]) sc += 500; }
    if (x > BL && x < BR) for (const yy of [300, 520]) { const d = Math.abs(y - yy); if (d < 16) sc += (16 - d) * 6; }
    if (x > BL - 10 && x < BR + 10 && y < 150) sc += 300;   // keep clear of the arch
    for (const q of others) for (const [ox, oy] of q) { if (Math.hypot(x - ox, y - oy) < 14) { sc += 25; break; } }
  }
  return sc;
}
// inside the bay: does the straight line run through somebody else's medallion?
const blocked = (a, b) => { const P1 = EL[a], P2 = EL[b]; if (P1[1] === P2[1]) return false;
  for (let k = 6; k <= 54; k++) { const x = P1[0] + (P2[0] - P1[0]) * k / 60, y = P1[1] + (P2[1] - P1[1]) * k / 60; for (const n in EL) if (n !== a && n !== b && Math.hypot(x - EL[n][0], y - EL[n][1]) < (n === 'stoch' ? 66 : 52)) return true; }
  return false; };
function routeOf(a, b, ty) {
  const key = a + '>' + b; if (ROUTES[key]) return ROUTES[key];
  const P1 = EL[a], P2 = EL[b];
  let r;
  if (PILLAR.has(a) && PILLAR.has(b) && P1[0] === P2[0]) {
    // two disciplines on the same pillar: a bow bulging outward, clear of the names
    const out = P1[0] < MC ? -1 : 1, bx = P1[0] + out * 112, c1 = [bx, P1[1] + 40], c2 = [bx, P2[1] - 40];
    r = { d: `M${P1[0]} ${P1[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${P2[0]} ${P2[1]}`, pt: t => cub(P1, c1, c2, P2, t) };
  } else if (PILLAR.has(a) || PILLAR.has(b) || blocked(a, b)) {
    const rnd = rng(key.length * 97 + P2[0]), others = Object.values(ROUTES).map(q => q.samples);
    let best = null; const span = PILLAR.has(a) || PILLAR.has(b) ? 520 : 200;
    for (let i = 0; i < 6000; i++) {
      const c1 = [P1[0] + (P2[0] - P1[0]) * (0.15 + rnd() * 0.5), P1[1] + (rnd() - 0.5) * span + (span < 500 ? (P2[1] - P1[1]) * .3 : 0)], c2 = [P2[0] + (P1[0] - P2[0]) * (0.05 + rnd() * 0.4), P2[1] + (rnd() - 0.5) * span + (span < 500 ? (P1[1] - P2[1]) * .3 : 0)];
      const pts = []; for (let k = 6; k <= 54; k++) pts.push(cub(P1, c1, c2, P2, k / 60));
      let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      const sc = obstacleScore(pts, a, b, others) + len * 0.08;
      if (!best || sc < best.sc) best = { sc, c1, c2 };
    }
    const { c1, c2 } = best, f = v => v.toFixed(1);
    r = { d: `M${P1[0]} ${P1[1]}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${P2[0]} ${P2[1]}`, pt: t => cub(P1, c1, c2, P2, t) };
  } else if (P1[1] === P2[1]) {
    const c = [(P1[0] + P2[0]) / 2, P1[1] - 46];
    r = { d: `M${P1[0]} ${P1[1]}Q${c[0]} ${c[1]} ${P2[0]} ${P2[1]}`, pt: t => { const u = 1 - t; return [u * u * P1[0] + 2 * u * t * c[0] + t * t * P2[0], u * u * P1[1] + 2 * u * t * c[1] + t * t * P2[1]]; } };
  } else r = { d: `M${P1[0]} ${P1[1]}L${P2[0]} ${P2[1]}`, pt: t => [P1[0] + (P2[0] - P1[0]) * t, P1[1] + (P2[1] - P1[1]) * t] };
  r.samples = []; for (let k = 4; k <= 56; k++) r.samples.push(r.pt(k / 60));
  return (ROUTES[key] = r);
}
// route bay-internal edges first, then the pillar relations (they avoid the rest)
const routeAll = () => { for (const [a, b, ty] of EDGES) if (![a, b].some(n => PILLAR.has(n))) routeOf(a, b, ty); for (const [a, b, ty] of EDGES) routeOf(a, b, ty); };


/* „Formalizacja · L∃∀N”: italic word, then Lean spelt with the quantifiers in the
   site's own capitals, between two tapering brass rules */
const leanMark = (x, y, k, col, rules = 74) => {
  // widths in em, read from the font files (Formalizacja in Cormorant italic, LEAN in Cinzel SemiBold)
  const s1 = 21 * k, s2 = 17 * k, ls = 2.4 * k, wa = 4.593 * s1 + .3 * 11, wb = 2.783 * s2 + 3 * ls, gap = 13 * k, w = wa + 2 * gap + wb, x0 = x - w / 2, xm = x0 + wa + gap, my = y - 5.5 * k;
  const dia = (cx, r, f) => `<path d="M${(cx - r).toFixed(1)} ${my.toFixed(1)}l${r} ${-r}l${r} ${r}l${-r} ${r}z" fill="${f}"/>`;
  const rule = s => { const x1 = x + s * (w / 2 + 16 * k), x2 = x1 + s * rules * k; return `<path d="M${x1.toFixed(1)} ${(my - .7).toFixed(1)}L${x2.toFixed(1)} ${my.toFixed(1)}L${x1.toFixed(1)} ${(my + .7).toFixed(1)}z" fill="#b89b5e"/>` + dia(x1, 2.4 * k, '#b89b5e'); };
  return (rules ? rule(-1) + rule(1) : '') + T(x0, y, 'Formalizacja', { f: 'cormi', s: 21 * k, fill: '#ece6da', ls: .3 }) + dia(xm, 2.6 * k, col) + T(xm + gap, y, 'L∃∀N', { f: 'cinzel6', s: 17 * k, fill: col, ls: 2.4 * k });
};

function mapBaseV2() {
  routeAll();
  const brass = '#b89b5e', mute = '#8f887c';
  const names = [...DISC.map(d => nameBox(d.id)), ...BOOKS.map(bookBox)], discs = DISC.map(d => [...EL[d.id], 41]);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><defs>${fadeMask('fade', MW, MH, names, discs)}${fadeMask('arch', MW, MH, names, discs, '<g fill="none" stroke="#000" stroke-width="7" stroke-linecap="round">' + EDGES.map(([a, b, ty]) => `<path d="${routeOf(a, b, ty).d}"/>`).join('') + '</g>')}</defs><g mask="url(#arch)">`;
  for (const x of [PLX, PRX]) s += `<rect x="${x}" y="120" width="156" height="640" fill="none" stroke="${brass}" stroke-opacity=".55"/><rect x="${x - 10}" y="100" width="176" height="20" fill="none" stroke="${brass}" stroke-opacity=".7"/><line x1="${x + 22}" y1="130" x2="${x + 22}" y2="750" stroke="${brass}" stroke-opacity=".18"/><line x1="${x + 134}" y1="130" x2="${x + 134}" y2="750" stroke="${brass}" stroke-opacity=".18"/>`;
  s += `<path d="M${BL} 300H${BR}M${BL} 520H${BR}" stroke="${brass}" stroke-opacity=".45"/><path d="M${BL} 296H${BR}M${BL} 516H${BR}" stroke="${brass}" stroke-opacity=".2"/>`;
  s += `<path d="M${BL} 760V120A${(BR - BL) / 2} 100 0 0 1 ${BR} 120V760" fill="none" stroke="${brass}" stroke-opacity=".65" stroke-width="1.4"/>`;
  s += `<rect x="40" y="760" width="${MW - 80}" height="26" fill="none" stroke="${brass}" stroke-opacity=".65"/>`;
  s += '</g>';
  s += `<rect x="${MC - 28}" y="742" width="56" height="56" fill="#0b0c0e" stroke="#c4452f" stroke-width="1.6"/><path d="M${MC - 9} 756V786M${MC - 9} 771H${MC + 14}" stroke="#c4452f" stroke-width="3" fill="none"/>`;
  s += T(MC, 66, 'MAPA ZALEŻNOŚCI', { f: 'cinzel', s: 26, a: 'middle', fill: '#ece6da', ls: 4 });
  [[PLX + 78, ['LIBER IV', 'PHILOSOPHIA', 'NATURALIS']], [PRX + 78, ['LIBER V', 'HOMO', 'LOQUENS']]].forEach(([x, ls]) => ls.forEach((t, i) => { s += T(x, 146 + i * 16, t, { f: 'cinzel', s: i ? 10 : 12, a: 'middle', fill: mute, ls: 2 }); }));
  s += leanMark(MC, 815.5, .88, '#e0624a');
  // relations, fading out around the names
  s += '<g mask="url(#fade)">';
  for (const [a, b, ty] of EDGES) { const Tt = RTYPES[ty]; s += `<path d="${routeOf(a, b, ty).d}" fill="none" stroke="${Tt[2]}" stroke-width="1.7" stroke-opacity=".7" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''} stroke-linecap="round"/>`; }
  s += '</g>';
  for (const [y, t] of BOOKS) s += T(BL + 14, y, t, { f: 'cinzel', s: 12, fill: mute, ls: 2 });
  for (const d of DISC) { const [x, y] = EL[d.id]; s += nameTag(d.id, x, y) + medallion(d.id, x, y, 36, false, false); }
  // (no legend: the colours and line styles of the relations speak for themselves)
  s += capBand(T(MC, 853, 'Najedź na dyscyplinę — zobaczysz, na czym się opiera i do czego prowadzi.', { f: 'cormi', s: 18, a: 'middle', fill: '#d9c08e' }) +
    T(MC, 879, 'Kliknij, aby otworzyć księgę.', { f: 'cormi', s: 16, a: 'middle', fill: '#bdb6a9' }));
  return s + '</svg>';
}

/* Poświata iskier to gradient, a nie filtr rozmycia: filtr w animowanym SVG
   przeglądarka liczy od nowa w każdej klatce. Profil = koło r 5 rozmyte σ 2,5. */
const GLOW = [[0, 0.865], [0.167, 0.778], [0.25, 0.674], [0.333, 0.541], [0.417, 0.396], [0.5, 0.262], [0.583, 0.154], [0.667, 0.0805], [0.833, 0.0147], [1, 0]];
function mapLife() {
  routeAll();
  const cols = [...new Set(EDGES.map(e => RTYPES[e[2]][2]))].sort();
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><defs>` + cols.map((c, i) =>
    `<radialGradient id="g${i}">` + GLOW.map(([o, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</radialGradient>').join('') + '</defs>';
  EDGES.forEach(([a, b, ty], i) => {
    const d = routeOf(a, b, ty).d, col = RTYPES[ty][2], dur = 5 + (i % 4);
    s += `<g><circle r="12" fill="url(#g${cols.indexOf(col)})"/><circle r="2.2" fill="#fff8e6"/><animateMotion dur="${dur}s" begin="${(-i * 1.3).toFixed(1)}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="${dur}s" begin="${(-i * 1.3).toFixed(1)}s" repeatCount="indefinite"/></g>`;
  });
  s += '<g fill="none" stroke="#e0624a" stroke-linejoin="round">' + [[11, 0.035], [9, 0.06], [7, 0.07], [5, 0.08], [3, 0.075]].map(([w, o]) =>
    `<rect x="${MC - 28}" y="742" width="56" height="56" stroke-width="${w}" stroke-opacity="${o}"/>`).join('') +
    '<animate attributeName="opacity" values="0;.9;0" dur="3.2s" repeatCount="indefinite"/></g>';
  return s + '</svg>';
}

function wrapList(items, maxW, font) {
  const c = document.createElement('canvas').getContext('2d'); c.font = font;
  const lines = []; let cur = '';
  for (const it of items) { const t = cur ? cur + '  ·  ' + it : it; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = it; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

function mapFocus(id) {
  routeAll();
  const D = byIdG[id], P = D.pal, [fx, fy] = EL[id];
  const mine = EDGES.filter(e => e[0] === id || e[1] === id);
  const nb = new Set(mine.map(e => e[0] === id ? e[1] : e[0]));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><style>.fl{animation:f 1.2s linear infinite}@keyframes f{to{stroke-dashoffset:-30}}.in{animation:i .35s ease-out both}@keyframes i{from{opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
    `<defs><radialGradient id="w">` + GLOW.map(([o, a]) => `<stop offset="${o}" stop-color="#fff8e6" stop-opacity="${a}"/>`).join('') + `</radialGradient><radialGradient id="h"><stop offset=".5" stop-color="${P.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${P.accent}" stop-opacity="0"/></radialGradient>${clipNames(id)}</defs><g class="in">`;
  s += '<g clip-path="url(#cn)">'; let sparks = '';
  // relations of the focused discipline, flowing from support to supported
  for (const [a, b, ty, lab] of mine) {
    const Tt = RTYPES[ty], d = routeOf(a, b, ty).d;
    s += `<path d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="15" stroke-opacity=".07" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="8" stroke-opacity=".17" stroke-linecap="round"/>`;
    s += `<path class="fl" d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${Tt[3] ? Tt[3].split(' ').map(v => +v * 1.6).join(' ') : '18 12'}"/>`;
    sparks += `<g><circle r="17" fill="url(#w)"/><circle r="5" fill="#fff8e6"/><animateMotion dur="2.2s" repeatCount="indefinite" path="${d}"/></g>`;
  }
  s += '</g>' + sparks;
  // concept labels on pills, placed along each edge where they collide with nothing
  const boxes = [];
  for (const k in EL) { const [x, y] = EL[k]; const q = k === id ? 62 : 52; boxes.push([x - q, y - q, x + q, y + q], [x - 86, y + LDY(k) - 16, x + 86, y + LDY(k) - 12 + NAME_LINES[k].length * 19]); }
  const cover = b => { let c = (b[0] < 12 ? 9e3 : 0) + (b[2] > MW - 12 ? 9e3 : 0); for (const o of boxes) c += Math.max(0, Math.min(b[2], o[2] + 5) - Math.max(b[0], o[0] - 5)) * Math.max(0, Math.min(b[3], o[3] + 3) - Math.max(b[1], o[1] - 3)); return c; };
  // every label takes the place that covers least and strays least from its line; long labels choose first
  for (const [a, b, ty, lab] of [...mine].sort((p, q) => q[3].length - p[3].length)) {
    const Tt = RTYPES[ty], w = lab.length * 8.2 + 24; let best = null;
    for (let u = .2; u <= .9; u += .02) for (const dy of [0, -14, 14, -26, 26, -42, 42, -58, 58]) for (const dx of [0, -18, 18, -40, 40]) {
      const [x0, y0] = routeOf(a, b, ty).pt(a === id ? u : 1 - u), x = x0 + dx, y = y0 + dy, bx = [x - w / 2, y - 14, x + w / 2, y + 14];
      const c = cover(bx) * 2 + Math.abs(dy) * 1.6 + Math.abs(dx) * 1.2 + Math.abs(u - .58) * 60; if (!best || c < best[0]) best = [c, x, y, bx];
    }
    const [, mx, my, bx] = best; boxes.push(bx);
    s += `<rect x="${(mx - w / 2).toFixed(1)}" y="${(my - 13).toFixed(1)}" width="${w.toFixed(1)}" height="26" rx="13" fill="#0b0c0e" stroke="${Tt[2]}" stroke-width="1.2"/>` + T(mx, my + 5, lab, { f: 'cormi', s: 17, a: 'middle', fill: Tt[2] });
  }
  // neighbours and the focused medallion
  for (const n of nb) { const [x, y] = EL[n]; s += nameTag(n, x, y) + medallion(n, x, y, 36, false, false); }
  s += `<circle cx="${fx}" cy="${fy}" r="48" fill="none" stroke="${P.accent}" stroke-width="2"><animate attributeName="r" values="46;70" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
  s += `<circle cx="${fx}" cy="${fy}" r="74" fill="url(#h)"/>${medallion(id, fx, fy, 44, true, false)}`;
  s += nameTag(id, fx, fy, P.accent);
  // caption: name, then what it rests on and what it leads to
  const inc = mine.filter(e => e[1] === id).map(e => byIdG[e[0]].short), out = mine.filter(e => e[0] === id).map(e => byIdG[e[1]].short);
  let cap = T(MC, 845, `${D.n}  ·  ${D.short.toUpperCase()}  ·  `, { f: 'cinzel', s: 14, a: 'end', fill: P.accent, ls: 1 }) + T(MC, 845, D.epithet, { f: 'cormi', s: 17, fill: P.accent });
  const rows = []; if (inc.length) rows.push('opiera się na: ' + inc.join(', ')); if (out.length) rows.push('prowadzi do: ' + out.join(', '));
  rows.forEach((r, i) => { cap += T(MC, rows.length === 1 ? 876 : 867 + i * 22, r, { f: 'cormi', s: 16, a: 'middle', fill: '#ece6da' }); });
  s += '</g>' + capBand(cap);
  return s + '</svg>';
}

/* the cornerstone ⊢ : formalisation under every discipline → Lean 4 */
function mapFocusLean() {
  const R = '#e0624a', kx = MC, ky = 770;
  // the typed proof is centred in the caption band (MC - 450 ... MC + 450)
  const CODE = 'theorem add_comm (a b : ℕ) : a + b = b + a := by omega', CW = Math.ceil(CODE.length * 9.05) + 6, CX0 = Math.round(MC - (CW + 130) / 2);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><style>.fl{animation:f 1.4s linear infinite}@keyframes f{to{stroke-dashoffset:-26}}.in{animation:i .35s ease-out both}@keyframes i{from{opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
    `<defs><radialGradient id="w">` + GLOW.map(([o, a]) => `<stop offset="${o}" stop-color="#ffb9a4" stop-opacity="${a}"/>`).join('') + '</radialGradient>' +
    `<clipPath id="ty"><rect x="${CX0}" y="852" width="0" height="22"><animate attributeName="width" values="0;0;${CW};${CW}" keyTimes="0;.08;.55;1" dur="8s" repeatCount="indefinite"/></rect></clipPath>${clipNames()}</defs><g class="in">`;
  s += '<g clip-path="url(#cn)">';
  let rays = '';
  // rays: every discipline stands on the cornerstone
  DISC.forEach((d, i) => { const [x, y] = EL[d.id], path = `M${kx} ${ky - 30}Q${(kx + x) / 2} ${(ky + y) / 2 + 60} ${x} ${y + 40}`;
    s += `<path class="fl" d="${path}" fill="none" stroke="${R}" stroke-width="1.8" stroke-opacity=".75" stroke-dasharray="3 10"/>`;
    rays += `<g><circle r="12" fill="url(#w)"/><circle r="3.4" fill="#ffd2c4"/><animateMotion dur="2.6s" begin="${(-i * 0.26).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></g>`; });
  s += '</g>' + rays;
  DISC.forEach(d => { const [x, y] = EL[d.id];
    s += nameTag(d.id, x, y) + medallion(d.id, x, y, 36, false, false); });
  // the keystone, glowing, with expanding squares
  for (let k = 0; k < 3; k++) s += `<rect x="${kx - 28}" y="${ky - 28}" width="56" height="56" fill="none" stroke="${R}" stroke-width="2" style="transform-box:fill-box;transform-origin:center"><animateTransform attributeName="transform" type="scale" values="1;2.4" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/></rect>`;
  s += [[16, .06], [11, .10], [7, .16]].map(([w, o]) => `<rect x="${kx - 30}" y="${ky - 30}" width="60" height="60" fill="none" stroke="${R}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round"/>`).join('');
  s += `<g><rect x="${kx - 30}" y="${ky - 30}" width="60" height="60" fill="#0b0c0e" stroke="${R}" stroke-width="2.4"/><path d="M${kx - 10} ${ky - 15}V${ky + 15}M${kx - 10} ${ky}H${kx + 14}" stroke="${R}" stroke-width="3.4" fill="none"/></g>`;
  s += '</g>';
  // caption: a proof is typed and checked
  let cap = leanMark(MC, 847, 1, R, 120);
  cap += `<g clip-path="url(#ty)">${T(CX0, 868, CODE, { f: 'mono', s: 15, fill: '#ece6da' })}</g>`;
  cap += `<rect x="${CX0}" y="853" width="9" height="18" fill="${R}"><animate attributeName="x" values="${CX0};${CX0};${CX0 + CW};${CX0 + CW}" keyTimes="0;.08;.55;1" dur="8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></rect>`;
  cap += `<g><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.58;.62;.95;1" dur="8s" repeatCount="indefinite"/>${T(CX0 + CW + 130, 868, '✓ no goals', { f: 'mono', s: 15, a: 'end', fill: '#7ccf8a' })}</g>`;
  cap += T(MC, 890, 'otwiera: Informatyka i logika / Lean 4 proof assistant', { f: 'cormi', s: 16, a: 'middle', fill: '#bdb6a9' });
  return s + capBand(cap) + '</svg>';
}

/* phone map: the books stacked, five rows, the cornerstone at the bottom */
const MOB_W = 600, MOB_H = 1520;
const MOB_ROWS = [['LIBER III · USUS', ['fin', 'econ', 'ml'], 150], ['LIBER II · MUTATIO ET CASUS', ['prob', 'stoch', 'dyn'], 420], ['LIBER I · FUNDAMENTA', ['analiza', 'algebra', 'informatyka'], 690],
  ['LIBER IV · PHILOSOPHIA NATURALIS', ['filozofia', 'fizyka'], 960], ['LIBER V · HOMO LOQUENS', ['lingwistyka', 'czlowiek'], 1230]];
const MOB_KEY = 1380;
function mobPos() { const pos = {}; MOB_ROWS.forEach(([lab, ids, y]) => ids.forEach((id, i) => { pos[id] = [MOB_W / 2 + (i - (ids.length - 1) / 2) * 190, y]; })); return pos; }
function mapMobileV2() {
  const pos = mobPos(); let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MOB_W} ${MOB_H}">`;
  s += T(300, 52, 'MAPA ZALEŻNOŚCI', { f: 'cinzel', s: 26, a: 'middle', ls: 4 });
  const ML = { ...NAME_LINES, lingwistyka: ['LINGWISTYKA', 'I MODELE JĘZYK.'] };
  const boxes = [...DISC.map(d => { const [x, y] = pos[d.id], w = Math.max(...ML[d.id].map(l => l.length)) * 9.4 + 16; return [x - w / 2, y + 54, x + w / 2, y + 62 + ML[d.id].length * 18]; }), ...MOB_ROWS.map(([lab, , y]) => [300 - lab.length * 6, y - 86, 300 + lab.length * 6, y - 64])];
  s += `<defs>${fadeMask('fade', MOB_W, MOB_H, boxes, DISC.map(d => [...pos[d.id], 47]))}</defs><g mask="url(#fade)">`;
  for (const [a, b, ty] of EDGES) { if (ty === 'epi' || ty === 'meth' || PILLAR.has(a)) continue; const Tt = RTYPES[ty]; const [x1, y1] = pos[a], [x2, y2] = pos[b]; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${Tt[2]}" stroke-width="2" stroke-opacity=".5" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''}/>`; }
  s += '</g>';
  MOB_ROWS.forEach(([lab, , y]) => { s += `<line x1="40" y1="${y - 92}" x2="560" y2="${y - 92}" stroke="#b89b5e" stroke-opacity=".4"/>` + T(300, y - 70, lab, { f: 'cinzel', s: 15, a: 'middle', fill: '#8f887c', ls: 2 }); });
  for (const d of DISC) { const [x, y] = pos[d.id]; s += medallion(d.id, x, y, 42, false, false); ML[d.id].forEach((l, i) => { s += T(x, y + 70 + i * 18, l, { f: 'cinzel', s: 13, a: 'middle', ls: .5 }); }); }
  s += `<rect x="272" y="${MOB_KEY}" width="56" height="56" fill="#0b0c0e" stroke="#c4452f" stroke-width="1.6"/><path d="M291 ${MOB_KEY + 14}V${MOB_KEY + 44}M291 ${MOB_KEY + 29}H314" stroke="#c4452f" stroke-width="3" fill="none"/>`;
  s += leanMark(300, MOB_KEY + 84, 1.12, '#e0624a', 60);
  return s + '</svg>';
}

/* node boxes as percentages of the map, for the CSS hit areas */
function mapNodeBoxes() {
  const o = {}; for (const id in EL) { const [x, y] = EL[id], up = 46; o[id] = { left: +((x - 88) / MW * 100).toFixed(2), top: +((y - up) / MH * 100).toFixed(2), w: +(176 / MW * 100).toFixed(2), h: +((104 + up) / MH * 100).toFixed(2) }; }
  // phone map (MOB_W × MOB_H)
  const m = {}, pos = mobPos();
  for (const id in pos) { const [x, y] = pos[id]; m[id] = { left: +((x - 90) / MOB_W * 100).toFixed(2), top: +((y - 48) / MOB_H * 100).toFixed(2), w: +(180 / MOB_W * 100).toFixed(2), h: +(150 / MOB_H * 100).toFixed(2) }; }
  o.lean = { left: +((MC - 125) / MW * 100).toFixed(2), top: +(734 / MH * 100).toFixed(2), w: +(250 / MW * 100).toFixed(2), h: +(90 / MH * 100).toFixed(2) };
  m.lean = { left: +((300 - 110) / MOB_W * 100).toFixed(2), top: +((MOB_KEY - 8) / MOB_H * 100).toFixed(2), w: +(220 / MOB_W * 100).toFixed(2), h: +(110 / MOB_H * 100).toFixed(2) };
  return { desktop: o, phone: m };
}
