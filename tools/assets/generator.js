/* Codex Illuminatus asset generator (runs in a browser page with data.js + portals.js loaded).
   Produces: art/<id>.webp, hover/<id>.svg, frame/<id>.svg, initial/<id>.svg, gloss/<id>.svg, map/*.svg.
   <text> in shipped SVGs carries data-f (font key) and is converted to outlines afterwards (outline.js). */
const X0 = 360, AW = 840, AH = 860;
const byIdG = Object.fromEntries(DISC.map(d => [d.id, d]));
const T = (x, y, s, o = {}) => `<text data-f="${o.f || 'corm'}" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${o.s || 16}" text-anchor="${o.a || 'start'}" fill="${o.fill || '#ece6da'}"${o.op != null ? ` fill-opacity="${o.op}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}${o.style ? ` style="${o.style}"` : ''}>${esc(s)}</text>`;

/* ---------------- art: motif + static layer, cropped to the art box ---------------- */
function loadImg(src) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = e => { console.log('img error'); res(null); }; im.src = src; }); }
function legendOf(orn) { const m = [...orn.matchAll(/<text x="1150"[^>]*text-anchor="end"[^>]*>([^<]*)<\/text>/g)]; return m.length ? m[m.length - 1][1] : ''; }
async function art(D) {
  const P = D.pal, cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'); const m = MOTIF[D.id](ctx, P) || {};
  const L = LAYERS[D.id](D, P, m);
  let bg = L.bg || '';
  bg = bg.replace(/<g class="hv-tat"[^>]*>[\s\S]*?<\/g>/, '').replace(/<circle[^>]*class="hv-show"[^>]*\/>/g, '');
  for (const cut of ['<g class="hv-gold">', '<g class="hv-in">']) { const i = bg.indexOf(cut); if (i >= 0) bg = bg.slice(0, i); }
  if (D.id === 'algebra') bg = bg.replace(/<rect x="0" y="0" width="600"[^>]*\/>/, '');
  const leg = legendOf(L.orn);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}"><style>${window.FONTCSS}</style>${bg}
    ${leg ? `<text x="1150" y="${PH - 46}" text-anchor="end" class="pm" fill="${P.ink}" fill-opacity=".6">${leg}</text>` : ''}</svg>`;
  const im = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  if (im) ctx.drawImage(im, 0, 0);
  const out = document.createElement('canvas'); out.width = AW; out.height = AH;
  out.getContext('2d').drawImage(cv, X0, 0, AW, AH, 0, 0, AW, AH);
  return { webp: out.toDataURL('image/webp', 0.8), m, L };
}

/* ---------------- hover overlays (art-box coordinates, internal animation) ---------------- */
const RM = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
function hover(D, m, L) {
  const P = D.pal, A = P.accent; let s = '';
  const head = css => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AW} ${AH}"><style>${css}${RM}</style>`;
  if (D.id === 'analiza') {
    const px = m.pole[0] - X0, py = m.pole[1];
    return head(`.r{transform-origin:${px}px ${py}px;animation:s 7s linear infinite}@keyframes s{to{transform:rotate(360deg)}}.t{animation:f 7s ease-in-out infinite}@keyframes f{0%,100%{opacity:.4}50%{opacity:1}}`) +
      `<g class="r"><circle cx="${px}" cy="${py}" r="58" fill="none" stroke="${A}" stroke-width="2.2" stroke-dasharray="7 8"/><path d="M${px + 58} ${py - 9}l7 13l7 -13z" fill="${A}"/></g>` +
      `<g class="t">${T(px + 74, py - 70, 'Res f(z) · 2πi', { f: 'mono', s: 20, fill: A })}</g></svg>`;
  }
  if (D.id === 'algebra') {
    const cx = 800 - X0, cy = 430, a = 118, r = a / Math.sqrt(3);
    const base = [[0, 0], [a / 2, 0], [r * Math.cos(Math.PI / 6), r * Math.sin(Math.PI / 6)]];
    let g = ''; let k = 0;
    for (let i = 0; i < 6; i++) for (const refl of [1, -1]) {
      const th = i * Math.PI / 3, pts = base.map(([x, y]) => { const yy = y * refl; return [cx + x * Math.cos(th) - yy * Math.sin(th), cy + x * Math.sin(th) + yy * Math.cos(th)]; });
      g += `<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${A}" fill-opacity=".6" stroke="${A}" style="animation-delay:${(k * 0.4).toFixed(1)}s"/>`; k++;
    }
    return head(`path{opacity:0;animation:o 6s linear infinite}@keyframes o{0%{opacity:0}4%{opacity:1}70%{opacity:1}85%,100%{opacity:0}}`) + g +
      T(cx, cy + 190, 'orbita dziedziny podstawowej pod działaniem D₆', { f: 'mono', s: 14, a: 'middle', fill: A }) + '</svg>';
  }
  if (D.id === 'informatyka') {
    return head(`.s{animation:d 3.4s linear infinite}@keyframes d{from{transform:translateY(0)}to{transform:translateY(${AH}px)}}`) +
      `<g class="s"><rect x="0" y="0" width="${AW}" height="3" fill="${P.c1}"/><rect x="0" y="-26" width="${AW}" height="26" fill="${P.c1}" fill-opacity=".1"/></g></svg>`;
  }
  if (D.id === 'prob') {
    const r = rng(42); let path = `M${500 - X0} 430`, y = 430;
    for (let i = 1; i <= 130; i++) { y += gauss(r) * 13.2 / Math.sqrt(130 / 60); path += `L${(500 + 540 * i / 130 - X0).toFixed(1)} ${y.toFixed(1)}`; }
    return head(`.p{stroke-dasharray:1;stroke-dashoffset:1;animation:w 5s ease-out infinite}@keyframes w{0%{stroke-dashoffset:1;opacity:1}60%{stroke-dashoffset:0;opacity:1}90%{opacity:1}100%{stroke-dashoffset:0;opacity:0}}`) +
      `<path class="p" pathLength="1" d="${path}" fill="none" stroke="${P.c4}" stroke-width="2.6"/></svg>`;
  }
  if (D.id === 'dyn') {
    const { X, Y } = m, H = 0.2, a = Math.acos(-H);
    let th = -a, p = 0; const pts = [[th, p]]; const dt = 0.01;
    for (let i = 0; i < 5000; i++) { const f = (t, q) => [q, -Math.sin(t)]; const k1 = f(th, p), k2 = f(th + dt / 2 * k1[0], p + dt / 2 * k1[1]), k3 = f(th + dt / 2 * k2[0], p + dt / 2 * k2[1]), k4 = f(th + dt * k3[0], p + dt * k3[1]); th += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); p += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); pts.push([th, p]); if (i > 100 && p < 0 && th < -a + 0.02) break; }
    const step = Math.max(1, Math.floor(pts.length / 90)); const sel = pts.filter((_, i) => i % step === 0);
    const d = 'M' + sel.map(([t, q]) => `${(X(t) - X0).toFixed(1)} ${Y(q).toFixed(1)}`).join('L') + 'Z';
    const dur = (pts.length * dt / 6).toFixed(2); // slowed 6x: real period / 6 ≈ 1.2 s ... keep readable
    return head('') + `<path d="${d}" fill="none" stroke="${P.c4}" stroke-opacity=".35" stroke-width="1.4"/><circle r="8" fill="${P.c4}"><animateMotion dur="${(pts.length * dt * 0.9).toFixed(2)}s" repeatCount="indefinite" calcMode="linear" path="${d}"/></circle></svg>`;
  }
  if (D.id === 'fin') {
    const g = (L.orn.match(/<g transform="translate\(70 70\) scale\(\.95\)"><path d="([^"]+)"/) || [])[1];
    const hv = L.hov; const paths = [...hv.matchAll(/<path d="([^"]+)"/g)].map(x => x[1]);
    const cx = 1050 - X0, cy = 150;
    return head(`.a{transform-origin:${cx}px ${cy}px;animation:s 22s linear infinite}.b{transform-origin:${cx}px ${cy}px;animation:s 30s linear infinite reverse}@keyframes s{to{transform:rotate(360deg)}}`) +
      `<g class="a"><path transform="translate(${cx} ${cy})" d="${paths[0]}" fill="none" stroke="${P.c3}" stroke-width=".9"/></g><g class="b"><path transform="translate(${cx} ${cy})" d="${paths[1]}" fill="none" stroke="${P.c4}" stroke-width=".9" stroke-opacity=".85"/></g></svg>`;
  }
  if (D.id === 'econ') {
    const t = L.bg.match(/<g class="hv-tat" style="transform-origin:([\d.]+)px ([\d.]+)px;--a0:([-\d.]+)deg;--a1:([-\d.]+)deg">([\s\S]*?)<\/g>/);
    const e = L.bg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="7"[^>]*class="hv-show"/);
    const ox = +t[1] - X0, oy = +t[2];
    const line = t[5].replace(/x1="([-\d.]+)"/, (q, v) => `x1="${(+v - X0).toFixed(1)}"`).replace(/x2="([-\d.]+)"/, (q, v) => `x2="${(+v - X0).toFixed(1)}"`);
    return head(`.l{transform-origin:${ox}px ${oy}px;animation:p 6s ease-in-out infinite}@keyframes p{0%,12%{transform:rotate(${t[3]}deg)}55%,100%{transform:rotate(${t[4]}deg)}}.e{animation:q 6s infinite}@keyframes q{0%,50%{opacity:0}62%,100%{opacity:1}}`) +
      `<clipPath id="c"><rect x="${520 - X0}" y="150" width="560" height="560"/></clipPath><g clip-path="url(#c)"><g class="l">${line}</g></g><circle class="e" cx="${(+e[1] - X0).toFixed(1)}" cy="${e[2]}" r="9" fill="${P.c4}"/>` +
      T(ox + 12, oy + 48, 'tâtonnement', { f: 'cormi', s: 20, fill: P.c4 }) + '</svg>';
  }
  if (D.id === 'ml') {
    const rep = (L.bg.split('<g class="hv-in">')[1] || '').replace(/<\/g>$/, '');
    const shift = rep.replace(/cx="([\d.]+)"/g, (q, v) => `cx="${(+v - X0).toFixed(1)}"`).replace(/x1="([\d.]+)"/g, (q, v) => `x1="${(+v - X0).toFixed(1)}"`).replace(/x2="([\d.]+)"/g, (q, v) => `x2="${(+v - X0).toFixed(1)}"`).replace(/<text[^>]*>[^<]*<\/text>/g, '');
    return head(`.v{animation:v 7s ease-in-out infinite}@keyframes v{0%,10%{opacity:0}30%,75%{opacity:1}95%,100%{opacity:0}}`) +
      `<g class="v"><rect width="${AW}" height="${AH}" fill="${P.ground}" fill-opacity=".82"/>${shift}${T(780, 186, 'przestrzeń reprezentacji: klasy rozdziela prosta', { f: 'mono', s: 14, a: 'end', fill: P.c3 })}</g></svg>`;
  }
  if (D.id === 'filozofia') {
    const gold = (L.bg.split('<g class="hv-gold">')[1] || '').replace(/<\/g>$/, '');
    let k = 0;
    const g2 = gold.replace(/<g class="hv-step" style="transition-delay:([\d.]+)s">/g, (q, dly) => `<g class="st" style="animation-delay:${dly}s">`)
      .replace(/(cx|x1|x2|x)="([\d.]+)"/g, (q, a, v) => `${a}="${(+v - X0).toFixed(1)}"`).replace(/d="M([\d.]+) ([\d.]+)C([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/g, (q, a1, b1, a2, b2, a3, b3, a4, b4) => `d="M${a1 - X0} ${b1}C${a2 - X0} ${b2} ${a3 - X0} ${b3} ${a4 - X0} ${b4}"`)
      .replace(/<text ([^>]*)class="pf"([^>]*)>([^<]*)<\/text>/g, (q, p1, p2, txt) => { const x = (p1 + p2).match(/x="([\d.-]+)"/)[1], y = (p1 + p2).match(/y="([\d.-]+)"/)[1]; return T(x, y, txt, { f: 'fell', s: 19, a: 'end', fill: P.accent }); });
    return head(`.st{opacity:0;animation:g 6s ease-in-out infinite}@keyframes g{0%{opacity:0}12%{opacity:1}80%{opacity:1}95%,100%{opacity:0}}`) + g2 + '</svg>';
  }
  if (D.id === 'lingwistyka') {
    const toks = [...(L.bg.split('<g class="hv-in">')[1] || '').matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)];
    return head(`.k{opacity:0;animation:t 7s ease-out infinite}@keyframes t{0%{opacity:0;transform:translateY(-6px)}10%{opacity:1;transform:none}80%{opacity:1}95%,100%{opacity:0}}`) +
      toks.map(([, x, y, t], i) => `<g class="k" style="animation-delay:${(i * 0.35).toFixed(2)}s">${T(+x - X0, +y, t, { f: 'mono', s: 15, a: 'middle', fill: P.c3 })}</g>`).join('') + '</svg>';
  }
  return null;
}

/* ---------------- frame (no viewBox: percentages place bands and corners) ---------------- */
const TILES = {
  analiza: P => { let s = ''; for (let i = 1; i <= 16; i++) { let v = i, k = 0; while (v % 2 === 0) { v /= 2; k++; } s += `<line x1="${i * 4}" x2="${i * 4}" y1="20" y2="${20 - 3 - k * 3}" stroke="${P.accent}" stroke-opacity="${.4 + k * .12}"/>`; } return [64, s]; },
  algebra: P => [14, `<circle cx="7" cy="11" r="1.5" fill="${P.frame}"/>`],
  informatyka: P => [24, `<rect x="3" y="6" width="6" height="10" rx="1.5" fill="${P.c1}" fill-opacity=".8"/><rect x="15" y="6" width="6" height="10" rx="1.5" fill="none" stroke="${P.frame}" stroke-opacity=".6"/>`],
  prob: P => [16, `<circle cx="4" cy="7" r="1.6" fill="${P.frame}"/><circle cx="12" cy="15" r="1.6" fill="${P.frame}"/>`],
  dyn: P => [10, `<line x1="0" y1="4" x2="10" y2="18" stroke="${P.frame}" stroke-opacity=".6"/>`],
  fin: P => [24, `<path d="M0 11C6 3 6 3 12 11S18 19 24 11" fill="none" stroke="${P.c3}" stroke-opacity=".7"/><path d="M0 11C6 19 6 19 12 11S18 3 24 11" fill="none" stroke="${P.c3}" stroke-opacity=".45"/>`],
  econ: P => [24, `<path d="M0 5L12 17L24 5" fill="none" stroke="${P.frame}" stroke-opacity=".65"/>`],
  ml: P => { const r = rng(5); let s = ''; for (let i = 0; i < 8; i++) { const v = r(); s += `<rect x="${i * 10}" y="6" width="9" height="10" fill="${v > .5 ? P.c1 : P.c2}" fill-opacity="${(Math.abs(v - .5) * 1.4).toFixed(2)}"/>`; } return [80, s]; },
  filozofia: P => { const L = 140, k = .618, A = L * k / (1 + k), a1 = A * k / (1 + k), a2 = A + (L - A) * k / (1 + k); return [L, `<line x1="0" y1="11" x2="${L}" y2="11" stroke="${P.frame}" stroke-opacity=".7"/>${[0, a1, A, a2].map(x => `<line x1="${x.toFixed(1)}" y1="5" x2="${x.toFixed(1)}" y2="17" stroke="${P.accent}" stroke-width="1.5"/>`).join('')}`]; },
  lingwistyka: P => [18, `<rect x="3" y="15" width="10" height="1.8" fill="${P.frame}" fill-opacity=".75"/>`]
};
function cornerOf(D, L) {
  if (L.corner) return L.corner;
  const P = D.pal, m = L.orn.match(/<g transform="translate\(24 24\) rotate\(0\)">([\s\S]*?)<\/g><g transform="translate\(1176 24\)/);
  let c = m ? m[1] : '';
  c = c.replace(/<text x="6" y="16" class="pm" fill="([^"]+)">ε<\/text>/, (q, f) => `<path d="M13 5.5c-4-1.5-7 0-6.5 2.5c.3 1.5 2 2 4 2c-2.5 0-4.5.8-4.3 2.8c.3 2.6 4 3 7 1.4" fill="none" stroke="${f}" stroke-width="1.3"/>`);
  return c;
}
function frameSVG(D, L) {
  const P = D.pal, [step, tile] = TILES[D.id](P), c = cornerOf(D, L);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>
<pattern id="h" width="${step}" height="22" patternUnits="userSpaceOnUse">${tile}</pattern>
<pattern id="v" width="${step}" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">${tile}</pattern>
<g id="c">${c}</g></defs>
<rect x="44" y="13" width="100%" height="22" fill="url(#h)"/>
<svg y="100%" overflow="visible"><rect x="44" y="-35" width="100%" height="22" fill="url(#h)"/></svg>
<rect x="13" y="44" width="22" height="100%" fill="url(#v)"/>
<svg x="100%" overflow="visible"><rect x="-35" y="44" width="22" height="100%" fill="url(#v)"/></svg>
<rect x="0" y="0" width="58" height="58" fill="${P.ground}"/><svg x="100%" overflow="visible"><rect x="-58" y="0" width="58" height="58" fill="${P.ground}"/></svg>
<svg y="100%" overflow="visible"><rect x="0" y="-58" width="58" height="58" fill="${P.ground}"/></svg><svg x="100%" y="100%" overflow="visible"><rect x="-58" y="-58" width="58" height="58" fill="${P.ground}"/></svg>
<use href="#c" transform="translate(24 24)"/>
<svg x="100%" overflow="visible"><use href="#c" transform="translate(-24 24) rotate(90)"/></svg>
<svg x="100%" y="100%" overflow="visible"><use href="#c" transform="translate(-24 -24) rotate(180)"/></svg>
<svg y="100%" overflow="visible"><use href="#c" transform="translate(24 -24) rotate(270)"/></svg>
</svg>`;
}

/* ---------------- initial box decoration (letter is drawn by CSS) ---------------- */
function initialSVG(D, L) {
  const P = D.pal;
  const m = L.orn.match(/<clipPath id="clip-[^"]+"><rect x="6" y="6" width="128" height="128"\/><\/clipPath><g clip-path="url\(#clip-[^"]+\)">([\s\S]*?)<\/g>\s*<text x="70" y="112"/);
  const inner = L.initial || (m ? m[1] : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140"><rect width="140" height="140" fill="${P.ground}" stroke="${P.frame}" stroke-width="2"/><rect x="6" y="6" width="128" height="128" fill="none" stroke="${P.accent}" stroke-opacity=".5"/><clipPath id="k"><rect x="6" y="6" width="128" height="128"/></clipPath><g clip-path="url(#k)" opacity=".85">${inner}</g></svg>`;
}

/* ---------------- relationship map: an architectural elevation ---------------- */
const ELEV = {
  fin: [350, 190], econ: [590, 190], ml: [830, 190],
  prob: [470, 410], dyn: [710, 410],
  analiza: [350, 632], algebra: [590, 632], informatyka: [830, 632],
  filozofia: [118, 360], lingwistyka: [1062, 360]
};
const EDGES = [
  ['analiza', 'prob', 'fund', 'teoria miary'], ['analiza', 'dyn', 'fund', 'analiza'], ['algebra', 'prob', 'fund', 'algebra liniowa'], ['algebra', 'ml', 'fund', 'algebra liniowa'],
  ['prob', 'fin', 'appl', 'modele stochastyczne'], ['prob', 'econ', 'appl', 'ekonometria'], ['prob', 'ml', 'appl', 'uczenie statystyczne'], ['dyn', 'fin', 'appl', 'SDE'], ['dyn', 'econ', 'appl', 'sterowanie optymalne'],
  ['informatyka', 'ml', 'comp', 'algorytmy'],
  ['algebra', 'informatyka', 'meth', 'matematyka dyskretna'], ['fin', 'econ', 'meth', 'ekonomia finansowa'], ['econ', 'ml', 'meth', 'optymalizacja'],
  ['filozofia', 'informatyka', 'epi', 'logika'], ['filozofia', 'prob', 'epi', 'indukcja'], ['filozofia', 'econ', 'epi', 'racjonalność'],
  ['lingwistyka', 'informatyka', 'comp', 'gramatyki formalne'], ['lingwistyka', 'ml', 'comp', 'modele językowe'], ['lingwistyka', 'prob', 'fund', 'teoria informacji'],
  // v3: the two pillar buckets
  ['analiza', 'fizyka', 'fund', 'równania różniczkowe'], ['dyn', 'fizyka', 'appl', 'mechanika'], ['prob', 'fizyka', 'appl', 'fizyka statystyczna'], ['filozofia', 'fizyka', 'epi', 'filozofia przyrody'],
  ['prob', 'czlowiek', 'appl', 'psychometria'], ['ml', 'czlowiek', 'comp', 'modele poznawcze'], ['econ', 'czlowiek', 'meth', 'ekonomia behawioralna'], ['lingwistyka', 'czlowiek', 'meth', 'psycholingwistyka'],
  // v5: stochastic analysis at the centre — what it stands on, and where it leads
  ['prob', 'stoch', 'fund', 'martyngały'], ['dyn', 'stoch', 'fund', 'ODE → SDE'], ['analiza', 'stoch', 'fund', 'przestrzenie L²'], ['informatyka', 'stoch', 'comp', 'symulacje Monte Carlo'],
  ['stoch', 'fin', 'appl', 'wycena martyngałowa'], ['stoch', 'econ', 'appl', 'gry stochastyczne'], ['stoch', 'ml', 'appl', 'modele dyfuzyjne'], ['fizyka', 'stoch', 'fund', 'ruch Browna']
];
function edgePath(a, b, type, P1, P2) {
  const [x1, y1] = P1, [x2, y2] = P2;
  if (type === 'epi' || a === 'lingwistyka') { const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 70; return `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`; }
  if (y1 === y2) { const mx = (x1 + x2) / 2; return `M${x1} ${y1}Q${mx} ${y1 - 46} ${x2} ${y2}`; }
  return `M${x1} ${y1}L${x2} ${y2}`;
}
function medallion(id, x, y, r, hl, dim) {
  const D = byIdG[id], P = D.pal;
  // the centre of the map: same size as the rest, with a gold rim and an engraved scale around its own ring
  const hub = id === 'stoch', q = hub ? r - 6.5 : r;
  const rim = hub ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.ground}" stroke="${P.c3}" stroke-width="${hl ? 2.4 : 1.7}"/><circle cx="${x}" cy="${y}" r="${(r - 3.4).toFixed(1)}" fill="none" stroke="${P.c3}" stroke-width="2.6" stroke-opacity=".7" stroke-dasharray="1 ${((TAU * (r - 3.4)) / 60 - 1).toFixed(3)}"/>` : '';
  return `<g opacity="${dim ? .35 : 1}"><circle cx="${x}" cy="${y}" r="${r + 6}" fill="#0b0c0e"/>${rim}<circle cx="${x}" cy="${y}" r="${q}" fill="${P.ground}" stroke="${P.accent}" stroke-width="${hl ? 3 : 2}"/>${hub ? '' : `<circle cx="${x}" cy="${y}" r="${r - 7}" fill="none" stroke="${P.c1b}" stroke-opacity=".7"/>`}` +
    T(x, y + r * 0.34, D.initial, { f: 'deco', s: r * 0.95, a: 'middle', fill: P.accent2 || P.accent }) + '</g>';
}
function mapSVG(focus, mini) {
  const W = 1180, H = 820; let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">`;
  const brass = '#b89b5e';
  // architecture: pillars, bay, cornices, arch, base, keystone
  s += `<rect x="40" y="120" width="156" height="640" fill="none" stroke="${brass}" stroke-opacity=".55"/><rect x="984" y="120" width="156" height="640" fill="none" stroke="${brass}" stroke-opacity=".55"/>`;
  s += `<rect x="30" y="100" width="176" height="20" fill="none" stroke="${brass}" stroke-opacity=".7"/><rect x="974" y="100" width="176" height="20" fill="none" stroke="${brass}" stroke-opacity=".7"/>`;
  for (const x of [62, 174, 1006, 1118]) s += `<line x1="${x}" y1="130" x2="${x}" y2="750" stroke="${brass}" stroke-opacity=".18"/>`;
  s += `<path d="M232 300H948M232 520H948" stroke="${brass}" stroke-opacity=".45"/><path d="M232 296H948M232 516H948" stroke="${brass}" stroke-opacity=".2"/>`;
  s += `<path d="M232 760V120A358 100 0 0 1 948 120V760" fill="none" stroke="${brass}" stroke-opacity=".65" stroke-width="1.4"/>`;
  s += `<rect x="20" y="760" width="1140" height="26" fill="none" stroke="${brass}" stroke-opacity=".65"/>`;
  s += `<rect x="562" y="742" width="56" height="56" fill="#0b0c0e" stroke="#c4452f" stroke-width="1.6"/><path d="M581 756V786M581 771H604" stroke="#c4452f" stroke-width="3" fill="none"/>`;
  if (!mini) {
    s += T(590, 58, 'MAPA ZALEŻNOŚCI', { f: 'cinzel', s: 24, a: 'middle', fill: '#ece6da', ls: 4 });
    s += T(590, 84, 'fundamenty u podstawy, zastosowania u szczytu; filar filozofii i filar języka po bokach', { f: 'cormi', s: 18, a: 'middle', fill: '#bdb6a9' });
    s += T(246, 140, 'LIBER III · USUS', { f: 'cinzel', s: 12, fill: '#8f887c', ls: 2 }) + T(246, 322, 'LIBER II · MUTATIO ET CASUS', { f: 'cinzel', s: 12, fill: '#8f887c', ls: 2 }) + T(246, 542, 'LIBER I · FUNDAMENTA', { f: 'cinzel', s: 12, fill: '#8f887c', ls: 2 });
    s += T(118, 150, 'LIBER IV', { f: 'cinzel', s: 12, a: 'middle', fill: '#8f887c', ls: 2 }) + T(1062, 150, 'LIBER IV', { f: 'cinzel', s: 12, a: 'middle', fill: '#8f887c', ls: 2 });
    s += T(590, 815, 'formalizacja: kamień węgielny', { f: 'mono', s: 12, a: 'middle', fill: '#c4452f' });
  }
  // edges
  for (const [a, b, ty, lab] of EDGES) {
    const on = !focus || a === focus || b === focus; const Tt = RTYPES[ty];
    const d = edgePath(a, b, ty, ELEV[a], ELEV[b]);
    s += `<path d="${d}" fill="none" stroke="${Tt[2]}" stroke-width="${focus && on ? 3 : 1.6}" stroke-opacity="${focus ? (on ? 1 : .1) : .62}" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''} stroke-linecap="round"/>`;
    if (focus && on && !mini) { const [x1, y1] = ELEV[a], [x2, y2] = ELEV[b]; s += T((x1 + x2) / 2, (y1 + y2) / 2 - 8, lab, { f: 'cormi', s: 17, a: 'middle', fill: Tt[2] }); }
  }
  // medallions + names
  for (const d of DISC) {
    const [x, y] = ELEV[d.id], hl = focus === d.id, dim = focus && !hl && !EDGES.some(e => (e[0] === focus && e[1] === d.id) || (e[1] === focus && e[0] === d.id));
    s += medallion(d.id, x, y, hl ? 44 : 36, hl, dim);
    if (!mini) {
      const lines = d.id === 'filozofia' ? ['FILOZOFIA'] : d.id === 'lingwistyka' ? ['LINGWISTYKA', 'I MODELE JĘZYKOWE'] : d.id === 'dyn' ? ['UKŁADY', 'DYNAMICZNE'] : d.id === 'fin' ? ['MATEMATYKA FIN.', 'I AKTUARIALNA'] : d.id === 'ml' ? ['MACHINE LEARNING', 'I DATA SCIENCE'] : d.id === 'prob' ? ['PROBABILISTYKA', 'I STATYSTYKA'] : d.id === 'econ' ? ['EKONOMIA', 'I EKONOMETRIA'] : d.id === 'informatyka' ? ['INFORMATYKA', 'I LOGIKA'] : d.id === 'algebra' ? ['ALGEBRA', 'I GEOMETRIA'] : ['ANALIZA'];
      lines.forEach((l, i) => { s += T(x, y + 64 + i * 19, l, { f: 'cinzel', s: d.id === 'filozofia' || d.id === 'lingwistyka' ? 13 : 15, a: 'middle', fill: dim ? '#6b665e' : '#ece6da', ls: 1 }); });
    }
  }
  // legend
  if (!mini) {
    let lx = 250; s += `<g>`;
    for (const k of ['fund', 'appl', 'meth', 'comp', 'epi']) { const Tt = RTYPES[k]; s += `<path d="M${lx} 735 ${k === 'epi' ? `Q${lx + 18} 722 ${lx + 36} 735` : `L${lx + 36} 735`}" fill="none" stroke="${Tt[2]}" stroke-width="2" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''}/>` + T(lx + 44, 740, Tt[0].toLowerCase(), { f: 'cormi', s: 16, fill: Tt[2] }); lx += k === 'appl' ? 196 : 136; }
    s += '</g>';
  }
  return s + '</svg>';
}
/* simplified vertical map for phones */
function mapMobile() {
  const W = 600, H = 1120; let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">`;
  s += T(300, 52, 'MAPA ZALEŻNOŚCI', { f: 'cinzel', s: 26, a: 'middle', ls: 4 });
  const rows = [['LIBER III · USUS', ['fin', 'econ', 'ml'], 150], ['LIBER II · MUTATIO ET CASUS', ['prob', 'dyn'], 420], ['LIBER I · FUNDAMENTA', ['analiza', 'algebra', 'informatyka'], 690], ['LIBER IV · SERMO ET MENS', ['filozofia', 'lingwistyka'], 960]];
  const pos = {};
  rows.forEach(([lab, ids, y]) => { ids.forEach((id, i) => { pos[id] = [W / 2 + (i - (ids.length - 1) / 2) * 190, y]; }); });
  for (const [a, b, ty] of EDGES) { if (ty === 'epi' || ty === 'meth' || a === 'lingwistyka') continue; const Tt = RTYPES[ty]; const [x1, y1] = pos[a], [x2, y2] = pos[b]; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${Tt[2]}" stroke-width="2" stroke-opacity=".6" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''}/>`; }
  rows.forEach(([lab, ids, y]) => { s += `<line x1="40" y1="${y - 92}" x2="560" y2="${y - 92}" stroke="#b89b5e" stroke-opacity=".4"/>` + T(300, y - 70, lab, { f: 'cinzel', s: 15, a: 'middle', fill: '#8f887c', ls: 2 }); });
  const ML = { analiza: ['ANALIZA'], algebra: ['ALGEBRA', 'I GEOMETRIA'], informatyka: ['INFORMATYKA', 'I LOGIKA'], prob: ['PROBABILISTYKA', 'I STATYSTYKA'], dyn: ['UKŁADY', 'DYNAMICZNE'], fin: ['MATEMATYKA FIN.', 'I AKTUARIALNA'], econ: ['EKONOMIA', 'I EKONOMETRIA'], ml: ['MACHINE LEARNING', 'I DATA SCIENCE'], filozofia: ['FILOZOFIA'], lingwistyka: ['LINGWISTYKA', 'I MODELE JĘZYK.'] };
  for (const d of DISC) { const [x, y] = pos[d.id]; s += medallion(d.id, x, y, 42, false, false); ML[d.id].forEach((l, i) => { s += T(x, y + 70 + i * 18, l, { f: 'cinzel', s: 13, a: 'middle', ls: .5 }); }); }
  s += T(300, 1080, 'filozofia i język łączą się ze wszystkimi piętrami', { f: 'cormi', s: 20, a: 'middle', fill: '#b9a7d6' });
  return s + '</svg>';
}

/* ---------------- gloss: the plate's own relationships ---------------- */
function glossSVG(D) {
  const W = 420, H = 300; const P = D.pal;
  const mini = mapSVG(D.id, true).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 820">', '').replace(/<\/svg>$/, '');
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` + T(0, 16, 'POWIĄZANIA', { f: 'cinzel', s: 13, fill: P.accent, ls: 3 }) +
    `<g transform="translate(0 28) scale(.19)">${mini}</g>`;
  const rel = EDGES.filter(e => e[0] === D.id || e[1] === D.id).slice(0, 5);
  rel.forEach(([a, b, ty, lab], i) => {
    const other = byIdG[a === D.id ? b : a].short, Tt = RTYPES[ty], y = 50 + i * 30;
    s += `<line x1="240" y1="${y - 5}" x2="262" y2="${y - 5}" stroke="${Tt[2]}" stroke-width="2" ${Tt[3] ? `stroke-dasharray="${Tt[3]}"` : ''}/>` + T(270, y, other, { f: 'corm', s: 16, fill: '#ece6da' }) + T(270, y + 15, lab, { f: 'cormi', s: 14, fill: Tt[2] });
  });
  return s + '</svg>';
}

async function BUILD() {
  await document.fonts.load('26px Uncial'); await document.fonts.load('19px Fell'); await document.fonts.load('italic 16px CormI');
  const files = {};
  for (const D of DISC) {
    const { webp, m, L } = await artV2(D);          // plates.js
    files[`art/${D.id}.webp`] = webp;
    files[`hover/${D.id}.svg`] = RICH[D.id](D, m, L);
    files[`ring/${D.id}.svg`] = ringSVG(D);
    files[`frame/${D.id}.svg`] = frameSVG(D, L);
    files[`initial/${D.id}.svg`] = initialSVG(D, L);
    files[`map/focus/${D.id}.svg`] = mapFocus(D.id);  // mapi.js
  }
  files['map/base.svg'] = mapBaseV2();
  files['map/life.svg'] = mapLife();
  files['map/mobile.svg'] = mapMobileV2();
  files['map/focus/lean.svg'] = mapFocusLean();
  files['map/nodes.json'] = JSON.stringify(mapNodeBoxes(), null, 1);
  return files;
}
