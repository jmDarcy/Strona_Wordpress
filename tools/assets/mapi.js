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
  prob: [660, 410], dyn: [980, 410],
  analiza: [500, 632], algebra: [820, 632], informatyka: [1140, 632],
  filozofia: [150, 360], lingwistyka: [1490, 360]
};
const NAME_LINES = { analiza: ['ANALIZA'], algebra: ['ALGEBRA', 'I GEOMETRIA'], informatyka: ['INFORMATYKA', 'I LOGIKA'], prob: ['PROBABILISTYKA', 'I STATYSTYKA'], dyn: ['UKŁADY', 'DYNAMICZNE'], fin: ['MATEMATYKA FIN.', 'I AKTUARIALNA'], econ: ['EKONOMIA', 'I EKONOMETRIA'], ml: ['MACHINE LEARNING', 'I DATA SCIENCE'], filozofia: ['FILOZOFIA'], lingwistyka: ['LINGWISTYKA', 'I MODELE JĘZYKOWE'] };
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
    for (const k in EL) { if (k === a || k === b) continue; const [nx, ny] = EL[k], d = Math.hypot(x - nx, y - ny); if (d < 58) sc += 600 + (58 - d) * 30;
      const lb = [nx - 92, ny + 48, nx + 92, ny + (NAME_LINES[k].length > 1 ? 104 : 84)]; if (x > lb[0] && x < lb[2] && y > lb[1] && y < lb[3]) sc += 500; }
    if (x > BL && x < BR) for (const yy of [300, 520]) { const d = Math.abs(y - yy); if (d < 16) sc += (16 - d) * 6; }
    if (x > BL - 10 && x < BR + 10 && y < 150) sc += 300;   // keep clear of the arch
    for (const q of others) for (const [ox, oy] of q) { if (Math.hypot(x - ox, y - oy) < 14) { sc += 25; break; } }
  }
  return sc;
}
function routeOf(a, b, ty) {
  const key = a + '>' + b; if (ROUTES[key]) return ROUTES[key];
  const P1 = EL[a], P2 = EL[b];
  let r;
  if (a === 'filozofia' || b === 'filozofia' || a === 'lingwistyka' || b === 'lingwistyka') {
    const rnd = rng(key.length * 97 + P2[0]), others = Object.values(ROUTES).map(q => q.samples);
    let best = null;
    for (let i = 0; i < 6000; i++) {
      const c1 = [P1[0] + (P2[0] - P1[0]) * (0.15 + rnd() * 0.5), P1[1] + (rnd() - 0.5) * 520], c2 = [P2[0] + (P1[0] - P2[0]) * (0.05 + rnd() * 0.4), P2[1] + (rnd() - 0.5) * 520];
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
const routeAll = () => { for (const [a, b, ty] of EDGES) if (![a, b].some(n => n === 'filozofia' || n === 'lingwistyka')) routeOf(a, b, ty); for (const [a, b, ty] of EDGES) routeOf(a, b, ty); };


function mapBaseV2() {
  routeAll();
  const brass = '#b89b5e', mute = '#8f887c';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}">`;
  for (const x of [PLX, PRX]) s += `<rect x="${x}" y="120" width="156" height="640" fill="none" stroke="${brass}" stroke-opacity=".55"/><rect x="${x - 10}" y="100" width="176" height="20" fill="none" stroke="${brass}" stroke-opacity=".7"/><line x1="${x + 22}" y1="130" x2="${x + 22}" y2="750" stroke="${brass}" stroke-opacity=".18"/><line x1="${x + 134}" y1="130" x2="${x + 134}" y2="750" stroke="${brass}" stroke-opacity=".18"/>`;
  s += `<path d="M${BL} 300H${BR}M${BL} 520H${BR}" stroke="${brass}" stroke-opacity=".45"/><path d="M${BL} 296H${BR}M${BL} 516H${BR}" stroke="${brass}" stroke-opacity=".2"/>`;
  s += `<path d="M${BL} 760V120A${(BR - BL) / 2} 100 0 0 1 ${BR} 120V760" fill="none" stroke="${brass}" stroke-opacity=".65" stroke-width="1.4"/>`;
  s += `<rect x="40" y="760" width="${MW - 80}" height="26" fill="none" stroke="${brass}" stroke-opacity=".65"/>`;
  s += `<rect x="${MC - 28}" y="742" width="56" height="56" fill="#0b0c0e" stroke="#c4452f" stroke-width="1.6"/><path d="M${MC - 9} 756V786M${MC - 9} 771H${MC + 14}" stroke="#c4452f" stroke-width="3" fill="none"/>`;
  s += T(MC, 66, 'MAPA ZALEŻNOŚCI', { f: 'cinzel', s: 26, a: 'middle', fill: '#ece6da', ls: 4 });
  s += T(BL + 14, 140, 'LIBER III · USUS', { f: 'cinzel', s: 12, fill: mute, ls: 2 }) + T(BL + 14, 322, 'LIBER II · MUTATIO ET CASUS', { f: 'cinzel', s: 12, fill: mute, ls: 2 }) + T(BL + 14, 542, 'LIBER I · FUNDAMENTA', { f: 'cinzel', s: 12, fill: mute, ls: 2 });
  s += T(PLX + 78, 150, 'LIBER IV', { f: 'cinzel', s: 12, a: 'middle', fill: mute, ls: 2 }) + T(PRX + 78, 150, 'LIBER IV', { f: 'cinzel', s: 12, a: 'middle', fill: mute, ls: 2 });
  s += T(MC, 815, 'formalizacja: kamień węgielny · Lean 4', { f: 'mono', s: 12, a: 'middle', fill: '#c4452f' });
  // relations: a dark casing first, so the architecture's lines stop where a relation crosses them
  for (const [a, b, ty] of EDGES) s += `<path d="${routeOf(a, b, ty).d}" fill="none" stroke="#0b0c0e" stroke-width="7" stroke-linecap="round"/>`;
  for (const [a, b, ty] of EDGES) { const Tt = RTYPES[ty]; s += `<path d="${routeOf(a, b, ty).d}" fill="none" stroke="${Tt[2]}" stroke-width="1.7" stroke-opacity=".7" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''} stroke-linecap="round"/>`; }
  for (const d of DISC) { const [x, y] = EL[d.id]; s += medallion(d.id, x, y, 36, false, false);
    NAME_LINES[d.id].forEach((l, i) => { s += T(x, y + 64 + i * 19, l, { f: 'cinzel', s: d.id === 'filozofia' || d.id === 'lingwistyka' ? 13 : 15, a: 'middle', fill: '#ece6da', ls: 1 }); }); }
  // legend: „połączenia: fundamentalne · teoria → zastosowanie · …”
  const keys = ['fund', 'appl', 'meth', 'comp', 'epi'], widths = { fund: 150, appl: 205, meth: 160, comp: 150, epi: 175 };
  const total = 118 + keys.reduce((u, k) => u + widths[k] + 48, 0); let lx = MC - total / 2;
  s += T(lx, 740, 'POŁĄCZENIA:', { f: 'cinzel', s: 12, fill: mute, ls: 2 }); lx += 118;
  for (const k of keys) { const Tt = RTYPES[k]; s += `<path d="M${lx} 735 ${k === 'epi' ? `Q${lx + 18} 722 ${lx + 36} 735` : `L${lx + 36} 735`}" fill="none" stroke="${Tt[2]}" stroke-width="2" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''}/>` + T(lx + 44, 740, Tt[0].toLowerCase(), { f: 'cormi', s: 17, fill: Tt[2] }); lx += widths[k] + 48; }
  s += capBand(T(MC, 853, 'Najedź na dyscyplinę — zobaczysz, na czym się opiera i do czego prowadzi.', { f: 'cormi', s: 18, a: 'middle', fill: '#d9c08e' }) +
    T(MC, 879, 'Kliknij, aby otworzyć księgę.', { f: 'cormi', s: 16, a: 'middle', fill: '#bdb6a9' }));
  return s + '</svg>';
}

function mapLife() {
  routeAll();
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><defs><filter id="g" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="2.5"/></filter></defs>`;
  EDGES.forEach(([a, b, ty], i) => {
    const d = routeOf(a, b, ty).d, col = RTYPES[ty][2], dur = 5 + (i % 4);
    s += `<g><circle r="5" fill="${col}" filter="url(#g)"/><circle r="2.2" fill="#fff8e6"/><animateMotion dur="${dur}s" begin="${(-i * 1.3).toFixed(1)}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="${dur}s" begin="${(-i * 1.3).toFixed(1)}s" repeatCount="indefinite"/></g>`;
  });
  s += `<rect x="${MC - 28}" y="742" width="56" height="56" fill="none" stroke="#e0624a" stroke-width="2" filter="url(#g)"><animate attributeName="opacity" values="0;.9;0" dur="3.2s" repeatCount="indefinite"/></rect>`;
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
    `<defs><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g class="in">`;
  // veil over everything except the caption band
  s += `<rect width="${MW}" height="822" fill="#0b0c0e" fill-opacity=".66"/>`;
  // relations of the focused discipline, flowing from support to supported
  for (const [a, b, ty, lab] of mine) {
    const Tt = RTYPES[ty], d = routeOf(a, b, ty).d;
    s += `<path d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="7" stroke-opacity=".18" stroke-linecap="round"/>`;
    s += `<path class="fl" d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${Tt[3] ? Tt[3].split(' ').map(v => +v * 1.6).join(' ') : '18 12'}" filter="url(#g)"/>`;
    s += `<g><circle r="6" fill="#fff8e6" filter="url(#g)"/><animateMotion dur="2.2s" repeatCount="indefinite" path="${d}"/></g>`;
  }
  // concept labels on pills, placed along each edge where they collide with nothing
  const boxes = [];
  for (const k in EL) { const [x, y] = EL[k]; boxes.push([x - 52, y - 52, x + 52, y + 52], [x - 86, y + 50, x + 86, y + (NAME_LINES[k].length > 1 ? 100 : 80)]); }
  const hit = (b) => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const pointOn = (a, b, ty, t) => routeOf(a, b, ty).pt(t);
  for (const [a, b, ty, lab] of mine) {
    const Tt = RTYPES[ty], w = lab.length * 8.2 + 24; let best = null;
    for (const t0 of [.6, .72, .48, .82, .38, .9, .3]) {
      const t = a === id ? t0 : 1 - t0, [mx, my] = pointOn(a, b, ty, t), bx = [mx - w / 2, my - 14, mx + w / 2, my + 14];
      if (!hit(bx)) { best = [mx, my, bx]; break; } if (!best) best = [mx, my, bx];
    }
    const [mx, my, bx] = best; boxes.push(bx);
    s += `<rect x="${(mx - w / 2).toFixed(1)}" y="${(my - 13).toFixed(1)}" width="${w.toFixed(1)}" height="26" rx="13" fill="#0b0c0e" stroke="${Tt[2]}" stroke-width="1.2"/>` + T(mx, my + 5, lab, { f: 'cormi', s: 17, a: 'middle', fill: Tt[2] });
  }
  // neighbours and the focused medallion
  for (const n of nb) { const [x, y] = EL[n]; s += medallion(n, x, y, 36, false, false); NAME_LINES[n].forEach((l, i) => { s += T(x, y + 64 + i * 19, l, { f: 'cinzel', s: n === 'filozofia' || n === 'lingwistyka' ? 13 : 15, a: 'middle', fill: '#ece6da', ls: 1 }); }); }
  s += `<circle cx="${fx}" cy="${fy}" r="48" fill="none" stroke="${P.accent}" stroke-width="2"><animate attributeName="r" values="46;70" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
  s += `<g filter="url(#g)">${medallion(id, fx, fy, 44, true, false)}</g>`;
  const nl = NAME_LINES[id], fsz = id === 'filozofia' || id === 'lingwistyka' ? 13 : 15;
  s += `<rect x="${fx - 92}" y="${fy + 49}" width="184" height="${nl.length * 19 + 8}" fill="#0b0c0e" fill-opacity=".9"/>`;
  nl.forEach((l, i) => { s += T(fx, fy + 64 + i * 19, l, { f: 'cinzel', s: fsz, a: 'middle', fill: P.accent, ls: 1 }); });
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
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><style>.fl{animation:f 1.4s linear infinite}@keyframes f{to{stroke-dashoffset:-26}}.in{animation:i .35s ease-out both}@keyframes i{from{opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
    `<defs><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    `<clipPath id="ty"><rect x="330" y="852" width="0" height="22"><animate attributeName="width" values="0;0;520;520" keyTimes="0;.08;.55;1" dur="8s" repeatCount="indefinite"/></rect></clipPath></defs><g class="in">`;
  s += `<rect width="${MW}" height="822" fill="#0b0c0e" fill-opacity=".7"/>`;
  // rays: every discipline stands on the cornerstone
  DISC.forEach((d, i) => { const [x, y] = EL[d.id], path = `M${kx} ${ky - 30}Q${(kx + x) / 2} ${(ky + y) / 2 + 60} ${x} ${y + 40}`;
    s += `<path class="fl" d="${path}" fill="none" stroke="${R}" stroke-width="1.8" stroke-opacity=".75" stroke-dasharray="3 10"/>`;
    s += `<circle r="4" fill="#ffd2c4" filter="url(#g)"><animateMotion dur="2.6s" begin="${(-i * 0.26).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></circle>`; });
  DISC.forEach(d => { const [x, y] = EL[d.id];
    s += medallion(d.id, x, y, 36, false, false);
    NAME_LINES[d.id].forEach((l, j) => { s += T(x, y + 64 + j * 19, l, { f: 'cinzel', s: d.id === 'filozofia' || d.id === 'lingwistyka' ? 13 : 15, a: 'middle', fill: '#ece6da', ls: 1 }); }); });
  // the keystone, glowing, with expanding squares
  for (let k = 0; k < 3; k++) s += `<rect x="${kx - 28}" y="${ky - 28}" width="56" height="56" fill="none" stroke="${R}" stroke-width="2" style="transform-box:fill-box;transform-origin:center"><animateTransform attributeName="transform" type="scale" values="1;2.4" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/></rect>`;
  s += `<g filter="url(#g)"><rect x="${kx - 30}" y="${ky - 30}" width="60" height="60" fill="#0b0c0e" stroke="${R}" stroke-width="2.4"/><path d="M${kx - 10} ${ky - 15}V${ky + 15}M${kx - 10} ${ky}H${kx + 14}" stroke="${R}" stroke-width="3.4" fill="none"/></g>`;
  s += `<rect x="${kx - 150}" y="803" width="300" height="17" fill="#0b0c0e"/>` + T(kx, 815, 'formalizacja: kamień węgielny · Lean 4', { f: 'mono', s: 12, a: 'middle', fill: R });
  s += '</g>';
  // caption: a proof is typed and checked
  let cap = T(MC, 845, '⊢  FORMALIZACJA · LEAN 4  ·  ', { f: 'cinzel', s: 14, a: 'end', fill: R, ls: 1 }) + T(MC, 845, 'każde twierdzenie sprawdzone przez maszynę', { f: 'cormi', s: 17, fill: R });
  cap += `<g clip-path="url(#ty)">${T(330, 868, 'theorem add_comm (a b : ℕ) : a + b = b + a := by omega', { f: 'mono', s: 15, fill: '#ece6da' })}</g>`;
  cap += `<rect x="330" y="853" width="9" height="18" fill="${R}"><animate attributeName="x" values="330;330;850;850" keyTimes="0;.08;.55;1" dur="8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></rect>`;
  cap += `<g><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.58;.62;.95;1" dur="8s" repeatCount="indefinite"/>${T(1170, 868, '✓ no goals', { f: 'mono', s: 15, a: 'end', fill: '#7ccf8a' })}</g>`;
  cap += T(MC, 890, 'otwiera: Informatyka i logika / Lean 4 proof assistant', { f: 'cormi', s: 16, a: 'middle', fill: '#bdb6a9' });
  return s + capBand(cap) + '</svg>';
}

/* phone map with the cornerstone added at the bottom */
function mapMobileV2() {
  let s = mapMobile().replace('viewBox="0 0 600 1120"', 'viewBox="0 0 600 1200"').replace(/<\/svg>$/, '');
  s += `<rect x="272" y="1104" width="56" height="56" fill="#0b0c0e" stroke="#c4452f" stroke-width="1.6"/><path d="M291 1118V1148M291 1133H314" stroke="#c4452f" stroke-width="3" fill="none"/>`;
  s += T(300, 1184, 'formalizacja · Lean 4', { f: 'mono', s: 14, a: 'middle', fill: '#c4452f' });
  return s + '</svg>';
}

/* node boxes as percentages of the map, for the CSS hit areas */
function mapNodeBoxes() {
  const o = {}; for (const id in EL) { const [x, y] = EL[id]; o[id] = { left: +((x - 88) / MW * 100).toFixed(2), top: +((y - 46) / MH * 100).toFixed(2), w: +(176 / MW * 100).toFixed(2), h: +(150 / MH * 100).toFixed(2) }; }
  // phone map 600 × 1120
  const rows = [[['fin', 'econ', 'ml'], 150], [['prob', 'dyn'], 420], [['analiza', 'algebra', 'informatyka'], 690], [['filozofia', 'lingwistyka'], 960]]; const m = {};
  rows.forEach(([ids, y]) => ids.forEach((id, i) => { const x = 300 + (i - (ids.length - 1) / 2) * 190; m[id] = { left: +((x - 90) / 600 * 100).toFixed(2), top: +((y - 48) / 1200 * 100).toFixed(2), w: +(180 / 600 * 100).toFixed(2), h: +(150 / 1200 * 100).toFixed(2) }; }));
  o.lean = { left: +((MC - 125) / MW * 100).toFixed(2), top: +(734 / MH * 100).toFixed(2), w: +(250 / MW * 100).toFixed(2), h: +(90 / MH * 100).toFixed(2) };
  m.lean = { left: +((300 - 110) / 600 * 100).toFixed(2), top: +(1096 / 1200 * 100).toFixed(2), w: +(220 / 600 * 100).toFixed(2), h: +(100 / 1200 * 100).toFixed(2) };
  return { desktop: o, phone: m };
}
