/* Codex Illuminatus · v5: § II.3 Procesy i analiza stochastyczna
   One stochastic differential equation, dX = (X − X³) dt + σ dW, X₀ = 0, shown whole:
   the heat is its transition density p(t, x) (Fokker–Planck, solved numerically), the engraved
   lines are its quantiles, the pale threads are sample paths (Euler–Maruyama).
   Loaded after plates3.js. */

const SDE = (() => {
  const S = 0.44, TT = 7, X0p = 560, X1p = 1200, CY = 432, SC = 112;     // σ, horizon, pixel mapping
  const N = 241, L = 2.4, dx = 2 * L / (N - 1), dt = 0.0008, xs = Array.from({ length: N }, (_, i) => -L + i * dx);
  let p = xs.map(x => Math.exp(-x * x / (2 * 0.035 ** 2))); let m = p.reduce((a, b) => a + b, 0) * dx; p = p.map(v => v / m);
  const cols = [], W = X1p - X0p, steps = Math.round(TT / dt), b = x => x - x * x * x, D = S * S / 2; let k = 0;
  for (let c = 0; c <= W; c++) {                                            // conservative finite differences
    const upto = Math.round(steps * c / W);
    for (; k < upto; k++) { const F = new Float64Array(N + 1);
      for (let i = 1; i < N; i++) { const xm = (xs[i - 1] + xs[i]) / 2; F[i] = b(xm) * (p[i - 1] + p[i]) / 2 - D * (p[i] - p[i - 1]) / dx; }
      p = p.map((v, i) => Math.max(0, v - dt * (F[i + 1] - F[i]) / dx)); }
    cols.push(p.slice());
  }
  const X = t => X0p + W * t / TT, Y = x => CY - SC * x;
  const path = (seed, n = 330) => { const r = rng(seed), h = TT / n; let x = 0; const o = [[0, 0]]; for (let i = 1; i <= n; i++) { x += b(x) * h + S * Math.sqrt(h) * gauss(r); o.push([i * h, x]); } return o; };
  const d = pts => 'M' + pts.map(([t, x]) => `${X(t).toFixed(1)} ${Y(x).toFixed(1)}`).join('L');
  const quant = q => { let s = ''; cols.forEach((c, i) => { if (i % 6) return; let a = 0, j = 0; while (j < N - 1 && a + c[j] * dx < q) { a += c[j] * dx; j++; } const x = xs[j] - dx / 2 + dx * (q - a) / Math.max(c[j] * dx, 1e-9); s += `${s ? 'L' : 'M'}${X0p + i} ${Y(x).toFixed(1)}`; }); return s; };
  // seeds: up, down, one that leaves its well and crosses to the other, and two more
  const end = o => o[o.length - 1][1], at = (o, t) => o[Math.round(t / TT * (o.length - 1))][1];
  const pick = f => { for (let s = 11; s < 20000; s++) if (f(path(s))) return s; throw Error('no path'); };
  const cross = pick(o => at(o, 2.6) < -.8 && at(o, 3.4) < -.6 && end(o) > .85 && at(o, 5.6) > .7), up = pick(o => at(o, 2) > .7 && end(o) > .9 && Math.min(...o.slice(110).map(v => v[1])) > .35), dn = pick(o => at(o, 2) < -.7 && end(o) < -.9 && Math.max(...o.slice(110).map(v => v[1])) < -.35);
  return { S, TT, X0p, X1p, CY, SC, N, L, dx, xs, cols, X, Y, path, d, quant, cross, up, dn };
})();
const HEAT = [[0, null], [.08, '#1f0d29'], [.26, '#4d1659'], [.46, '#a82a90'], [.62, '#e8558f'], [.76, '#ff8d62'], [.90, '#ffc878'], [1, '#fff3d6']];

MOTIF.stoch = function (ctx, P) {
  const G = hex(P.ground), H = HEAT.map(([v, c]) => [v, c ? hex(c) : G]), { X0p, X1p, CY, SC, N, L, dx, cols } = SDE;
  const col = v => { let i = 1; while (i < H.length - 1 && v > H[i][0]) i++; const t = Math.max(0, Math.min(1, (v - H[i - 1][0]) / (H[i][0] - H[i - 1][0]))); return mixc(H[i - 1][1], H[i][1], t); };
  ctx.fillStyle = P.ground; ctx.fillRect(0, 0, PW, PH);
  const img = ctx.getImageData(0, 0, PW, PH), d = img.data;
  for (let px = X0p; px < X1p; px++) { const c = cols[px - X0p], mx = Math.max(...c), t = (px - X0p) / (X1p - X0p), g = .70 + .30 * Math.exp(-t * 4);
    for (let py = 0; py < PH; py++) { const f = ((CY - py) / SC + L) / dx; if (f < 0 || f >= N - 1) continue; const i = Math.floor(f), v = c[i] + (c[i + 1] - c[i]) * (f - i);
      const q = col(Math.pow(v / mx, 1.05) * g), o = (py * PW + px) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; } }
  ctx.putImageData(img, 0, 0);
  // the source glows where every path starts
  const s = ctx.createRadialGradient(X0p, CY, 0, X0p, CY, 110); s.addColorStop(0, 'rgba(255,196,107,.75)'); s.addColorStop(.25, 'rgba(232,79,196,.35)'); s.addColorStop(1, 'rgba(232,79,196,0)');
  ctx.fillStyle = s; ctx.fillRect(X0p - 110, CY - 110, 220, 220);
  return {};
};
LAYERS.stoch = function (D, P) {
  const { X, Y, TT, X0p, d, path, quant, cross, up, dn } = SDE;
  let s = ''; for (const q of [.005, .02, .05, .1, .17, .25, .33, .41, .47, .5, .53, .59, .67, .75, .83, .9, .95, .98, .995]) s += `<path d="${quant(q)}" fill="none" stroke="#ffe9c9" stroke-opacity="${q === .5 ? .5 : .24}" stroke-width=".9"/>`;
  for (const [sd, op] of [[up, .5], [dn, .5], [cross, .95]]) s += `<path d="${d(path(sd))}" fill="none" stroke="#14060f" stroke-opacity="${op * .55}" stroke-width="3"/><path d="${d(path(sd))}" fill="none" stroke="#fff6e6" stroke-opacity="${op}" stroke-width="1.25" stroke-linejoin="round"/>`;
  s += `<circle cx="${X0p}" cy="${Y(0)}" r="4.5" fill="#fff3d6"/><text x="${X0p - 12}" y="${Y(0) + 5}" text-anchor="end" class="pm" fill="${P.c3}">X₀ = 0</text>`;
  s += `<text x="1182" y="230" text-anchor="end" class="pm" fill="${P.c3}">dXₜ = (Xₜ − Xₜ³) dt + σ dWₜ</text><text x="1182" y="250" text-anchor="end" class="pm" fill="${P.c1b}">∂ₜp = −∂ₓ[(x − x³) p] + ½σ² ∂ₓₓp</text>`;
  const corner = [0, 6, 12].map((k, i) => `<path d="M${k} 21V${k}H21" fill="none" stroke="${i === 2 ? P.accent : i ? P.c4 : P.frame}" stroke-width="1.4"/>`).join('');  // a filtration: ℱ₀ ⊂ ℱₛ ⊂ ℱₜ
  const r = rng(77); let y = 70, ini = 'M0 70'; for (let i = 1; i <= 90; i++) { y += gauss(r) * 7 - (y - 70) * .02; ini += `L${(i * 140 / 90).toFixed(1)} ${y.toFixed(1)}`; }
  let y2 = 74, in2 = 'M0 74'; for (let i = 1; i <= 90; i++) { y2 += gauss(r) * 7 - (y2 - 70) * .02; in2 += `L${(i * 140 / 90).toFixed(1)} ${y2.toFixed(1)}`; }
  return { bg: s, orn: '', hov: '', corner, initial: `<path d="${in2}" fill="none" stroke="${P.c4}" stroke-opacity=".5"/><path d="${ini}" fill="none" stroke="${P.c1b}" stroke-opacity=".85" stroke-width="1.2"/>` };
};
TILES.stoch = P => [48, [-9, 13].map(y => `<path transform="translate(0 ${y})" d="M0 11L4 8L7 13L11 6L14 9L18 4L22 10L25 8L29 15L32 12L36 18L40 13L43 15L48 11" fill="none" stroke="${P.accent}" stroke-opacity=".6"/>`).join('')];   // drawn twice: the bands show a tile seam in their middle
CROP.stoch = [360, 180, 840];

RICH.stoch = function (D) {
  const P = D.pal, dur = 12, { X, Y, TT, X0p, d, path, cross, up, dn } = SDE;
  let s = svgHead('stoch') + `<defs><radialGradient id="sp"><stop offset="0" stop-color="#ffc46b" stop-opacity=".8"/><stop offset=".45" stop-color="${P.accent}" stop-opacity=".3"/><stop offset="1" stop-color="${P.accent}" stop-opacity="0"/></radialGradient></defs>`;
  // the source beats
  for (let k = 0; k < 3; k++) s += `<circle cx="${X0p}" cy="${Y(0)}" fill="none" stroke="${P.c3}" stroke-width="1.6"><animate attributeName="r" values="5;54" dur="3s" begin="${k}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="3s" begin="${k}s" repeatCount="indefinite"/></circle>`;
  // paths run through their own density, revealed exactly by the moving front of time
  const W = X(TT) - X0p, grow = `<animate attributeName="width" values="10;10;${W + 14};${W + 14}" keyTimes="0;.10;.66;1" dur="${dur}s" repeatCount="indefinite"/>`;
  s += `<clipPath id="ct"><rect x="${X0p - 10}" y="170" width="10" height="520">${grow}</rect></clipPath><g clip-path="url(#ct)" fill="none" stroke-linejoin="round" stroke-linecap="round"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.94;.98;1" dur="${dur}s" repeatCount="indefinite"/>`;
  [[up, P.c3, 1.7], [dn, P.c4, 1.7], [cross, '#ffffff', 2.4]].forEach(([sd, col, w], k) => {
    s += `<g stroke="${col}"><path d="${d(path(sd))}" stroke-width="${f1(w * 4)}" stroke-opacity=".16"/></g><path d="${d(path(sd))}" stroke="${col}" stroke-width="${w}"/>`; });
  s += '</g>';
  // the front of time: what is known at t
  s += `<g stroke="#fff3d6"><line x1="${X0p}" y1="262" x2="${X0p}" y2="612" stroke-opacity=".55" stroke-width="1.2"/><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${X(TT) - X0p} 0;${X(TT) - X0p} 0" keyTimes="0;.10;.66;1" dur="${dur}s" repeatCount="indefinite"/>${win(.10, .66, dur, 1, .02)}</g>`;
  // the stopping time: first passage of the crossing path over the ridge after it had settled below
  const cp = path(cross), i0 = cp.findIndex(([t]) => t > 2.6), j = cp.findIndex(([t, x], i) => i > i0 && x >= 0), tt = .10 + .56 * cp[j][0] / TT, tx = X(cp[j][0]), ty = Y(0);
  s += `<g>${win(tt, .94, dur, 1, .01)}<circle cx="${f1(tx)}" cy="${f1(ty)}" r="18" fill="url(#sp)"/><circle cx="${f1(tx)}" cy="${f1(ty)}" r="6.5" fill="none" stroke="#fff" stroke-width="2"/><line x1="${f1(tx)}" y1="${f1(ty + 9)}" x2="${f1(tx)}" y2="578" stroke="#fff" stroke-opacity=".8" stroke-dasharray="3 5"/>${T(tx + 10, 577, 'τ — moment stopu', { f: 'cormi', s: 20, fill: '#fff3d6' })}</g>`;
  s += `<path d="M${X0p} ${Y(0)}H1200" stroke="#fff3d6" stroke-opacity=".28" stroke-dasharray="2 7"/>`;
  // Itô's formula, term by term
  const tm = [['df(X)', 0, '#fff3d6'], ['= f′(X) dX', 0, P.c1b], ['+ ½ f″(X) d⟨X⟩', 0, P.c3]];
  let ix = 800; tm.forEach(([t, , c], k) => { s += `<g>${win(.70 + k * .045, .95, dur)}${T(ix, 632, t, { f: 'mono', s: 17, fill: c })}</g>`; ix += t.length * 10.2 + 10; });
  return s + '</svg>';
};
