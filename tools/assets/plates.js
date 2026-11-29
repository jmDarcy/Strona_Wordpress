/* Codex Illuminatus · v2 plate art: landscape crops + rich hover animations.
   Every overlay uses the SAME viewBox as its crop of the 1200×860 motif canvas,
   so all coordinates below are motif-canvas coordinates. Loaded after generator.js. */

const OUT_W = 1100, OUT_H = 651, RATIO = OUT_W / OUT_H;
// [x, y, w] of the crop in canvas coordinates; h = w / RATIO
const CROP = {
  analiza: [260, 152, 940], algebra: [360, 180, 840], informatyka: [360, 190, 840],
  prob: [360, 180, 840], dyn: [360, 180, 840], fin: [287, 236, 913],
  econ: [200, 135, 1000], ml: [186, 130, 1014], filozofia: [59, 70, 1141], lingwistyka: [364, 240, 836]
};
const cropOf = id => { const [x, y, w] = CROP[id]; return [x, y, w, w / RATIO]; };
const f1 = v => (+v).toFixed(1);
const RM2 = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
function svgHead(id, css) {
  const [x, y, w, h] = cropOf(id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}"><style>${css || ''}${RM2}</style>`;
}
// SMIL helpers -------------------------------------------------------------
// keyTimes must start at 0, end at 1 and never decrease: clamp and nudge
const kt = arr => { const n = arr.length, e = 0.0005, k = arr.map(v => Math.min(1, Math.max(0, v)));
  k[0] = 0; for (let i = 1; i < n - 1; i++) k[i] = Math.min(Math.max(k[i], k[i - 1] + e), 1 - (n - 1 - i) * e); k[n - 1] = 1; return k.map(v => +v.toFixed(4)).join(';'); };
// opacity window inside a loop of `dur` seconds: visible between a and b (fractions)
const win = (a, b, dur, peak = 1, ramp = 0.03) => {
  return `<animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="${kt([0, a - ramp, a, b, b + ramp, 1])}" values="0;0;${peak};${peak};0;0"/>`;
};
// motion along `path` between fractions a..b of a `dur` loop
const moveWin = (path, a, b, dur) => {
  return `<animateMotion dur="${dur}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="${kt([0, a, b, 1])}" path="${path}"/>`;
};
// draw a pathLength=1 stroke between a..b, hold, fade at c
const drawWin = (a, b, c, dur) => {
  const k = kt([0, a, b, c, c + 0.04, 1]);
  return `<animate attributeName="stroke-dashoffset" dur="${dur}s" repeatCount="indefinite" keyTimes="${k}" values="1;1;0;0;0;1"/>` +
    `<animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="${k}" values="0;1;1;1;0;0"/>`;
};
const glowDef = (id, sd = 4) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

/* ======================================================================= */
const RICH = {
  /* I.1 — zeros ripple, poles spin, contour integrals are traced */
  analiza(D) {
    const P = D.pal, A = P.accent, dur = 10;
    const Z = [[1120, 430], [670, 170], [670, 690]], Pl = [[820, 250], [820, 610]];
    let s = svgHead('analiza', `.sp{animation:sp 9s linear infinite;transform-box:fill-box;transform-origin:center}.sp2{animation:sp 13s linear infinite reverse;transform-box:fill-box;transform-origin:center}@keyframes sp{to{transform:rotate(360deg)}}`) + `<defs>${glowDef('g')}</defs>`;
    // unit circle |z| = 1 through the three zeros, with a travelling point
    const uc = `M1120 430A300 300 0 1 0 1120 430.01`;
    s += `<path d="${uc}" fill="none" stroke="${P.c4}" stroke-opacity=".35" stroke-dasharray="3 7"/>`;
    s += `<circle r="6" fill="${P.c4}" filter="url(#g)"><animateMotion dur="12s" repeatCount="indefinite" path="${uc}"/></circle>`;
    s += T(1112, 470, '|z| = 1', { f: 'mono', s: 15, a: 'end', fill: P.c4, op: .8 });
    // zeros: three staggered ripples each
    Z.forEach(([x, y], i) => {
      for (let k = 0; k < 3; k++) s += `<circle cx="${x}" cy="${y}" fill="none" stroke="${A}" stroke-width="2"><animate attributeName="r" values="6;78" dur="3.6s" begin="${(i * 0.5 + k * 1.2).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".95;0" dur="3.6s" begin="${(i * 0.5 + k * 1.2).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
      s += `<circle cx="${x}" cy="${y}" r="5" fill="${A}" filter="url(#g)"/>`;
    });
    s += T(1100, 405, 'f(z) = 0', { f: 'mono', s: 15, a: 'end', fill: A });
    // poles: crossed markers with counter-rotating dashed rings
    Pl.forEach(([x, y], i) => {
      s += `<g class="${i ? 'sp2' : 'sp'}"><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${P.c1b}" stroke-width="1.6" stroke-dasharray="4 6"/></g>`;
      s += `<path d="M${x - 8} ${y - 8}L${x + 8} ${y + 8}M${x + 8} ${y - 8}L${x - 8} ${y + 8}" stroke="${P.c4}" stroke-width="2.4"/>`;
    });
    // contour around the upper pole, then around both
    const c1 = `M894 250A74 74 0 1 0 894 250.01`, c2 = `M820 168C940 168 950 692 820 692C690 692 700 168 820 168Z`;
    s += `<path d="${c1}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${A}" stroke-width="2.6" filter="url(#g)">${drawWin(.02, .28, .48, dur)}</path>`;
    s += `<circle r="7" fill="${A}">${moveWin(c1, .02, .28, dur)}${win(.02, .3, dur)}</circle>`;
    s += `<g>${win(.24, .48, dur)}${T(1190, 300, '∮ f dz = 2πi · Res(f, 0.6i)', { f: 'mono', s: 16, a: 'end', fill: A })}</g>`;
    s += `<path d="${c2}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.c4}" stroke-width="2.4" filter="url(#g)">${drawWin(.52, .8, .96, dur)}</path>`;
    s += `<circle r="7" fill="${P.c4}">${moveWin(c2, .52, .8, dur)}${win(.52, .82, dur)}</circle>`;
    s += `<g>${win(.74, .96, dur)}${T(960, 540, '∮ = 2πi · Σ Res = −0.72πi', { f: 'mono', s: 16, fill: P.c4 })}</g>`;
    // rotating phase wheel
    let wheel = ''; for (let k = 0; k < 12; k++) { const a0 = k * TAU / 12, a1 = (k + 1) * TAU / 12, t = 0.5 + 0.5 * Math.cos(a0); const col = t > .5 ? P.c3 : P.c1b;
      wheel += `<path d="M${f1(30 * Math.cos(a0))} ${f1(30 * Math.sin(a0))}A30 30 0 0 1 ${f1(30 * Math.cos(a1))} ${f1(30 * Math.sin(a1))}L${f1(18 * Math.cos(a1))} ${f1(18 * Math.sin(a1))}A18 18 0 0 0 ${f1(18 * Math.cos(a0))} ${f1(18 * Math.sin(a0))}Z" fill="${col}" fill-opacity="${(0.35 + 0.6 * Math.abs(t - .5) * 2).toFixed(2)}"/>`; }
    s += `<g transform="translate(400 640)"><g class="sp">${wheel}</g></g>` + T(442, 646, 'arg f(z)', { f: 'mono', s: 14, fill: P.c4, op: .8 });
    return s + '</svg>';
  },

  /* I.2 — symmetry in action: rotation, reflection axes, translations, orbit */
  algebra(D) {
    const P = D.pal, A = P.accent, cx = 800, cy = 430, a = 118, hh = a * Math.sqrt(3) / 2, dur = 12;
    let s = svgHead('algebra', `.rot{transform-origin:${cx}px ${cy}px;animation:r 12s cubic-bezier(.7,0,.3,1) infinite}@keyframes r{0%,10%{transform:rotate(0)}22%,35%{transform:rotate(60deg)}47%,60%{transform:rotate(120deg)}72%,85%{transform:rotate(180deg)}97%,100%{transform:rotate(180deg)}}`) + `<defs>${glowDef('g', 3)}</defs>`;
    // ripple of lattice points outward (BFS by distance)
    for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) {
      const x = cx + (i + j / 2) * a, y = cy + j * hh, dd = Math.round(Math.hypot(x - cx, y - cy) / a); if (dd > 3 || dd === 0) continue;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="20" fill="none" stroke="${P.c2}" stroke-width="2" filter="url(#g)"><animate attributeName="opacity" dur="4s" begin="${(dd * 0.35).toFixed(2)}s" repeatCount="indefinite" values="0;1;0;0" keyTimes="0;.12;.4;1"/></circle>`;
    }
    // the central star rotates by 60° steps (C6 acting)
    const star = (x, y, r) => { let d = ''; for (let k = 0; k < 12; k++) { const t1 = k * TAU / 12, t2 = (k + 5) * TAU / 12; d += `M${f1(x + r * Math.cos(t1))} ${f1(y + r * Math.sin(t1))}L${f1(x + r * Math.cos(t2))} ${f1(y + r * Math.sin(t2))}`; } return d; };
    s += `<g class="rot"><path d="${star(cx, cy, a * 0.5)}" fill="none" stroke="${A}" stroke-width="2.4" filter="url(#g)"/><circle cx="${cx}" cy="${cy - a * 0.5}" r="5" fill="${A}"/></g>`;
    // D6 orbit of the fundamental domain
    const rr = a / Math.sqrt(3), base = [[0, 0], [a / 2, 0], [rr * Math.cos(Math.PI / 6), rr * Math.sin(Math.PI / 6)]];
    let k = 0;
    for (let i = 0; i < 6; i++) for (const refl of [1, -1]) {
      const th = i * Math.PI / 3, pts = base.map(([x, y]) => { const yy = y * refl; return [cx + x * Math.cos(th) - yy * Math.sin(th), cy + x * Math.sin(th) + yy * Math.cos(th)]; });
      const st = (k * 0.045).toFixed(3);
      s += `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}Z" fill="${refl > 0 ? A : P.c4}" fill-opacity=".55" stroke="${A}" stroke-width="1">${win(+st, .62, dur, 1, .02)}</path>`; k++;
    }
    // mirror axes drawn one by one
    for (let m = 0; m < 6; m++) { const t = m * Math.PI / 6, L = 250;
      s += `<path d="M${f1(cx - L * Math.cos(t))} ${f1(cy - L * Math.sin(t))}L${f1(cx + L * Math.cos(t))} ${f1(cy + L * Math.sin(t))}" pathLength="1" stroke-dasharray="1" stroke="${P.c3}" stroke-opacity=".7" stroke-width="1.4">${drawWin(.62 + m * 0.03, .7 + m * 0.03, .95, dur)}</path>`; }
    // a ghost copy of the domain hopping along lattice vectors (translations t1, t2)
    const tri = `M0 0L${f1(a / 2)} 0L${f1(rr * Math.cos(Math.PI / 6))} ${f1(rr * Math.sin(Math.PI / 6))}Z`;
    const hop = `M${cx} ${cy}L${cx + a} ${cy}L${f1(cx + a * 1.5)} ${f1(cy - hh)}L${f1(cx + a * 0.5)} ${f1(cy - hh)}L${f1(cx - a * 0.5)} ${f1(cy - hh)}L${cx - a} ${cy}L${f1(cx - a * 0.5)} ${f1(cy + hh)}L${f1(cx + a * 0.5)} ${f1(cy + hh)}L${cx} ${cy}`;
    for (let g = 0; g < 3; g++) s += `<path d="${tri}" fill="${P.c2}" fill-opacity="${(0.75 - g * 0.22).toFixed(2)}" stroke="${P.c2}"><animateMotion dur="9s" begin="${(-g * 0.25).toFixed(2)}s" repeatCount="indefinite" path="${hop}"/></path>`;
    s += T(1150, 660, 'p6m = ⟨ r, s, t₁, t₂ ⟩', { f: 'mono', s: 16, a: 'end', fill: A });
    s += T(1150, 636, 'obrót · odbicie · przesunięcie', { f: 'cormi', s: 18, a: 'end', fill: P.c3, op: .85 });
    return s + '</svg>';
  },

  /* I.3 — a DFA reads 1001₂, a Rule-110 computation grows, a scan line passes */
  informatyka(D) {
    const P = D.pal, A = P.accent, dur = 9;
    const st = [[860, 330], [990, 450], [860, 570]];
    let s = svgHead('informatyka', `.scan{animation:sc 4.5s linear infinite}@keyframes sc{from{transform:translateY(190px)}to{transform:translateY(690px)}}`) + `<defs>${glowDef('g', 3)}<clipPath id="grow"><rect x="400" y="215" width="300" height="0"><animate attributeName="height" values="0;260;260" keyTimes="0;.8;1" dur="${dur}s" repeatCount="indefinite"/></rect></clipPath></defs>`;
    // Rule 110 computed live (left)
    const W = 37, H = 32, c = 8; let row = Array(W).fill(0); row[W - 2] = 1; let cells = '';
    for (let r = 0; r < H; r++) { row.forEach((v, i) => { if (v) cells += `<rect x="${404 + i * c}" y="${218 + r * c}" width="${c - 1.5}" height="${c - 1.5}"/>`; });
      row = row.map((_, i) => { const l = row[i - 1] || 0, m = row[i], rr = row[i + 1] || 0, n = l * 4 + m * 2 + rr; return (110 >> n) & 1; }); }
    s += `<g clip-path="url(#grow)" fill="${P.c3}" fill-opacity=".8">${cells}</g>`;
    s += T(404, 500, 'reguła 110 · liczy krok po kroku', { f: 'mono', s: 14, fill: P.c3, op: .8 });
    // DFA run on input 1001 (= 9): q0 -1-> q1 -0-> q2 -0-> q1 -1-> q0  ✓
    const edgeQ = (a, b) => { const [x1, y1] = st[a], [x2, y2] = st[b]; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny); return `M${x1} ${y1}Q${f1(mx + nx / L * 26)} ${f1(my + ny / L * 26)} ${x2} ${y2}`; };
    const run = [[0, 1], [1, 2], [2, 1], [1, 0]], bits = ['1', '0', '0', '1'];
    run.forEach(([a, b], i) => {
      const t0 = 0.1 + i * 0.18, t1 = t0 + 0.12, path = edgeQ(a, b);
      s += `<path d="${path}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${A}" stroke-width="3" filter="url(#g)">${drawWin(t0, t1, .9, dur)}</path>`;
      s += `<circle r="8" fill="${P.c3}" filter="url(#g)">${moveWin(path, t0, t1, dur)}${win(t0, t1, dur, 1, .01)}</circle>`;
    });
    // states light up when visited
    const visits = [[0, [0, .1]], [1, [.22, .28]], [2, [.4, .46]], [1, [.58, .64]], [0, [.76, .95]]];
    for (const [q, [a, b]] of visits) { const [x, y] = st[q]; s += `<circle cx="${x}" cy="${y}" r="38" fill="${A}" fill-opacity=".22" stroke="${A}" stroke-width="3" filter="url(#g)">${win(a, b, dur, 1, .02)}</circle>`; }
    // input tape with a moving head
    const tx = 420, ty = 560;
    bits.forEach((bt, i) => { s += `<rect x="${tx + i * 40}" y="${ty}" width="36" height="36" fill="none" stroke="${P.c3}" stroke-opacity=".7"/>` + T(tx + i * 40 + 18, ty + 25, bt, { f: 'mono', s: 20, a: 'middle', fill: P.c3 }); });
    s += `<rect y="${ty - 4}" width="44" height="44" fill="none" stroke="${A}" stroke-width="2.6" filter="url(#g)"><animate attributeName="x" dur="${dur}s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.1;.28;.46;.64;.82" values="${tx - 4};${tx - 4};${tx + 36};${tx + 76};${tx + 116};${tx + 156}"/></rect>`;
    s += `<g>${win(.8, .97, dur)}${T(tx + 210, ty + 25, '9 ≡ 0 (mod 3) ✓', { f: 'mono', s: 18, fill: A })}</g>`;
    s += `<g class="scan"><rect x="360" y="0" width="840" height="2" fill="${A}" fill-opacity=".7"/><rect x="360" y="-22" width="840" height="22" fill="${A}" fill-opacity=".07"/></g>`;
    return s + '</svg>';
  },

  /* II.1 — eight random walks race to the histogram; N(0,t) slice sweeps */
  prob(D) {
    const P = D.pal, dur = 9; let s = svgHead('prob') + `<defs>${glowDef('g', 3)}</defs>`;
    const N = 130, x0 = 500, x1 = 1040, y0 = 430, sd = 13.2 / Math.sqrt(N / 60);
    for (let w = 0; w < 8; w++) {
      const r = rng(100 + w * 7); let y = y0, d = `M${x0} ${y0}`;
      for (let i = 1; i <= N; i++) { y += gauss(r) * sd; d += `L${f1(x0 + (x1 - x0) * i / N)} ${f1(y)}`; }
      const t0 = (w * 0.07), t1 = t0 + 0.38, col = w === 0 ? P.c4 : (w % 2 ? P.c2 : P.c3);
      s += `<path d="${d}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${col}" stroke-width="${w === 0 ? 2.8 : 1.6}" stroke-opacity="${w === 0 ? 1 : .8}">${drawWin(t0, t1, .9, dur)}</path>`;
      s += `<circle r="${w === 0 ? 6 : 4}" fill="${col}" filter="url(#g)">${moveWin(d, t0, t1, dur)}${win(t0, t1, dur, 1, .01)}</circle>`;
      // landing flash in the histogram
      s += `<rect x="${x1 + 14}" y="${f1(y - 5)}" width="70" height="10" fill="${col}" fill-opacity=".85" filter="url(#g)">${win(t1, t1 + .12, dur, 1, .02)}</rect>`;
    }
    // travelling density slice: N(0, t) widens like √t
    let bump = 'M0 -170'; for (let i = 0; i <= 60; i++) { const u = -3 + 6 * i / 60; bump += `L${f1(46 * Math.exp(-u * u / 2))} ${f1(u * 100)}`; }
    const vals = [], sc = []; for (let i = 0; i <= 10; i++) { const t = 0.05 + 0.95 * i / 10; vals.push(`${f1(x0 + (x1 - x0) * t)} ${y0}`); sc.push(`${(0.45 / Math.sqrt(t)).toFixed(3)} ${Math.sqrt(t).toFixed(3)}`); }
    s += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${vals.join(';')}"/>` +
      `<line x1="0" y1="-190" x2="0" y2="190" stroke="${P.c3}" stroke-opacity=".45" stroke-dasharray="3 5"/>` +
      `<g><animateTransform attributeName="transform" type="scale" dur="${dur}s" repeatCount="indefinite" values="${sc.join(';')}"/><path d="${bump.replace('M0 -170', 'M0 -171')}" fill="${P.c2}" fill-opacity=".25" stroke="${P.c2}" stroke-width="2" vector-effect="non-scaling-stroke"/></g>` +
      T(10, -200, 'Xₜ ~ N(0, t)', { f: 'mono', s: 16, fill: P.c3 }) + '</g>';
    // Galton pegs dropping beads on the left
    for (let b = 0; b < 6; b++) { const r = rng(300 + b); let d = `M440 210`, x = 440; for (let i = 1; i <= 8; i++) { x += (r() < .5 ? -1 : 1) * 9; d += `L${x} ${210 + i * 26}`; }
      s += `<circle r="4" fill="${P.c3}"><animateMotion dur="2.4s" begin="${(b * 0.4).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`; }
    for (let i = 0; i < 8; i++) for (let k = 0; k <= i; k++) s += `<circle cx="${440 + (k - i / 2) * 18}" cy="${223 + i * 26}" r="2" fill="${P.c3}" fill-opacity=".5"/>`;
    s += T(440, 455, 'deska Galtona', { f: 'cormi', s: 17, a: 'middle', fill: P.c3, op: .85 });
    return s + '</svg>';
  },

  /* II.2 — the phase flow itself: particles on every orbit, and a swinging pendulum */
  dyn(D, m) {
    const P = D.pal, { X, Y } = m, sec = 0.9;
    let s = svgHead('dyn', `.pd{transform-origin:470px 250px;animation:pd var(--T) ease-in-out infinite alternate}@keyframes pd{from{transform:rotate(var(--a))}to{transform:rotate(calc(-1 * var(--a)))}}`) + `<defs>${glowDef('g', 3)}</defs>`;
    const rk = (H) => { // closed orbit through (−a, 0); returns svg path + period
      const a = Math.acos(-H); let th = -a, p = 0, t = 0; const dt = 0.004, pts = [[th, p]];
      for (let i = 0; i < 40000; i++) { const f = (u, q) => [q, -Math.sin(u)]; const k1 = f(th, p), k2 = f(th + dt / 2 * k1[0], p + dt / 2 * k1[1]), k3 = f(th + dt / 2 * k2[0], p + dt / 2 * k2[1]), k4 = f(th + dt * k3[0], p + dt * k3[1]);
        th += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); p += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); t += dt; pts.push([th, p]); if (i > 200 && p > 0 && pts[pts.length - 2][1] <= 0) break; }
      const step = Math.max(1, Math.floor(pts.length / 140));
      return { d: 'M' + pts.filter((_, i) => i % step === 0).map(([u, q]) => `${f1(X(u))} ${f1(Y(q))}`).join('L') + 'Z', T: t, a };
    };
    const orbits = [-0.85, -0.55, -0.2, 0.2, 0.55, 0.85];
    orbits.forEach((H, i) => {
      const o = rk(H), T_ = (o.T * sec).toFixed(2), col = i === 2 ? P.c4 : P.c2;
      s += `<path d="${o.d}" fill="none" stroke="${col}" stroke-opacity="${i === 2 ? .7 : .28}" stroke-width="${i === 2 ? 2 : 1.2}"/>`;
      const n = 2 + Math.floor(i / 2);
      for (let k = 0; k < n; k++) s += `<circle r="${i === 2 && k === 0 ? 7 : 4}" fill="${i === 2 && k === 0 ? P.c4 : P.c3}" ${i === 2 && k === 0 ? 'filter="url(#g)"' : 'fill-opacity=".9"'}><animateMotion dur="${T_}s" begin="${(-k * o.T * sec / n).toFixed(2)}s" repeatCount="indefinite" path="${o.d}"/></circle>`;
      if (i === 2) s += `<g class="pd" style="--T:${(o.T * sec / 2).toFixed(2)}s;--a:${(o.a * 180 / Math.PI).toFixed(1)}deg">` +
        `<line x1="470" y1="250" x2="470" y2="330" stroke="${P.c3}" stroke-width="2"/><circle cx="470" cy="330" r="11" fill="${P.c4}" filter="url(#g)"/></g>`;
    });
    // rotating (open) orbits: above flows right, below flows left
    for (const H of [1.5, 2.4, 3.4]) for (const sg of [1, -1]) {
      let d = ''; for (let k = 0; k <= 160; k++) { const th = sg * (-5.2 + 10.4 * k / 160); const p = sg * Math.sqrt(2 * (H + Math.cos(th))); d += `${k ? 'L' : 'M'}${f1(X(th))} ${f1(Y(p))}`; }
      const durO = (10.4 / Math.sqrt(2 * H) * sec * 1.2).toFixed(2);
      for (let k = 0; k < 3; k++) s += `<circle r="3.5" fill="${P.c1}"><animateMotion dur="${durO}s" begin="${(-k * durO / 3).toFixed(2)}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" dur="${durO}s" begin="${(-k * durO / 3).toFixed(2)}s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.1;.9;1"/></circle>`;
    }
    // separatrix breathing
    let sx = ''; for (const sg of [1, -1]) { sx += 'M'; for (let k = 0; k <= 200; k++) { const th = -Math.PI * 1.75 + 3.5 * Math.PI * k / 200; sx += `${k ? 'L' : ''}${f1(X(th))} ${f1(Y(sg * 2 * Math.abs(Math.cos(th / 2))))}`; } }
    s += `<path d="${sx}" fill="none" stroke="${P.c4}" stroke-width="3" filter="url(#g)"><animate attributeName="stroke-opacity" values=".15;.8;.15" dur="4s" repeatCount="indefinite"/></path>`;
    s += T(500, 250, "θ'' = −sin θ", { f: 'mono', s: 17, fill: P.c3 }) + T(500, 272, 'ten sam ruch w przestrzeni fazowej', { f: 'cormi', s: 16, fill: P.c3, op: .8 });
    return s + '</svg>';
  },

  /* III.1 — lives cross the Lexis diagram; the period line sweeps; age 65 glows */
  fin(D) {
    const P = D.pal, dur = 12, X = t => 540 + 580 * t / 120, Y = a => 740 - 490 * a / 105;
    let s = svgHead('fin', `.cw{animation:r 24s linear infinite}.ccw{animation:r 32s linear infinite reverse}@keyframes r{to{transform:rotate(360deg)}}`) + `<defs>${glowDef('g', 3)}</defs>`;
    // period sweep
    s += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${X(0)} 0;${X(120)} 0"/><line x1="0" y1="${Y(105)}" x2="0" y2="${Y(0)}" stroke="${P.ink}" stroke-opacity=".5" stroke-dasharray="4 5"/>${T(6, Y(0) - 8, 'okres t', { f: 'mono', s: 13, fill: P.ink, op: .7 })}</g>`;
    // age 65 band
    s += `<line x1="${X(0)}" y1="${f1(Y(65))}" x2="${X(120)}" y2="${f1(Y(65))}" stroke="${P.c3}" stroke-width="2"><animate attributeName="stroke-opacity" values=".15;.9;.15" dur="3.2s" repeatCount="indefinite"/></line>` + T(X(120) - 4, Y(65) - 8, 'x = 65', { f: 'mono', s: 14, a: 'end', fill: P.c3 });
    // three cohorts
    [[12, 84, 0], [44, 71, .25], [78, 42, .5]].forEach(([b, life, t0]) => {
      const tEnd = Math.min(120, b + life), aEnd = tEnd - b, cens = b + life > 120;
      const d = `M${f1(X(b))} ${f1(Y(0))}L${f1(X(tEnd))} ${f1(Y(aEnd))}`, t1 = t0 + 0.32;
      s += `<path d="${d}" pathLength="1" stroke-dasharray="1" fill="none" stroke="#ffe6b0" stroke-width="3" filter="url(#g)">${drawWin(t0, t1, .96, dur)}</path>`;
      s += `<circle r="7" fill="#ffe6b0" filter="url(#g)">${moveWin(d, t0, t1, dur)}${win(t0, t1, dur, 1, .01)}</circle>`;
      s += `<g>${win(t1, .96, dur)}${cens ? T(X(tEnd) - 6, Y(aEnd) + 4, '▶ cenzura', { f: 'mono', s: 13, a: 'end', fill: P.c3 }) : T(X(tEnd) + 8, Y(aEnd) - 6, '†', { f: 'corm', s: 24, fill: '#ffe6b0' })}</g>`;
      s += `<g>${win(t0, t0 + .06, dur)}${T(X(b), Y(0) + 22, 'ur. ' + b, { f: 'mono', s: 13, a: 'middle', fill: '#ffe6b0' })}</g>`;
    });
    // guilloché rosettes
    const guil = (R, r, dd, n, scl) => { const g = (u, v) => v ? g(v, u % v) : u; let p = 'M'; for (let i = 0; i <= n; i++) { const t = i / n * TAU * r / g(R, r); p += `${f1(scl * ((R - r) * Math.cos(t) + dd * Math.cos((R - r) / r * t)))} ${f1(scl * ((R - r) * Math.sin(t) - dd * Math.sin((R - r) / r * t)))}L`; } return p.slice(0, -1); };
    s += `<g transform="translate(400 330)"><g class="cw"><path d="${guil(48, 11, 26, 700, 1.1)}" fill="none" stroke="${P.c3}" stroke-width=".8"/></g><g class="ccw"><path d="${guil(52, 13, 30, 700, 1.05)}" fill="none" stroke="${P.c4}" stroke-width=".8" stroke-opacity=".9"/></g></g>`;
    s += T(300, 480, 'ₜpₓ = exp(−∫₀ᵗ μ(x+s) ds)', { f: 'mono', s: 15, fill: P.c3 });
    s += T(300, 504, 'każda linia to jedno życie', { f: 'cormi', s: 17, fill: P.ink, op: .8 });
    return s + '</svg>';
  },

  /* III.2 — tâtonnement turns the price line, trade moves ω to equilibrium */
  econ(D) {
    const P = D.pal, dur = 10, bx = 520, by = 150, bw = 560, bh = 560, Xt = 10, Yt = 10;
    const X = x => bx + bw * x / Xt, Y = y => by + bh - bh * y / Yt, a = 0.5, b = 0.35, wA = [7.5, 2];
    const pE = (a * wA[1] + b * (Yt - wA[1])) / ((1 - a) * wA[0] + (1 - b) * (Xt - wA[0]));
    const xe = a * (pE * wA[0] + wA[1]) / pE, ye = (1 - a) * (pE * wA[0] + wA[1]);
    const ox = X(wA[0]), oy = Y(wA[1]), ex = X(xe), ey = Y(ye);
    const angOf = p => Math.atan2(-(Y(wA[1] - p) - Y(wA[1])), X(wA[0] + 1) - X(wA[0])) * 180 / Math.PI;
    const a0 = -angOf(0.35), a1 = -angOf(pE), a2 = -angOf(1.1);
    let s = svgHead('econ', `.pl{transform-origin:${f1(ox)}px ${f1(oy)}px;animation:pl ${dur}s ease-in-out infinite}@keyframes pl{0%{transform:rotate(${f1(a0)}deg)}18%{transform:rotate(${f1(a2)}deg)}32%{transform:rotate(${f1(a0 * .4 + a1 * .6)}deg)}44%,100%{transform:rotate(${f1(a1)}deg)}}`) + `<defs>${glowDef('g', 3)}<clipPath id="bx"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}"/></clipPath></defs>`;
    s += `<g clip-path="url(#bx)"><g class="pl"><line x1="${f1(ox - 900)}" y1="${f1(oy)}" x2="${f1(ox + 900)}" y2="${f1(oy)}" stroke="${P.c4}" stroke-width="2.6" filter="url(#g)"/></g>`;
    // tangent indifference curves at E
    const uA = Math.pow(xe, a) * Math.pow(ye, 1 - a), uB = Math.pow(Xt - xe, b) * Math.pow(Yt - ye, 1 - b);
    let ia = '', ib = ''; for (let x = 0.4; x <= Xt; x += 0.05) { const y = Math.pow(uA / Math.pow(x, a), 1 / (1 - a)); if (y <= Yt) ia += `${ia ? 'L' : 'M'}${f1(X(x))} ${f1(Y(y))}`; const y2 = Math.pow(uB / Math.pow(x, b), 1 / (1 - b)); if (y2 <= Yt) ib += `${ib ? 'L' : 'M'}${f1(X(Xt - x))} ${f1(Y(Yt - y2))}`; }
    s += `<path d="${ia}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.c1}" stroke-width="3" filter="url(#g)">${drawWin(.62, .78, .96, dur)}</path><path d="${ib}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.c2}" stroke-width="3" filter="url(#g)">${drawWin(.62, .78, .96, dur)}</path>`;
    // light running along the contract curve
    let cc = ''; for (let x = 0.05; x < Xt; x += 0.05) { const k1 = a / (1 - a), k2 = b / (1 - b), y = k2 * Yt * x / (k1 * (Xt - x) + k2 * x); cc += `${cc ? 'L' : 'M'}${f1(X(x))} ${f1(Y(y))}`; }
    s += `<path d="${cc}" pathLength="100" fill="none" stroke="${P.c3}" stroke-width="3.2" stroke-dasharray="10 90" filter="url(#g)"><animate attributeName="stroke-dashoffset" values="100;0" dur="3s" repeatCount="indefinite"/></path></g>`;
    // trade: ω → E along the budget line
    const tr = `M${f1(ox)} ${f1(oy)}L${f1(ex)} ${f1(ey)}`;
    s += `<path d="${tr}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.ink}" stroke-width="2">${drawWin(.46, .6, .96, dur)}</path>`;
    s += `<circle r="8" fill="${P.ink}" filter="url(#g)">${moveWin(tr, .46, .6, dur)}${win(.46, .62, dur, 1, .01)}</circle>`;
    s += `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="10" fill="${P.c4}" filter="url(#g)">${win(.6, .96, dur)}</circle>`;
    s += `<g>${win(.62, .96, dur)}${T(ex + 16, ey - 14, 'E — równowaga Walrasa', { f: 'cormi', s: 19, fill: P.c4 })}</g>`;
    s += `<g>${win(.02, .44, dur)}${T(ox - 20, oy + 46, 'tâtonnement: cena szuka równowagi', { f: 'cormi', s: 18, a: 'end', fill: P.c4 })}</g>`;
    s += T(1080, 740, 'krzywa kontraktowa · optimum Pareto', { f: 'mono', s: 14, a: 'end', fill: P.c3, op: .85 });
    return s + '</svg>';
  },

  /* III.3 — data streams along the spirals, a radar classifies, a small net fires */
  ml(D, m) {
    const P = D.pal, { cx, cy, sc } = m;
    let s = svgHead('ml', `.rd{transform-origin:${cx}px ${cy}px;animation:r 6s linear infinite}@keyframes r{to{transform:rotate(360deg)}}.fl{animation:f 1.6s linear infinite}@keyframes f{to{stroke-dashoffset:-24}}`) +
      `<defs>${glowDef('g', 3)}<radialGradient id="wd" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} ${cy}) scale(300)"><stop offset="0" stop-color="${P.c3}" stop-opacity=".35"/><stop offset="1" stop-color="${P.c3}" stop-opacity="0"/></radialGradient></defs>`;
    // radar wedge
    s += `<g class="rd"><path d="M${cx} ${cy}L${cx + 300} ${cy}A300 300 0 0 0 ${f1(cx + 300 * Math.cos(-0.6))} ${f1(cy + 300 * Math.sin(-0.6))}Z" fill="url(#wd)"/><line x1="${cx}" y1="${cy}" x2="${cx + 300}" y2="${cy}" stroke="${P.c3}" stroke-opacity=".6"/></g>`;
    // decision boundary spirals sin(θ − r) = 0, glowing flow
    for (const off of [0, Math.PI]) { let d = ''; for (let k = 0; k <= 200; k++) { const r = 0.1 + 4.4 * k / 200, th = r + off; d += `${k ? 'L' : 'M'}${f1(cx + r * sc * Math.cos(th))} ${f1(cy - r * sc * Math.sin(th))}`; }
      s += `<path class="fl" d="${d}" fill="none" stroke="${P.c3}" stroke-width="2.4" stroke-dasharray="14 10" filter="url(#g)" stroke-opacity=".9"/>`; }
    // data streaming outward along both arms
    for (const [cls, off] of [[0, 0], [1, Math.PI]]) {
      let d = ''; for (let k = 0; k <= 160; k++) { const t = 0.25 + 4.1 * k / 160, th = t + off + Math.PI / 2; d += `${k ? 'L' : 'M'}${f1(cx + t * sc * Math.cos(th))} ${f1(cy - t * sc * Math.sin(th))}`; }
      for (let k = 0; k < 14; k++) s += `<circle r="4.5" fill="${cls ? P.c2 : P.c1}" filter="url(#g)"><animateMotion dur="7s" begin="${(-k * 0.5).toFixed(2)}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.85;1" dur="7s" begin="${(-k * 0.5).toFixed(2)}s" repeatCount="indefinite"/></circle>`;
    }
    // a small network on the left, signals flowing
    const lay = [[4, 260], [5, 330], [5, 400], [2, 470]], nodes = lay.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 430 + (i - (n - 1) / 2) * 46]));
    let net = '';
    for (let l = 0; l < nodes.length - 1; l++) for (const [x1, y1] of nodes[l]) for (const [x2, y2] of nodes[l + 1]) net += `<path class="fl" d="M${x1} ${y1}L${x2} ${f1(y2)}" stroke="${(x1 + y2) % 3 ? P.c1 : P.c2}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="4 8" style="animation-delay:${((y1 % 7) / 7).toFixed(2)}s"/>`;
    nodes.flat().forEach(([x, y], i) => { net += `<circle cx="${x}" cy="${f1(y)}" r="9" fill="${P.ground}" stroke="${i % 2 ? P.c2 : P.c1}" stroke-width="2"><animate attributeName="fill" values="${P.ground};${i % 2 ? P.c2 : P.c1};${P.ground}" dur="1.6s" begin="${((x - 260) / 210 * 0.8).toFixed(2)}s" repeatCount="indefinite"/></circle>`; });
    s += net + T(365, 296, 'sieć uczy się granicy', { f: 'mono', s: 14, a: 'middle', fill: P.c3, op: .85 });
    // loss curve drawing
    let lc = 'M250 600'; for (let i = 1; i <= 50; i++) lc += `L${250 + i * 4.4} ${f1(600 + 90 * (1 - Math.exp(-i / 9)) + Math.sin(i * 1.7) * 3)}`;
    s += `<path d="${lc}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.c1}" stroke-width="2">${drawWin(0, .6, .92, 6)}</path><line x1="250" y1="600" x2="250" y2="700" stroke="${P.c3}" stroke-opacity=".5"/><line x1="250" y1="700" x2="480" y2="700" stroke="${P.c3}" stroke-opacity=".5"/>` + T(256, 592, 'strata ↓', { f: 'mono', s: 13, fill: P.c3, op: .8 });
    return s + '</svg>';
  },

  /* IV.1 — Porphyry's descent: affirm the differentia, strike the negation */
  filozofia(D) {
    const P = D.pal, dur = 10, cx = 830, lv = [108, 212, 316, 420, 524, 628];
    const df = [['corporea', 'incorporea'], ['animatum', 'inanimatum'], ['sensibile', 'insensibile'], ['rationale', 'irrationale'], ['mortale', 'immortale']];
    const names = ['SVBSTANTIA', 'CORPVS', 'CORPVS ANIMATVM', 'ANIMAL', 'ANIMAL RATIONALE', 'HOMO'];
    let s = svgHead('filozofia') + `<defs>${glowDef('g', 3)}</defs>`;
    // twinkling flecks of the porphyry
    const r = rng(9); for (let i = 0; i < 34; i++) { const x = 120 + r() * 1060, y = 80 + r() * 660; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1 + r() * 2)}" fill="${P.c3}"><animate attributeName="opacity" values="0;.9;0" dur="${f1(2 + r() * 3)}s" begin="${f1(r() * 3)}s" repeatCount="indefinite"/></circle>`; }
    // light descending the trunk
    const trunk = `M${cx} ${lv[0]}L${cx} ${lv[5]}`;
    s += `<path d="${trunk}" pathLength="1" stroke-dasharray="1" stroke="${P.accent}" stroke-width="4" filter="url(#g)">${drawWin(.03, .7, .95, dur)}</path>`;
    s += `<circle r="9" fill="#fff2c8" filter="url(#g)">${moveWin(trunk, .03, .7, dur)}${win(.03, .72, dur, 1, .01)}</circle>`;
    lv.forEach((y, i) => { const w = Math.max(130, names[i].length * 15 + 40), t = .03 + .67 * i / 5;
      s += `<ellipse cx="${cx}" cy="${y}" rx="${w / 2 + 3}" ry="30" fill="none" stroke="${P.accent}" stroke-width="3" filter="url(#g)">${win(t, .95, dur, 1, .02)}</ellipse>`; });
    df.forEach(([aa, bb], i) => {
      const y = (lv[i] + lv[i + 1]) / 2, t = .03 + .67 * (i + .5) / 5;
      s += `<path d="M${cx - 6} ${y}C${cx - 60} ${y - 26} ${cx - 120} ${y - 10} ${cx - 150} ${y}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.accent}" stroke-width="3" filter="url(#g)">${drawWin(t - .03, t + .03, .95, dur)}</path>`;
      s += `<g>${win(t, .95, dur)}${T(cx - 160, y + 7, aa, { f: 'fell', s: 19, a: 'end', fill: P.accent })}</g>`;
      const wTxt = bb.length * 8.6;
      s += `<path d="M${cx + 156} ${y + 1}L${f1(cx + 164 + wTxt)} ${y + 1}" pathLength="1" stroke-dasharray="1" stroke="${P.c4}" stroke-width="2">${drawWin(t + .01, t + .06, .95, dur)}</path>`;
    });
    // the individuals at the end
    [['SOCRATES', cx - 200], ['PLATO', cx], ['ARISTOTELES', cx + 210]].forEach(([t, x], i) => {
      const t0 = .72 + i * .06;
      s += `<path d="M${cx} ${lv[5] + 27}Q${cx} 690 ${x} 706" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.accent}" stroke-width="2.4">${drawWin(t0, t0 + .05, .95, dur)}</path>`;
      s += `<g filter="url(#g)">${win(t0 + .04, .95, dur)}${T(x, 730, t, { f: 'cinzel', s: 15, a: 'middle', fill: P.accent })}</g>`;
    });
    s += `<g>${win(.5, .95, dur)}${T(140, 700, 'genus + differentia = species', { f: 'fell', s: 22, fill: P.accent })}</g>`;
    return s + '</svg>';
  },

  /* IV.2 — the sentence is read word by word; dependencies and the hierarchy light up */
  lingwistyka(D) {
    const P = D.pal, dur = 10, cx = 800, base = 600, y0 = 690;
    const words = ['W', 'lipcu', 'ojciec', 'mój', 'wyjeżdżał', 'do', 'wód'];
    const mctx = document.createElement('canvas').getContext('2d'); mctx.font = '26px Uncial, "Uncial Antiqua", Georgia, serif';
    const wid = words.map(w => mctx.measureText(w).width + 24), tot = wid.reduce((u, v) => u + v, 0);
    let x = cx - tot / 2; const xs = wid.map(w => { const c = x + w / 2; x += w; return c; });
    let s = svgHead('lingwistyka') + `<defs>${glowDef('g', 3)}</defs>`;
    // archivolts pulse from inside out
    [150, 210, 270, 330].forEach((r, i) => { s += `<path d="M${cx - r} ${base}A${r} ${r} 0 0 1 ${cx + r} ${base}" fill="none" stroke="${P.c3}" stroke-width="3" filter="url(#g)"><animate attributeName="stroke-opacity" values="0;.9;0;0" keyTimes="0;.08;.25;1" dur="4s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite"/></path>`; });
    // reading cursor + word highlight
    const step = .07;
    words.forEach((w, i) => {
      const t = .02 + i * step;
      s += `<g filter="url(#g)">${win(t, .92, dur)}${T(xs[i], y0, w, { f: 'uncial', s: 26, a: 'middle', fill: P.accent })}</g>`;
      s += `<rect x="${f1(xs[i] - wid[i] / 2 + 6)}" y="${y0 + 8}" width="${f1(wid[i] - 12)}" height="3" fill="${P.accent}">${win(t, t + step, dur, 1, .005)}</rect>`;
    });
    // dependency arcs appear once both words are read
    const arcs = [[1, 0, 'case'], [4, 1, 'obl'], [4, 2, 'nsubj'], [2, 3, 'det:poss'], [6, 5, 'case'], [4, 6, 'obl']];
    arcs.forEach(([h, dp, lab], k) => {
      const x1 = xs[h], x2 = xs[dp], hg = 26 + Math.abs(h - dp) * 22, t = .02 + (Math.max(h, dp) + 1) * step + k * 0.012;
      s += `<path d="M${f1(x1)} ${y0 - 34}C${f1(x1)} ${y0 - 34 - hg} ${f1(x2)} ${y0 - 34 - hg} ${f1(x2)} ${y0 - 38}" pathLength="1" stroke-dasharray="1" fill="none" stroke="${P.c3}" stroke-width="2.6" filter="url(#g)">${drawWin(t, t + .06, .92, dur)}</path>`;
      s += `<g>${win(t + .05, .92, dur)}${T((x1 + x2) / 2, y0 - 40 - hg * .76, lab, { f: 'mono', s: 13, a: 'middle', fill: P.c3 })}</g>`;
    });
    s += `<path d="M${f1(xs[4])} ${y0 - 34}L${f1(xs[4])} ${y0 - 120}" pathLength="1" stroke-dasharray="1" stroke="${P.accent}" stroke-width="2.6">${drawWin(.55, .6, .92, dur)}</path>`;
    // tokenizer pieces drift in under the words
    const toks = ['▁W', '▁lip|cu', '▁oj|ciec', '▁mój', '▁wy|jeż|dżał', '▁do', '▁wód'];
    toks.forEach((t, i) => { s += `<g>${win(.62 + i * .025, .92, dur)}${T(xs[i], y0 + 34, t, { f: 'mono', s: 14, a: 'middle', fill: P.c3 })}</g>`; });
    s += `<g>${win(.66, .92, dur)}${T(cx, 290, 'zdanie → drzewo → tokeny', { f: 'cormi', s: 19, a: 'middle', fill: P.accent })}</g>`;
    return s + '</svg>';
  }
};

/* the comet that runs around the frame on hover (no viewBox: % geometry) */
function ringSVG(D) {
  const A = D.pal.accent;
  return `<svg xmlns="http://www.w3.org/2000/svg"><style>rect{animation:c 7s linear infinite}@keyframes c{to{stroke-dashoffset:-1}}${RM2}</style>` +
    `<rect x="1" y="1" width="99.6%" height="99.4%" fill="none" stroke="${A}" stroke-width="3" pathLength="1" stroke-dasharray=".1 .4" stroke-linecap="round" opacity=".9"/></svg>`;
}

async function artV2(D) {
  const P = D.pal, cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'); const m = MOTIF[D.id](ctx, P) || {};
  const L = LAYERS[D.id](D, P, m);
  let bg = L.bg || '';
  bg = bg.replace(/<g class="hv-tat"[^>]*>[\s\S]*?<\/g>/, '').replace(/<circle[^>]*class="hv-show"[^>]*\/>/g, '');
  for (const cut of ['<g class="hv-gold">', '<g class="hv-in">']) { const i = bg.indexOf(cut); if (i >= 0) bg = bg.slice(0, i); }
  if (D.id === 'algebra') bg = bg.replace(/<rect x="0" y="0" width="600"[^>]*\/>/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}"><style>${window.FONTCSS}</style>${bg}</svg>`;
  const im = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  if (im) ctx.drawImage(im, 0, 0);
  const [x, y, w, h] = cropOf(D.id);
  const out = document.createElement('canvas'); out.width = OUT_W; out.height = OUT_H;
  const o = out.getContext('2d'); o.fillStyle = P.ground; o.fillRect(0, 0, OUT_W, OUT_H);
  o.drawImage(cv, x, y, w, h, 0, 0, OUT_W, OUT_H);
  return { webp: out.toDataURL('image/webp', 0.82), m, L };
}
