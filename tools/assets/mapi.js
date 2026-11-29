/* Codex Illuminatus · v2 interactive map.
   base.svg   — the elevation (1180 × 900) incl. a caption band at the bottom
   life.svg   — ambient sparks travelling along every relation (motion only)
   focus/<id> — overlay shown while a node (a real Kubio button) is hovered/focused
   Loaded after generator.js (uses ELEV, EDGES, RTYPES, medallion, T, byIdG). */

const MW = 1180, MH = 900;
const NAME_LINES = { analiza: ['ANALIZA'], algebra: ['ALGEBRA', 'I GEOMETRIA'], informatyka: ['INFORMATYKA', 'I LOGIKA'], prob: ['PROBABILISTYKA', 'I STATYSTYKA'], dyn: ['UKŁADY', 'DYNAMICZNE'], fin: ['MATEMATYKA FIN.', 'I AKTUARIALNA'], econ: ['EKONOMIA', 'I EKONOMETRIA'], ml: ['MACHINE LEARNING', 'I DATA SCIENCE'], filozofia: ['FILOZOFIA'], lingwistyka: ['LINGWISTYKA', 'I MODELE JĘZYKOWE'] };
const capBand = inner => `<rect x="200" y="823" width="780" height="74" fill="#0b0c0e" stroke="#b89b5e" stroke-opacity=".5"/>` + inner;

function mapBaseV2() {
  // the v1 elevation, re-framed to 1180 × 900, plus the caption band
  let s = mapSVG(null, false).replace('viewBox="0 0 1180 820"', `viewBox="0 0 ${MW} ${MH}"`).replace(/<\/svg>$/, '');
  s += capBand(T(590, 853, 'Najedź na dyscyplinę — zobaczysz, na czym się opiera i do czego prowadzi.', { f: 'cormi', s: 18, a: 'middle', fill: '#d9c08e' }) +
    T(590, 879, 'Kliknij, aby otworzyć księgę.', { f: 'cormi', s: 16, a: 'middle', fill: '#bdb6a9' }));
  return s + '</svg>';
}

function mapLife() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><defs><filter id="g" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="2.5"/></filter></defs>`;
  EDGES.forEach(([a, b, ty], i) => {
    const d = edgePath(a, b, ty, ELEV[a], ELEV[b]), col = RTYPES[ty][2], dur = 5 + (i % 4);
    s += `<g><circle r="5" fill="${col}" filter="url(#g)"/><circle r="2.2" fill="#fff8e6"/><animateMotion dur="${dur}s" begin="${(-i * 1.3).toFixed(1)}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="${dur}s" begin="${(-i * 1.3).toFixed(1)}s" repeatCount="indefinite"/></g>`;
  });
  return s + '</svg>';
}

function wrapList(items, maxW, font) {
  const c = document.createElement('canvas').getContext('2d'); c.font = font;
  const lines = []; let cur = '';
  for (const it of items) { const t = cur ? cur + '  ·  ' + it : it; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = it; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

function mapFocus(id) {
  const D = byIdG[id], P = D.pal, [fx, fy] = ELEV[id];
  const mine = EDGES.filter(e => e[0] === id || e[1] === id);
  const nb = new Set(mine.map(e => e[0] === id ? e[1] : e[0]));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}"><style>.fl{animation:f 1.2s linear infinite}@keyframes f{to{stroke-dashoffset:-30}}.in{animation:i .35s ease-out both}@keyframes i{from{opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
    `<defs><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g class="in">`;
  // veil over everything except the caption band
  s += `<rect width="${MW}" height="822" fill="#0b0c0e" fill-opacity=".66"/>`;
  // relations of the focused discipline, flowing from support to supported
  for (const [a, b, ty, lab] of mine) {
    const Tt = RTYPES[ty], d = edgePath(a, b, ty, ELEV[a], ELEV[b]);
    s += `<path d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="7" stroke-opacity=".18" stroke-linecap="round"/>`;
    s += `<path class="fl" d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${Tt[3] ? Tt[3].split(' ').map(v => +v * 1.6).join(' ') : '18 12'}" filter="url(#g)"/>`;
    s += `<g><circle r="6" fill="#fff8e6" filter="url(#g)"/><animateMotion dur="2.2s" repeatCount="indefinite" path="${d}"/></g>`;
  }
  // concept labels on pills, placed along each edge where they collide with nothing
  const boxes = [];
  for (const k in ELEV) { const [x, y] = ELEV[k]; boxes.push([x - 52, y - 52, x + 52, y + 52], [x - 86, y + 50, x + 86, y + (NAME_LINES[k].length > 1 ? 100 : 80)]); }
  const hit = (b) => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const pointOn = (a, b, ty, t) => {
    const [x1, y1] = ELEV[a], [x2, y2] = ELEV[b]; let cx = null, cy = null;
    if (ty === 'epi' || a === 'lingwistyka') { cx = (x1 + x2) / 2; cy = Math.min(y1, y2) - 70; } else if (y1 === y2) { cx = (x1 + x2) / 2; cy = y1 - 46; }
    if (cx === null) return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    const u = 1 - t; return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
  };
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
  for (const n of nb) { const [x, y] = ELEV[n]; s += medallion(n, x, y, 36, false, false); NAME_LINES[n].forEach((l, i) => { s += T(x, y + 64 + i * 19, l, { f: 'cinzel', s: n === 'filozofia' || n === 'lingwistyka' ? 13 : 15, a: 'middle', fill: '#ece6da', ls: 1 }); }); }
  s += `<circle cx="${fx}" cy="${fy}" r="48" fill="none" stroke="${P.accent}" stroke-width="2"><animate attributeName="r" values="46;70" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
  s += `<g filter="url(#g)">${medallion(id, fx, fy, 44, true, false)}</g>`;
  const nl = NAME_LINES[id], fsz = id === 'filozofia' || id === 'lingwistyka' ? 13 : 15;
  s += `<rect x="${fx - 92}" y="${fy + 49}" width="184" height="${nl.length * 19 + 8}" fill="#0b0c0e" fill-opacity=".9"/>`;
  nl.forEach((l, i) => { s += T(fx, fy + 64 + i * 19, l, { f: 'cinzel', s: fsz, a: 'middle', fill: P.accent, ls: 1 }); });
  // caption: name, then what it rests on and what it leads to
  const inc = mine.filter(e => e[1] === id).map(e => byIdG[e[0]].short), out = mine.filter(e => e[0] === id).map(e => byIdG[e[1]].short);
  let cap = T(590, 845, `${D.n}  ·  ${D.short.toUpperCase()}  ·  `, { f: 'cinzel', s: 14, a: 'end', fill: P.accent, ls: 1 }) + T(590, 845, D.epithet, { f: 'cormi', s: 17, fill: P.accent });
  const rows = []; if (inc.length) rows.push('opiera się na: ' + inc.join(', ')); if (out.length) rows.push('prowadzi do: ' + out.join(', '));
  rows.forEach((r, i) => { cap += T(590, rows.length === 1 ? 876 : 867 + i * 22, r, { f: 'cormi', s: 16, a: 'middle', fill: '#ece6da' }); });
  s += '</g>' + capBand(cap);
  return s + '</svg>';
}

/* node boxes as percentages of the map, for the CSS hit areas */
function mapNodeBoxes() {
  const o = {}; for (const id in ELEV) { const [x, y] = ELEV[id]; o[id] = { left: +((x - 88) / MW * 100).toFixed(2), top: +((y - 46) / MH * 100).toFixed(2), w: +(176 / MW * 100).toFixed(2), h: +(150 / MH * 100).toFixed(2) }; }
  // phone map 600 × 1120
  const rows = [[['fin', 'econ', 'ml'], 150], [['prob', 'dyn'], 420], [['analiza', 'algebra', 'informatyka'], 690], [['filozofia', 'lingwistyka'], 960]]; const m = {};
  rows.forEach(([ids, y]) => ids.forEach((id, i) => { const x = 300 + (i - (ids.length - 1) / 2) * 190; m[id] = { left: +((x - 90) / 600 * 100).toFixed(2), top: +((y - 48) / 1120 * 100).toFixed(2), w: +(180 / 600 * 100).toFixed(2), h: +(150 / 1120 * 100).toFixed(2) }; }));
  return { desktop: o, phone: m };
}
