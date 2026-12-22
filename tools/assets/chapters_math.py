"""Codex Illuminatus · poziom II — matematyka frontispisów, sigli i wzorów tła.

Każdy rysunek jest liczony, nie rysowany ręcznie. Tekst wychodzi jako <text data-f=…>,
a outline.js zamienia go potem na kontury (pliki nie zależą od fontów).


frontispiece(id, pal)  -> inner SVG markup for viewBox 0 0 640 440
sigil(id, k, pal)      -> inner SVG markup for viewBox 0 0 100 100 (variant k)
pattern(id, pal)       -> inner SVG markup for a faint page pattern (viewBox 0 0 1440 H)
N_SIGILS[id]           -> number of sigil variants for the discipline

Everything is computed: no hand-drawn "maths".
"""
import math, random
import numpy as np

F = lambda v: f"{v:.1f}".rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-9 else str(int(round(v)))


def poly(pts, close=False):
    s = "M" + " L".join(f"{F(x)} {F(y)}" for x, y in pts)
    return s + (" Z" if close else "")


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, s, size=12, fill="#fff", anchor="start", family="mono", style="", weight=400, ls=0):
    """<text> dla outline.js: data-f = klucz fontu (mono, corm, cormi, cinzel, deco, fell, chakra)."""
    f = family
    if "italic" in style and f == "corm": f = "cormi5"
    return (f'<text data-f="{f}" x="{F(x)}" y="{F(y)}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" '
            f'letter-spacing="{ls}">{esc(s)}</text>')

MONO = "mono"
SERIF = "corm"
CINZEL = "cinzel"
FELL = "fell"

# ---------------------------------------------------------------------------
# FRONTISPIECES  (640 x 440)
# ---------------------------------------------------------------------------

def fr_analiza(p):
    # Fourier partial sums of the square wave sign(sin x); Gibbs overshoot.
    x0, x1 = -2 * math.pi, 2 * math.pi
    X = lambda x: 40 + (x - x0) / (x1 - x0) * 560
    Y = lambda y: 220 - y * 120
    out = []
    # grid (lapis)
    for k in range(-4, 5):
        xx = X(k * math.pi / 2)
        out.append(f'<path d="M{F(xx)} 50 V390" stroke="{p["barwa1"]}" stroke-width="{1 if k % 2 == 0 else .5}" opacity=".7"/>')
    for yy in (-1, 0, 1):
        out.append(f'<path d="M40 {F(Y(yy))} H600" stroke="{p["barwa1"]}" stroke-width="{1 if yy == 0 else .6}" opacity=".7"/>')
    g = 2 / math.pi * 1.851937052  # (2/pi) Si(pi) = 1.178979744
    out.append(f'<path d="M40 {F(Y(g))} H600" stroke="{p["akcent"]}" stroke-width=".6" stroke-dasharray="2 4" opacity=".8"/>')
    out.append(text(598, Y(g) - 7, "1,179", 11, p["akcent"], "end", MONO))
    # square wave (limit)
    sq = []
    for k in range(-2, 2):
        a, b = k * math.pi, (k + 1) * math.pi
        v = 1 if k % 2 == 0 else -1
        sq += [(X(a), Y(v)), (X(b), Y(v))]
    out.append(f'<path d="{poly(sq)}" fill="none" stroke="{p["barwa2"]}" stroke-width="1.4" stroke-dasharray="6 5"/>')
    Ns = [1, 3, 5, 9, 15, 41]
    xs = np.linspace(x0, x1, 900)
    for i, N in enumerate(Ns):
        ks = np.arange(1, N + 1, 2)
        ys = 4 / math.pi * (np.sin(np.outer(xs, ks)) / ks).sum(axis=1)
        op = .25 + .75 * i / (len(Ns) - 1)
        col = p["tusz"] if N == Ns[-1] else p["akcent"]
        cls = ' class="fr-key"' if N == Ns[-1] else ''
        out.append(f'<path{cls} d="{poly([(X(a), Y(b)) for a, b in zip(xs, ys)])}" fill="none" stroke="{col}" '
                   f'stroke-width="{1.6 if N == Ns[-1] else 1}" opacity="{op:.2f}"/>')
    labels = ["N=1", "3", "5", "9", "15", "41"]
    for i, l in enumerate(labels):
        out.append(text(48 + i * 34, 410, l, 10, p["akcent"] if i < 5 else p["tusz"], family=MONO))
    return "".join(out)


def fr_algebra(p):
    # Fano plane PG(2,2): points = nonzero vectors of F2^3.
    cx, cy, R = 320, 236, 175
    V = {"100": (cx, cy - R), "010": (cx - R * math.sqrt(3) / 2, cy + R / 2), "001": (cx + R * math.sqrt(3) / 2, cy + R / 2)}
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    V["110"] = mid(V["100"], V["010"]); V["101"] = mid(V["100"], V["001"]); V["011"] = mid(V["010"], V["001"])
    V["111"] = (cx, cy)
    def add(a, b): return "".join(str(int(x) ^ int(y)) for x, y in zip(a, b))
    lines = []
    pts = list(V)
    for i in range(7):
        for j in range(i + 1, 7):
            L = frozenset([pts[i], pts[j], add(pts[i], pts[j])])
            if L not in lines: lines.append(L)
    assert len(lines) == 7
    cols = [p["barwa1b"], p["barwa2"], p["akcent"], p["barwa4"], p["tusz"], p["barwa1b"], p["akcent"]]
    out = []
    # faint triangular lattice (the plane's 'paper')
    for k in range(-14, 15):
        for ang in (0, 60, 120):
            out.append(f'<path d="M{F(cx-400)} {F(cy+k*30)} H{F(cx+400)}" transform="rotate({ang} {cx} {cy})" stroke="{p["barwa1"]}" stroke-width=".5" opacity=".35"/>')
    out.append(f'<g class="fr-rot" style="transform-origin:{cx}px {cy}px">')
    for n, L in enumerate(lines):
        a, b, c = sorted(L)
        if L == frozenset(["110", "101", "011"]):
            r = R / 2
            out.append(f'<circle cx="{cx}" cy="{cy}" r="{F(r)}" fill="none" stroke="{cols[n]}" stroke-width="2" opacity=".9"/>')
            continue
        P = [V[a], V[b], V[c]]
        # endpoints = the two farthest apart
        best = max(((P[i], P[j]) for i in range(3) for j in range(i + 1, 3)), key=lambda t: math.dist(*t))
        out.append(f'<path d="M{F(best[0][0])} {F(best[0][1])} L{F(best[1][0])} {F(best[1][1])}" stroke="{cols[n]}" stroke-width="2" opacity=".9"/>')
    for k, (x, y) in V.items():
        out.append(f'<circle cx="{F(x)}" cy="{F(y)}" r="9" fill="{p["tlo"]}" stroke="{p["tusz"]}" stroke-width="1.5"/>')
    out.append('</g>')
    for k, (x, y) in V.items():
        dx = (x - cx); dy = (y - cy); d = math.hypot(dx, dy) or 1
        ox, oy = (dx / d * 30, dy / d * 30) if k != "111" else (0, 34)
        if k == "111": ox, oy = 0, -20
        out.append(text(x + ox, y + oy + 4, k, 12, p["akcent2"], "middle", MONO))
    return "".join(out)


def fr_informatyka(p):
    out = []
    red = p.get("akcent_ilustracji", p["barwa1"])
    ink = p["tusz"]
    S = SERIF
    def bar(x1, x2, y, rule, sup=""):
        out.append(f'<path d="M{x1} {y} H{x2}" stroke="{ink}" stroke-width="1.1"/>')
        out.append(text(x2 + 8, y + 4, rule, 13, p["akcent"], family=MONO))
        if sup: out.append(text(x2 + 8 + 9 * len(rule), y - 2, sup, 9, p["akcent"], family=MONO))
    def t(x, y, s, sz=19, anchor="middle"):
        out.append(text(x, y, s, sz, ink, anchor, SERIF, style='font-style="italic"', weight=500))
    # Natural deduction, contraposition
    t(330, 70, "[A → B]¹"); t(430, 70, "[A]²")
    bar(285, 470, 82, "→E")
    t(180, 108, "[¬B]³"); t(378, 108, "B")
    bar(150, 410, 120, "¬E")
    t(280, 146, "⊥")
    bar(230, 330, 158, "¬I", "2")
    t(280, 184, "¬A")
    bar(200, 360, 196, "→I", "3")
    t(280, 222, "¬B → ¬A")
    bar(150, 410, 234, "→I", "1")
    t(280, 260, "(A → B) → (¬B → ¬A)")
    # Lean 4 term, the same proof
    y0 = 318
    out.append(f'<rect x="60" y="{y0-24}" width="520" height="86" fill="none" stroke="{red}" stroke-width="1" opacity=".8"/>')
    out.append(text(76, y0, "example (A B : Prop) :", 14, ink, family=MONO))
    out.append(text(76, y0 + 22, "    (A → B) → (¬B → ¬A) :=", 14, ink, family=MONO))
    out.append(text(76, y0 + 44, "  fun h nb a => nb (h a)", 14, p["akcent"], family=MONO))
    out.append(text(568, y0 + 52, "⊢", 22, red, "end", MONO))
    return "".join(out)


def irwin_hall_pdf(x, n):
    s = 0.0
    for k in range(0, int(math.floor(x)) + 1):
        if k > n: break
        s += (-1) ** k * math.comb(n, k) * (x - k) ** (n - 1)
    return s / math.factorial(n - 1) if 0 <= x <= n else 0.0


def fr_prob(p):
    X = lambda z: 320 + z * 80
    Y = lambda f: 360 - f * 640
    out = []
    for z in range(-3, 4):
        out.append(f'<path d="M{X(z)} 60 V360" stroke="{p["barwa1"]}" stroke-width=".7" opacity=".8"/>')
        out.append(text(X(z), 380, ("−" if z < 0 else "") + str(abs(z)), 11, p["tusz"], "middle", MONO))
    out.append(f'<path d="M60 360 H580" stroke="{p["akcent"]}" stroke-width="1"/>')
    ns = [1, 2, 3, 4, 6, 12]
    zs = np.linspace(-3.4, 3.4, 600)
    for i, n in enumerate(ns):
        m, s = n / 2, math.sqrt(n / 12)
        pts = []
        for z in zs:
            x = m + z * s
            f = s * irwin_hall_pdf(x, n) if n > 1 else (s if 0 <= x <= 1 else 0)
            pts.append((X(z), Y(f)))
        op = .3 + .7 * i / (len(ns) - 1)
        out.append(f'<path d="{poly(pts)}" fill="none" stroke="{p["barwa2"] if n < 12 else p["tusz"]}" stroke-width="{1.1 if n < 12 else 1.8}" opacity="{op:.2f}"/>')
    phi = [(X(z), Y(math.exp(-z * z / 2) / math.sqrt(2 * math.pi))) for z in zs]
    out.append(f'<path class="fr-key" d="{poly(phi)}" fill="none" stroke="{p["barwa4"]}" stroke-width="1.4" stroke-dasharray="5 4"/>')
    for i, n in enumerate(ns):
        out.append(text(70 + i * 44, 52, f"n={n}" if i == 0 else str(n), 11, p["tusz"], family=MONO))
    out.append(text(400, 52, "φ(z)", 12, p["barwa4"], family=MONO))
    return "".join(out)


def lorenz(n=11000, dt=0.006):
    s, r, b = 10.0, 28.0, 8 / 3
    def f(v):
        x, y, z = v
        return np.array([s * (y - x), x * (r - z) - y, x * y - b * z])
    v = np.array([1.0, 1.0, 1.0])
    for _ in range(2000):
        k1 = f(v); k2 = f(v + dt / 2 * k1); k3 = f(v + dt / 2 * k2); k4 = f(v + dt * k3)
        v = v + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    P = []
    for _ in range(n):
        k1 = f(v); k2 = f(v + dt / 2 * k1); k3 = f(v + dt / 2 * k2); k4 = f(v + dt * k3)
        v = v + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        P.append(v.copy())
    return np.array(P)


def fr_dyn(p):
    P = lorenz()
    X = lambda x: 320 + x * 12.5
    Y = lambda z: 410 - z * 7.2
    out = []
    # streamline backdrop: faint level grid
    for zz in range(0, 51, 10):
        out.append(f'<path d="M60 {F(Y(zz))} H580" stroke="{p["barwa1"]}" stroke-width=".5" opacity=".5"/>')
    seg = 2800
    for i in range(0, len(P), seg):
        Q = P[i:i + seg + 1:3]
        op = .35 + .55 * (i / len(P))
        out.append(f'<path d="{poly([(X(a), Y(c)) for a, _, c in Q])}" fill="none" stroke="{p["barwa2"]}" stroke-width=".7" opacity="{op:.2f}"/>')
    Q = P[-1400::2]
    out.append(f'<path class="fr-key" d="{poly([(X(a), Y(c)) for a, _, c in Q])}" fill="none" stroke="{p["tusz"]}" stroke-width="1.2" opacity=".95"/>')
    c = math.sqrt(8 / 3 * 27)
    for sx in (-1, 1):
        out.append(f'<circle cx="{F(X(sx*c))}" cy="{F(Y(27))}" r="4" fill="{p["barwa4"]}"/>')
    out.append(text(X(c) + 10, Y(27) - 8, "C₊", 12, p["barwa4"], family=MONO))
    out.append(text(X(-c) - 10, Y(27) - 8, "C₋", 12, p["barwa4"], "end", MONO))
    return "".join(out)


def gm(p_):
    A, B, c = 0.0002, 3e-5, 1.105
    x = np.linspace(0, 110, 1101)
    mu = A + B * c ** x
    S = np.exp(-A * x - B / math.log(c) * (c ** x - 1))
    return x, mu, S


def fr_fin(p):
    x, mu, S = gm(p)
    d = mu * S
    e0 = np.trapezoid(S, x) if hasattr(np, "trapezoid") else np.trapz(S, x)
    xm = x[np.argmax(d)]
    X = lambda a: 60 + a / 110 * 520
    Y = lambda s: 380 - s * 300
    out = []
    for a in range(0, 111, 10):
        out.append(f'<path d="M{F(X(a))} 80 V380" stroke="{p["barwa2"]}" stroke-width=".6" opacity=".5"/>')
        if a % 20 == 0: out.append(text(X(a), 398, str(a), 11, p["tusz"], "middle", MONO))
    for s in (0, .25, .5, .75, 1):
        out.append(f'<path d="M60 {F(Y(s))} H580" stroke="{p["barwa2"]}" stroke-width=".6" opacity=".5"/>')
    # deaths density d(x) scaled
    sc = .9 / d.max()
    area = [(X(60), Y(0))] + [(X(a), Y(v * sc)) for a, v in zip(x, d)] + [(X(110), Y(0))]
    out.append(f'<path d="{poly(area, True)}" fill="{p["barwa1"]}" opacity=".55"/>')
    out.append(f'<path d="{poly([(X(a), Y(v*sc)) for a, v in zip(x, d)])}" fill="none" stroke="{p["barwa1b"]}" stroke-width="1.2"/>')
    # survival l(x)
    out.append(f'<path class="fr-key" d="{poly([(X(a), Y(v)) for a, v in zip(x, S)])}" fill="none" stroke="{p["tusz"]}" stroke-width="2"/>')
    # log mu on right axis: log10 mu from -4 to 0
    lm = np.log10(mu)
    out.append(f'<path d="{poly([(X(a), Y((v+4)/4)) for a, v in zip(x, lm)])}" fill="none" stroke="{p["akcent"]}" stroke-width="1.2" stroke-dasharray="5 4"/>')
    out.append(f'<path d="M{F(X(e0))} 70 V380" stroke="{p["akcent"]}" stroke-width="1"/>')
    out.append(text(X(e0) - 6, 66, f"e₀ = {e0:.1f}".replace('.', ','), 12, p["akcent"], "end", MONO))
    out.append(text(X(20), Y(S[200]) - 10, "l(x)", 13, p["tusz"], family=MONO))
    out.append(text(X(xm) + 14, Y(.62), "d(x)", 13, p["barwa1b"], family=MONO))
    out.append(text(X(34), Y((math.log10(mu[340]) + 4) / 4) - 10, "log₁₀ μ(x)", 12, p["akcent"], "middle", MONO))
    out.append(text(60, 66, "wiek x →", 11, p["tusz"], family=MONO))
    return "".join(out), e0, xm


def fr_econ(p):
    a, b, c, d = 10, 1.0, 1.0, 0.8
    pstar = (a - c) / (b + d); qstar = a - b * pstar
    X = lambda q: 70 + q / 10 * 480
    Y = lambda pr: 390 - pr / 10 * 330
    out = []
    for k in range(0, 11):
        out.append(f'<path d="M{F(X(k))} 60 V390" stroke="{p["barwa2"]}" stroke-width=".5" opacity=".35"/>')
        out.append(f'<path d="M70 {F(Y(k))} H550" stroke="{p["barwa2"]}" stroke-width=".5" opacity=".35"/>')
    out.append(f'<path d="M70 60 V390 H560" fill="none" stroke="{p["tusz"]}" stroke-width="1"/>')
    # demand q = a - b p  -> p = (a-q)/b ; supply q = c + d p -> p = (q-c)/d
    dem = [(X(q), Y((a - q) / b)) for q in np.linspace(0.2, 10, 50) if 0 <= (a - q) / b <= 10]
    sup = [(X(q), Y((q - c) / d)) for q in np.linspace(c, 9, 50) if 0 <= (q - c) / d <= 10]
    out.append(f'<path d="{poly(dem)}" fill="none" stroke="{p["barwa2"]}" stroke-width="1.8"/>')
    out.append(f'<path d="{poly(sup)}" fill="none" stroke="{p["akcent"]}" stroke-width="1.8"/>')
    pr = 1.6
    pts = []
    for t in range(16):
        q = c + d * pr                     # supply decided on last price
        pts.append((X(q), Y(pr)))
        pn = (a - q) / b                   # market clears on demand
        pts.append((X(q), Y(pn)))
        pr = pn
    out.append(f'<path class="fr-key" d="{poly(pts)}" fill="none" stroke="{p["tusz"]}" stroke-width="1.1"/>')
    out.append(f'<circle cx="{F(X(qstar))}" cy="{F(Y(pstar))}" r="5" fill="{p["barwa4"]}"/>')
    out.append(text(X(qstar) + 10, Y(pstar) - 8, "E*", 13, p["barwa4"], family=MONO))
    out.append(text(X(1.0), Y((a-1.0)/b) - 8, "D", 14, p["barwa2"], family=MONO))
    out.append(text(X(8.9), Y((8.9-c)/d) - 8, "S", 14, p["akcent"], family=MONO))
    out.append(text(560, 408, "q", 13, p["tusz"], "end", MONO))
    out.append(text(58, 70, "p", 13, p["tusz"], "end", MONO))
    return "".join(out)


def fr_ml(p):
    k = 10.0
    X = lambda x: 320 + x * 62
    Y = lambda y: 220 - y * 62
    out = []
    for lvl in [0.5, 2, 4.5, 8, 12.5, 18]:
        a = math.sqrt(lvl); bb = math.sqrt(lvl / k)
        out.append(f'<ellipse cx="320" cy="220" rx="{F(a*62)}" ry="{F(bb*62)}" fill="none" stroke="{p["barwa1"]}" stroke-width=".8" opacity=".45"/>')
    # plain GD, eta = .18 (stable: eta < 2/k = .2)
    v = np.array([-4.6, 1.4]); P = [v.copy()]
    for _ in range(40):
        g = np.array([v[0], k * v[1]]); v = v - .18 * g; P.append(v.copy())
    out.append(f'<path d="{poly([(X(a), Y(b)) for a, b in P])}" fill="none" stroke="{p["akcent"]}" stroke-width="1.3"/>')
    for a, b in P[:14]:
        out.append(f'<circle cx="{F(X(a))}" cy="{F(Y(b))}" r="2.2" fill="{p["akcent"]}"/>')
    # heavy ball
    v = np.array([-4.6, -1.4]); m = np.zeros(2); Q = [v.copy()]
    for _ in range(80):
        g = np.array([v[0], k * v[1]]); m = .8 * m - .05 * g; v = v + m; Q.append(v.copy())
    out.append(f'<path class="fr-key" d="{poly([(X(a), Y(b)) for a, b in Q])}" fill="none" stroke="{p["barwa2"]}" stroke-width="1.3"/>')
    out.append(f'<circle cx="320" cy="220" r="4" fill="{p["tusz"]}"/>')
    out.append(text(X(-4.6) - 6, Y(1.4) - 10, "GD", 12, p["akcent"], family=MONO))
    out.append(text(X(-4.6) - 6, Y(-1.4) + 22, "momentum", 12, p["barwa2"], family=MONO))
    out.append(text(330, 212, "θ*", 12, p["tusz"], family=MONO))
    return "".join(out)


def fr_filozofia(p):
    out = []
    L, R, T, B = 110, 530, 90, 350
    ink, gold, wine = p["tusz"], p["akcent"], p["barwa1b"]
    def ln(x1, y1, x2, y2, col, dash=""):
        out.append(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{col}" stroke-width="1.4" {"stroke-dasharray=%s" % chr(34)+dash+chr(34) if dash else ""}/>')
    ln(L, T, R, T, gold); ln(L, B, R, B, gold, "4 4")
    ln(L, T, R, B, wine); ln(R, T, L, B, wine)
    ln(L, T, L, B, ink, "1 4"); ln(R, T, R, B, ink, "1 4")
    for x, y, letter, prop in [(L, T, "A", "Omnis S est P"), (R, T, "E", "Nullus S est P"),
                               (L, B, "I", "Quidam S est P"), (R, B, "O", "Quidam S non est P")]:
        out.append(f'<circle cx="{x}" cy="{y}" r="22" fill="{p["tlo"]}" stroke="{gold}" stroke-width="1.4"/>')
        out.append(text(x, y + 8, letter, 24, gold, "middle", CINZEL, weight=600))
        dy = -34 if y == T else 46
        out.append(text(x, y + dy, prop, 16, ink, "middle", SERIF, style='font-style="italic"'))
    I = "font-style=\"italic\""
    out.append(text(320, T - 10, "contrariae", 15, gold, "middle", SERIF, style=I))
    out.append(text(320, B + 24, "subcontrariae", 15, gold, "middle", SERIF, style=I))
    out.append(text(320, 214, "contradictoriae", 15, wine, "middle", SERIF, style=I))
    out.append(f'<g transform="rotate(-90 {L-16} 220)">' + text(L - 16, 220, "subalternae", 15, ink, "middle", SERIF, style=I) + '</g>')
    out.append(f'<g transform="rotate(90 {R+22} 220)">' + text(R + 22, 220, "subalternae", 15, ink, "middle", SERIF, style=I) + '</g>')
    return "".join(out)


def kepler(e, M):
    E = M if e < .8 else math.pi
    for _ in range(50): E = E - (E - e * math.sin(E) - M) / (1 - e * math.cos(E))
    return E


def fr_fizyka(p):
    a, e = 230, .6
    b = a * math.sqrt(1 - e * e)
    cx, cy = 330, 220          # ellipse centre
    fx, fy = cx - a * e, cy    # occupied focus
    pos = lambda E: (cx + a * math.cos(E), cy + b * math.sin(E))
    out = []
    n = 12
    for k in range(n):
        E1 = kepler(e, 2 * math.pi * k / n); E2 = kepler(e, 2 * math.pi * (k + 1) / n)
        arc = [pos(E1 + (E2 - E1) * t) for t in np.linspace(0, 1, 30)]
        col = p["barwa1b"] if k % 2 == 0 else p["barwa1"]
        out.append(f'<path d="{poly([(fx, fy)] + arc, True)}" fill="{col}" opacity="{.55 if k%2==0 else .3}" stroke="{p["akcent"]}" stroke-width=".5"/>')
    E = np.linspace(0, 2 * math.pi, 300)
    out.append(f'<path class="fr-key" d="{poly([pos(t) for t in E], True)}" fill="none" stroke="{p["akcent2"]}" stroke-width="1.5"/>')
    for k in range(n):
        x, y = pos(kepler(e, 2 * math.pi * k / n))
        out.append(f'<circle cx="{F(x)}" cy="{F(y)}" r="3.2" fill="{p["tusz"]}"/>')
    out.append(f'<circle cx="{F(fx)}" cy="{F(fy)}" r="9" fill="{p["barwa2"]}"/>')
    out.append(f'<circle cx="{F(cx + a*e)}" cy="{cy}" r="2.5" fill="none" stroke="{p["tusz"]}" stroke-width="1"/>')
    return "".join(out)


def fr_lingwistyka(p):
    ink, gold, vio = p["tusz"], p["akcent"], p["barwa3"]
    words = [("Ojciec", 90), ("czytał", 245), ("stare", 395), ("księgi", 535)]
    yW = 370
    nodes = {
        "S": (300, 70), "NP1": (150, 150), "VP": (390, 150), "N1": (90, 250),
        "V": (245, 250), "NP2": (470, 230), "AP": (395, 300), "N2": (535, 300)}
    lab = {"S": "S", "NP1": "NP", "VP": "VP", "N1": "N", "V": "V", "NP2": "NP", "AP": "A", "N2": "N"}
    edges = [("S", "NP1"), ("S", "VP"), ("NP1", "N1"), ("VP", "V"), ("VP", "NP2"), ("NP2", "AP"), ("NP2", "N2")]
    out = []
    for i in range(6):
        out.append(f'<path d="M40 {yW + 12 - i*58} H600" stroke="{p["barwa1"]}" stroke-width=".6" opacity=".5"/>')
    for a, b in edges:
        (x1, y1), (x2, y2) = nodes[a], nodes[b]
        out.append(f'<path class="fr-key-e" d="M{x1} {y1+12} L{x2} {y2-16}" stroke="{gold}" stroke-width="1.3"/>')
    leaf = {"N1": 0, "V": 1, "AP": 2, "N2": 3}
    for k, i in leaf.items():
        x, y = nodes[k]; wx = words[i][1]
        out.append(f'<path d="M{x} {y+12} L{wx} {yW-26}" stroke="{vio}" stroke-width="1" stroke-dasharray="2 3"/>')
    for k, (x, y) in nodes.items():
        out.append(text(x, y + 6, lab[k], 19, gold if k in ("S",) else ink, "middle", CINZEL, weight=600))
    for w, x in words:
        out.append(text(x, yW, w, 26, ink, "middle", FELL, style='font-style="italic"'))
    out.append(text(320, 420, "[S [NP Ojciec] [VP [V czytał] [NP [A stare] [N księgi]]]]", 12, vio, "middle", MONO))
    return "".join(out)


def fr_czlowiek(p):
    X = lambda t: 60 + t / 60 * 520
    Y = lambda r: 370 - r * 290
    out = []
    for t in range(0, 61, 10):
        out.append(f'<path d="M{F(X(t))} 80 V370" stroke="{p["barwa1"]}" stroke-width=".6" opacity=".6"/>')
        out.append(text(X(t), 390, str(t), 11, p["tusz"], "middle", MONO))
    for r in (0, .25, .5, .75, 1):
        out.append(f'<path d="M60 {F(Y(r))} H580" stroke="{p["barwa1"]}" stroke-width=".6" opacity=".6"/>')
    th = .6
    out.append(f'<path d="M60 {F(Y(th))} H580" stroke="{p["barwa4"]}" stroke-width=".8" stroke-dasharray="3 4"/>')
    out.append(text(584, Y(th) + 4, "0,6", 11, p["barwa4"], family=MONO))
    # no review
    S0 = 1.6
    ts = np.linspace(0, 60, 400)
    out.append(f'<path d="{poly([(X(t), Y(math.exp(-t/S0))) for t in ts])}" fill="none" stroke="{p["barwa3"]}" stroke-width="1.2" stroke-dasharray="5 4" opacity=".8"/>')
    # spaced repetition
    t0, S, pts, reviews = 0.0, S0, [], []
    while t0 < 60:
        t1 = min(60, t0 + S * math.log(1 / th))
        for t in np.linspace(t0, t1, 60): pts.append((X(t), Y(math.exp(-(t - t0) / S))))
        if t1 < 60: reviews.append(t1)
        t0, S = t1, S * 2.5
    out.append(f'<path class="fr-key" d="{poly(pts)}" fill="none" stroke="{p["akcent"]}" stroke-width="1.8"/>')
    for t in reviews:
        out.append(f'<circle cx="{F(X(t))}" cy="{F(Y(1))}" r="3.4" fill="{p["barwa2"]}"/>')
    out.append(text(60, 66, "R(t)", 12, p["tusz"], family=MONO))
    out.append(text(580, 410, "dni", 11, p["tusz"], "end", MONO))
    return "".join(out), reviews


def bm(n, T, seed):
    """Ruch Browna na [0, T] w n krokach."""
    r = np.random.default_rng(seed); return np.concatenate([[0], np.cumsum(r.normal(0, math.sqrt(T / n), n))])


def fr_stoch(p):
    """Zasada odbicia: ścieżka B, moment τ pierwszego dojścia do a, po τ także odbicie 2a − B."""
    n, a = 620, .92
    for seed in range(5000):                     # dojście mniej więcej w 40% czasu, potem wyraźne rozejście
        w = bm(n, 1.0, seed); hit = np.argmax(w >= a) if (w >= a).any() else 0
        if .36 * n < hit < .46 * n and w[-1] < a - 1.0 and w.min() > -.75 and (w[hit + 40:] < a).all(): break
    X = lambda t: 70 + 500 * t; Y = lambda v: 292 - v * 96
    t = np.linspace(0, 1, n + 1); out = []
    for k in range(6): out.append(f'<path d="M{F(X(k/5))} 48 V392" stroke="{p["barwa1"]}" stroke-width=".6" opacity=".4"/>')
    # obwiednia ±√t i ±2√t: tak szybko rozchodzi się niepewność
    tt = np.linspace(0, 1, 90)
    for c, o in ((1, .75), (2, .45)):
        for sg in (1, -1):
            pts = [(X(u), Y(sg * c * math.sqrt(u))) for u in tt]
            out.append(f'<path d="{poly([q for q in pts if 44 <= q[1] <= 396])}" fill="none" stroke="{p["barwa1b"]}" stroke-width=".9" opacity="{o}" stroke-dasharray="2 4"/>')
    out.append(f'<path d="M70 {F(Y(0))} H580" stroke="{p["tusz"]}" stroke-width=".9" opacity=".6"/>')
    out.append(f'<path d="M70 {F(Y(a))} H580" stroke="{p["barwa3"]}" stroke-width="1.2"/>')
    refl = 2 * a - w[hit:]
    lo = [(X(u), Y(v)) for u, v in zip(t[hit:], w[hit:])]; hi = [(X(u), Y(v)) for u, v in zip(t[hit:], refl)]
    out.append(f'<path d="{poly(hi + lo[::-1], True)}" fill="{p["barwa1"]}" opacity=".16"/>')
    out.append(f'<path d="{poly(hi)}" fill="none" stroke="{p["barwa2"]}" stroke-width="1.3" stroke-dasharray="4 2.6" opacity=".95"/>')
    out.append(f'<path class="fr-key" d="{poly([(X(u), Y(v)) for u, v in zip(t, w)])}" fill="none" stroke="{p["tusz"]}" stroke-width="1.5" stroke-linejoin="round"/>')
    out.append(f'<path d="M{F(X(t[hit]))} {F(Y(a))} V{F(Y(0))}" stroke="{p["barwa3"]}" stroke-width="1" stroke-dasharray="3 4"/>')
    out.append(f'<circle cx="{F(X(t[hit]))}" cy="{F(Y(a))}" r="5" fill="{p["barwa3"]}"/>')
    out.append(text(58, Y(a) + 4, "a", 14, p["barwa3"], "end", MONO)); out.append(text(58, Y(0) + 4, "0", 13, p["tusz"], "end", MONO))
    out.append(text(X(t[hit]), Y(0) + 20, "τ", 15, p["barwa3"], "middle", MONO)); out.append(text(588, Y(0) + 20, "t", 13, p["tusz"], "end", MONO))
    out.append(text(578, Y(refl[-1]) + 4, "2a − B", 11, p["barwa2"], "start", MONO)); out.append(text(X(.8), Y(w[round(.8 * n)]) + 26, "B", 13, p["tusz"], "middle", MONO))
    return "".join(out)


FRONT = {}

def frontispiece(i, p):
    f = {"analiza": fr_analiza, "algebra": fr_algebra, "informatyka": fr_informatyka, "prob": fr_prob,
         "dyn": fr_dyn, "stoch": fr_stoch, "fin": fr_fin, "econ": fr_econ, "ml": fr_ml, "filozofia": fr_filozofia,
         "fizyka": fr_fizyka, "lingwistyka": fr_lingwistyka, "czlowiek": fr_czlowiek}[i]
    r = f(p)
    return r[0] if isinstance(r, tuple) else r

# ---------------------------------------------------------------------------
# SIGILS (100 x 100). Each discipline: a family of genuine small objects.
# ---------------------------------------------------------------------------

def fit(lines, pad=8):
    xs = [x for L in lines for x, _ in L]; ys = [y for L in lines for _, y in L]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    s = (100 - 2 * pad) / max(x1 - x0, y1 - y0, 1e-9)
    ox = pad + ((100 - 2 * pad) - (x1 - x0) * s) / 2; oy = pad + ((100 - 2 * pad) - (y1 - y0) * s) / 2
    return [[(ox + (x - x0) * s, oy + (y1 - y) * s) for x, y in L] for L in lines]


def paths(lines, col, w=1.1, op=1, cls="", close=False):
    return "".join(f'<path class="{cls}" d="{poly(L, close)}" fill="none" stroke="{col}" stroke-width="{w}" opacity="{op}"/>' for L in lines)


def sg_analiza(k, p):
    maps = [lambda z: z ** 2, lambda z: np.exp(z), lambda z: z + 1 / z, lambda z: np.sin(z),
            lambda z: (z - .5) / (1 - .5 * z), lambda z: z ** 3]
    names = ["z²", "eᶻ", "z+1/z", "sin z", "Möbius", "z³"]
    f = maps[k]
    lines = []
    if k in (2, 4):  # polar grid in annulus / disc
        r0 = 1.15 if k == 2 else 0.0
        for r in np.linspace(r0 or .2, (r0 or 0) + .9 if k == 2 else .95, 5):
            t = np.linspace(0, 2 * np.pi, 120); lines.append(f(r * np.exp(1j * t)))
        for a in np.linspace(0, 2 * np.pi, 12, endpoint=False):
            r = np.linspace(r0 or .0001, (r0 or 0) + .9 if k == 2 else .95, 40); lines.append(f(r * np.exp(1j * a)))
    else:
        if k == 1: xr, yr = (-1, 1), (-np.pi / 1.2, np.pi / 1.2)
        elif k == 3: xr, yr = (-np.pi / 2, np.pi / 2), (-.9, .9)
        else: xr, yr = (-1, 1), (-1, 1) if k == 5 else (0.05, 1)
        if k == 0: xr, yr = (0.05, 1.1), (-1.1, 1.1)
        for x in np.linspace(*xr, 7): lines.append(f(x + 1j * np.linspace(*yr, 60)))
        for y in np.linspace(*yr, 7): lines.append(f(np.linspace(*xr, 60) + 1j * y))
    L = [[(float(c.real), float(c.imag)) for c in arr] for arr in lines]
    L = fit(L)
    return paths(L, p["barwa2"], .9, .9, "sg-draw")


def sg_algebra(k, p):
    # star polygons {n/m}: dihedral D_n ; k==5: chiral pinwheel C_6
    specs = [(5, 2), (7, 3), (8, 3), (9, 4), (6, 1), None]
    out = []
    if specs[k] is None:
        n = 6
        for j in range(n):
            a = 2 * math.pi * j / n
            arm = [(50 + 40 * (t) * math.cos(a + 1.2 * t), 50 + 40 * (t) * math.sin(a + 1.2 * t)) for t in np.linspace(0, 1, 30)]
            out.append(paths([arm], p["barwa2"], 1.2))
        out.append(f'<circle cx="50" cy="50" r="6" fill="none" stroke="{p["akcent"]}"/>')
        sym = 6
    else:
        n, m = specs[k]
        pts = [(50 + 42 * math.sin(2 * math.pi * j * m / n), 50 - 42 * math.cos(2 * math.pi * j * m / n)) for j in range(n)]
        if math.gcd(n, m) == 1:
            out.append(paths([pts + [pts[0]]], p["barwa2"], 1.2))
        out.append(f'<circle cx="50" cy="50" r="42" fill="none" stroke="{p["akcent"]}" stroke-width=".6"/>')
        if (n, m) == (6, 1):  # hexagon + inner hexagram {6/2} = two triangles
            hexs = [(50 + 42 * math.sin(2 * math.pi * j / 6), 50 - 42 * math.cos(2 * math.pi * j / 6)) for j in range(6)]
            out.append(paths([[hexs[0], hexs[2], hexs[4], hexs[0]], [hexs[1], hexs[3], hexs[5], hexs[1]]], p["barwa2"], 1.2))
            out.append(paths([hexs + [hexs[0]]], p["akcent"], .8))
        sym = n
    return f'<g class="sg-rot" style="--rot:{360/sym:.4f}deg">' + "".join(out) + '</g>'


def ca(rule, rows=30, w=31):
    row = [0] * w; row[w // 2] = 1; R = [row]
    for _ in range(rows - 1):
        row = [(rule >> (row[(i - 1) % w] * 4 + row[i] * 2 + row[(i + 1) % w])) & 1 for i in range(w)]
        R.append(row)
    return R


def sg_informatyka(k, p):
    rule = [30, 90, 110, 150, 54, 126][k]
    R = ca(rule)
    s = 100 / 31
    d = "".join(f"M{F(i*s+.3)} {F(j*s+1.5)}h{F(s-.6)}v{F(s-.6)}h-{F(s-.6)}Z" for j, row in enumerate(R) for i, c in enumerate(row) if c)
    return (f'<g class="sg-ca"><path d="{d}" fill="{p.get("akcent_ilustracji", p["akcent"])}" opacity=".9"/></g>'
            + text(98, 98, str(rule), 9, p["tusz"], "end", MONO))


def sg_prob(k, p):
    xs = np.linspace(0, 1, 200)
    def curve(fun, a, b):
        x = np.linspace(a, b, 200); y = np.array([fun(t) for t in x]); y = y / y.max()
        return [(10 + (t - a) / (b - a) * 80, 85 - v * 65) for t, v in zip(x, y)]
    base = f'<path d="M8 86 H92" stroke="{p["tusz"]}" stroke-width=".8" opacity=".7"/>'
    if k == 4:  # Poisson(3) pmf
        lam = 3; pm = [math.exp(-lam) * lam ** j / math.factorial(j) for j in range(10)]; m = max(pm)
        bars = "".join(f'<path d="M{F(14+j*8.2)} 85 V{F(85-pm[j]/m*65)}" stroke="{p["barwa4"]}" stroke-width="3.4"/>' for j in range(10))
        return base + f'<g class="sg-draw-g">{bars}</g>'
    funs = [(lambda t: math.exp(-t * t / 2), -3.2, 3.2), (lambda t: math.exp(-t), 0, 5),
            (lambda t: t * (1 - t) ** 4, 0, 1), (lambda t: t * t * math.exp(-t), 0, 10),
            None, (lambda t: math.exp(-abs(t)), -4, 4)]
    fun, a, b = funs[k]
    pts = curve(fun, a, b)
    fill = f'<path d="{poly([(10,85)] + pts + [(90,85)], True)}" fill="{p["barwa1"]}" opacity=".55"/>'
    return base + fill + paths([pts], p["barwa2"], 1.4, 1, "sg-draw")


def sg_dyn(k, p):
    mats = [np.array([[-1, 0], [0, -3]]), np.array([[1, 0], [0, -1]]), np.array([[-.25, 1], [-1, -.25]]),
            np.array([[0, 1], [-1, 0]]), np.array([[.2, 1], [-1, .2]]), np.array([[-1, 1], [0, -1]])]
    A = mats[k]
    lines = []
    starts = [(math.cos(a) * .95, math.sin(a) * .95) for a in np.linspace(0, 2 * math.pi, 10, endpoint=False)]
    if k == 1: starts = [(x, s * .95) for x in (-.9, -.5, -.15, .15, .5, .9) for s in (-1, 1)]
    if k == 3: starts = [(r, 0) for r in (.2, .4, .6, .8, .95)]
    if k == 4: starts = [(.05, 0), (-.05, 0)]
    for x0 in starts:
        v = np.array(x0, float); P = [v.copy()]
        dt = .02 if k != 4 else .03
        for _ in range(600):
            v = v + dt * (A @ v); P.append(v.copy())
            if np.abs(v).max() > 1.05 or np.linalg.norm(v) < 1e-3: break
        if k == 3: P = [np.array([r * math.cos(t), -r * math.sin(t)]) for r in [x0[0]] for t in np.linspace(0, 2 * math.pi, 80)]
        lines.append([(50 + 42 * a, 50 - 42 * b) for a, b in P])
    return paths(lines, p["barwa2"], 1, .95, "sg-flow") + f'<circle cx="50" cy="50" r="2.6" fill="{p["barwa4"]}"/>'


def sg_stoch(k, p):
    """Sześć procesów, sześć charakterów: jeden szum, różne prawa."""
    n = 150; r = np.random.default_rng([4, 9, 21, 5, 12, 31][k]); z = r.normal(0, 1, n); t = np.linspace(0, 1, n + 1)
    w = np.concatenate([[0], np.cumsum(z) / math.sqrt(n)])
    ax = lambda y: f'<path d="M8 {F(y)} H92" stroke="{p["tusz"]}" stroke-width=".7" opacity=".55"/>'
    def draw(v, lines=()):
        lo, hi = min(v.min(), *(lines or [v.min()])), max(v.max(), *(lines or [v.max()])); s = 70 / max(hi - lo, 1e-9); Y = lambda u: 85 - (u - lo) * s
        return "".join(ax(Y(u)) for u in lines) + paths([[(10 + 80 * a, Y(b)) for a, b in zip(t, v)]], p["barwa1b"], 1.3, 1, "sg-draw")
    if k == 0: return draw(w, (0,))                                                     # ruch Browna
    if k == 1: return draw(w - t * w[-1], (0,)) + f'<circle cx="10" cy="{F(85 - (0 - (w - t * w[-1]).min()) * 70 / np.ptp(w - t * w[-1]))}" r="2.8" fill="{p["barwa3"]}"/><circle cx="90" cy="{F(85 - (0 - (w - t * w[-1]).min()) * 70 / np.ptp(w - t * w[-1]))}" r="2.8" fill="{p["barwa3"]}"/>'   # most
    if k == 2:                                                                          # Ornstein–Uhlenbeck: powrót do średniej
        v = [2.6]
        for q in z: v.append(v[-1] * (1 - 7 / n) + q * math.sqrt(7 / n) * .62)
        return draw(np.array(v), (0,))
    if k == 3: return draw(np.exp(1.1 * w + .9 * t), (0,))                              # geometryczny ruch Browna
    if k == 4:                                                                          # proces Poissona i jego kompensator λt
        T = np.cumsum(r.exponential(1 / 7, 30)); T = T[T < 1]; m = len(T); Y = lambda j: 84 - j * 68 / m
        pts = [(10, Y(0))]
        for j, u in enumerate(T): pts += [(10 + 80 * u, Y(j)), (10 + 80 * u, Y(j + 1))]
        return ax(84) + f'<path d="M10 84 L90 {F(Y(m))}" stroke="{p["barwa3"]}" stroke-width=".9" stroke-dasharray="3 3"/>' + paths([pts + [(90, Y(m))]], p["barwa2"], 1.6, 1, "sg-draw")
    v = np.concatenate([[0], np.cumsum(r.normal(0, 1, n))]); u = np.concatenate([[0], np.cumsum(r.normal(0, 1, n))])     # ruch Browna na płaszczyźnie
    L = fit([list(zip(u, v))], 12)
    return paths(L, p["barwa1b"], 1.1, 1, "sg-draw") + "".join(f'<circle cx="{F(x)}" cy="{F(y)}" r="3" fill="{c}"/>' for (x, y), c in ((L[0][0], p["barwa3"]), (L[0][-1], p["barwa2"])))


BRASS_L = "#d9c08e"


def sg_fin(k, p):
    """Instrumenty aktuariusza: każdy wariant to inny dział (wycena, pochodne, ryzyko, rezerwy, życie, stopy)."""
    a, ink = p["akcent"], p["tusz"]
    if k == 0:   # obligacja: cena (−) w 0, kupony c w 1…7, kupon + nominał w 8
        o = [f'<path d="M8 60 H92" stroke="{ink}" stroke-width="1" opacity=".7"/>']
        for t in range(1, 9):
            x = 8 + t * 10; h = 10 if t < 8 else 40
            o.append(f'<path class="sg-draw" d="M{x} 60 V{60 - h} M{x - 3} {63 - h} L{x} {60 - h} L{x + 3} {63 - h}" fill="none" stroke="{a}" stroke-width="1.4"/>')
        o.append(f'<path class="sg-draw" d="M8 60 V88 M5 85 L8 88 L11 85" fill="none" stroke="{BRASS_L}" stroke-width="1.4"/>')
        return "".join(o)
    if k == 1:   # drzewo dwumianowe Coxa–Rossa–Rubinsteina, 4 kroki (węzły się łączą)
        P = lambda i, j: (12 + i * 19, 50 + (2 * j - i) * 9)
        o = []
        for i in range(4):
            for j in range(i + 1):
                for jj in (j, j + 1):
                    (x1, y1), (x2, y2) = P(i, j), P(i + 1, jj)
                    o.append(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{p["barwa2"]}" stroke-width="1"/>')
        n = 0
        for i in range(5):
            for j in range(i + 1):
                x, y = P(i, j)
                o.append(f'<circle class="sg-node" style="animation-delay:{n * .08:.2f}s" cx="{x}" cy="{y}" r="2.6" fill="{a}"/>'); n += 1
        return "".join(o)
    if k == 2:   # Cramér–Lundberg: U(t) = u + c·t − S(t); Poisson λ = .8, szkody Exp(średnia 7), c = 6
        rnd = random.Random(21); t, u, c = 0.0, 22.0, 6.0; pts = [(0, u)]
        while True:
            dt = rnd.expovariate(.8)
            if t + dt >= 10: pts.append((10, u + c * (10 - t))); break
            t += dt; u += c * dt; pts.append((t, u)); u -= rnd.expovariate(1 / 7); pts.append((t, u))
        X = lambda t: 8 + t * 8.4; Y = lambda v: 80 - v * 1.0
        return (f'<path d="M8 {Y(0):.1f} H92" stroke="{BRASS_L}" stroke-width="1" stroke-dasharray="3 3"/>'
                f'<path d="M8 10 V88" stroke="{ink}" stroke-width=".7" opacity=".6"/>'
                f'<path class="sg-draw" d="{poly([(X(a_), Y(b_)) for a_, b_ in pts])}" fill="none" stroke="{a}" stroke-width="1.4"/>')
    if k == 3:   # trójkąt szkód (rok zdarzenia × rok rozwoju) i przekątna kalendarzowa
        o = [f'<g class="sg-ca">']
        for r in range(6):
            for c in range(6 - r):
                o.append(f'<rect x="{10 + c * 13.5:.1f}" y="{10 + r * 13.5:.1f}" width="12" height="12" fill="{p["barwa1b"]}" opacity="{.95 - .12 * c:.2f}"/>')
        o.append('</g>')
        o.append(f'<path d="M10 91 L91 10" stroke="{BRASS_L}" stroke-width="1" stroke-dasharray="2 3"/>')
        return "".join(o)
    if k == 4:   # l(x) i d(x) w prawie Gompertza–Makehama
        x = np.linspace(0, 110, 120); A, B, c = 2e-4, 3e-5, 1.105
        S = np.exp(-A * x - B / math.log(c) * (c ** x - 1)); d = (A + B * c ** x) * S; d = d / d.max()
        X = lambda v: 8 + v / 110 * 84; Y = lambda v: 88 - v * 76
        return (f'<path d="{poly([(X(8), Y(0))] + [(X(a_), Y(v * .8)) for a_, v in zip(x, d)] + [(X(110), Y(0))], True)}" fill="{p["barwa1"]}" opacity=".9"/>'
                f'<path class="sg-draw" d="{poly([(X(a_), Y(v)) for a_, v in zip(x, S)])}" fill="none" stroke="{a}" stroke-width="1.6"/>'
                f'<path d="M8 88 H92" stroke="{ink}" stroke-width=".7" opacity=".6"/>')
    # k == 5: krzywa dochodowości Nelsona–Siegla (β0 = 3,5%, β1 = −2,5%, β2 = 7%, τ = 1,5)
    b0, b1, b2, tau = .035, -.025, .07, 1.5
    f = lambda m: b0 + b1 * (1 - math.exp(-m / tau)) / (m / tau) + b2 * ((1 - math.exp(-m / tau)) / (m / tau) - math.exp(-m / tau))
    ms = np.linspace(.1, 30, 120); X = lambda m: 8 + m / 30 * 84; Y = lambda y: 88 - (y - .005) / .05 * 76
    o = [f'<path d="M8 88 H92 M8 88 V10" stroke="{ink}" stroke-width=".7" opacity=".6"/>',
         f'<path d="{poly([(X(m), Y(f(m))) for m in ms])}" fill="none" stroke="{a}" stroke-width="1.6"/>']
    for n, m in enumerate((.25, 1, 2, 3, 5, 7, 10, 20, 30)):
        o.append(f'<circle class="sg-node" style="animation-delay:{n * .12:.2f}s" cx="{X(m):.1f}" cy="{Y(f(m)):.1f}" r="2.2" fill="{BRASS_L}"/>')
    return "".join(o)


def br_game(A, B):
    """2x2 game, row payoffs A, column payoffs B. Row plays Top w.p. p, column Left w.p. q.
    Returns polylines of row BR p(q) and column BR q(p) in (q,p) unit square, and NE points."""
    # row: U(T)-U(B) = q*(A00-A10) + (1-q)*(A01-A11)
    a = A[0][0] - A[1][0]; b = A[0][1] - A[1][1]
    c = B[0][0] - B[0][1]; d = B[1][0] - B[1][1]   # col: U(L)-U(R) = p*c + (1-p)*d
    def step(diff0, diff1):  # diff as fn of x in [0,1] linear from diff0 (x=0) to diff1 (x=1)
        pts = []
        if diff0 == diff1:
            v = 1 if diff0 > 0 else 0; return [(0, v), (1, v)], None
        xs = -diff0 / (diff1 - diff0)
        lo = 1 if diff0 > 0 else 0; hi = 1 - lo
        if 0 < xs < 1: return [(0, lo), (xs, lo), (xs, hi), (1, hi)], xs
        v = 1 if (diff0 + diff1) > 0 else 0; return [(0, v), (1, v)], None
    rowL, qs = step(b, a)                    # p as fn of q
    colL, ps = step(d, c)                    # q as fn of p
    colL = [(y, x) for x, y in colL]
    NE = []
    for q in [0, 1] + ([qs] if qs is not None else []):
        for pp in [0, 1] + ([ps] if ps is not None else []):
            dr = q * a + (1 - q) * b; dc = pp * c + (1 - pp) * d
            okr = (pp == 1 and dr >= -1e-9) or (pp == 0 and dr <= 1e-9) or (abs(dr) < 1e-9)
            okc = (q == 1 and dc >= -1e-9) or (q == 0 and dc <= 1e-9) or (abs(dc) < 1e-9)
            if okr and okc: NE.append((q, pp))
    return rowL, colL, NE


GAMES = [  # (name, A, B)
    ("Dylemat więźnia", [[3, 0], [5, 1]], [[3, 5], [0, 1]]),
    ("Orzeł–reszka", [[1, -1], [-1, 1]], [[-1, 1], [1, -1]]),
    ("Polowanie na jelenia", [[4, 0], [3, 3]], [[4, 3], [0, 3]]),
    ("Gra w cykora", [[0, -1], [1, -10]], [[0, 1], [-1, -10]]),
    ("Walka płci", [[2, 0], [0, 1]], [[1, 0], [0, 2]]),
    ("Koordynacja", [[1, 0], [0, 1]], [[1, 0], [0, 1]]),
]


def sg_econ(k, p):
    _, A, B = GAMES[k]
    rowL, colL, NE = br_game(A, B)
    T = lambda pt: (14 + pt[0] * 72, 86 - pt[1] * 72)
    out = f'<rect x="14" y="14" width="72" height="72" fill="none" stroke="{p["tusz"]}" stroke-width=".7" opacity=".6"/>'
    out += paths([[T(q) for q in rowL]], p["akcent"], 1.6, 1, "sg-draw")
    out += paths([[T(q) for q in colL]], p["barwa2"], 1.6, 1, "sg-draw")
    for q in NE:
        x, y = T(q); out += f'<circle class="sg-ne" cx="{F(x)}" cy="{F(y)}" r="3.6" fill="{p["barwa4"]}"/>'
    return out


def sg_ml(k, p):
    from math import erf
    funs = [lambda x: 1 / (1 + math.exp(-x)), math.tanh, lambda x: max(0, x),
            lambda x: x * .5 * (1 + erf(x / math.sqrt(2))), lambda x: math.log1p(math.exp(x)),
            lambda x: x if x > 0 else .1 * x]
    xs = np.linspace(-3, 3, 120); ys = [funs[k](x) for x in xs]
    lo, hi = min(min(ys), -1), max(max(ys), 1)
    T = lambda x, y: (10 + (x + 3) / 6 * 80, 90 - (y - lo) / (hi - lo) * 80)
    ax = f'<path d="M{F(T(-3,0)[0])} {F(T(-3,0)[1])} H90 M50 10 V90" stroke="{p["tusz"]}" stroke-width=".6" opacity=".55"/>'
    return ax + paths([[T(x, y) for x, y in zip(xs, ys)]], p["akcent"], 1.8, 1, "sg-draw")


def sg_filozofia(k, p):
    g, i, w = p["akcent"], p["tusz"], p["barwa1b"]
    if k == 0:   # square of opposition
        return (paths([[(18, 18), (82, 18)], [(18, 82), (82, 82)]], g, 1.2, 1, "sg-draw") +
                paths([[(18, 18), (82, 82)], [(82, 18), (18, 82)]], w, 1.2, 1, "sg-draw") +
                paths([[(18, 18), (18, 82)], [(82, 18), (82, 82)]], i, .8, .7, "sg-draw") +
                "".join(text(x, y + 4, l, 11, g, "middle", CINZEL, weight=600) for x, y, l in [(10, 14, "A"), (90, 14, "E"), (10, 94, "I"), (90, 94, "O")]))
    if k == 1:   # Barbara: S ⊂ M ⊂ P (Euler)
        return "".join(f'<circle class="sg-draw" cx="{50+o}" cy="50" r="{r}" fill="none" stroke="{c}" stroke-width="1.3"/>' for r, o, c in [(42, 0, g), (28, -8, w), (14, -14, i)])
    if k == 2:   # Venn for three terms
        return "".join(f'<circle class="sg-draw" cx="{F(50+18*math.sin(a))}" cy="{F(54-18*math.cos(a))}" r="27" fill="none" stroke="{c}" stroke-width="1.2"/>' for a, c in [(0, g), (2.094, w), (4.189, i)])
    if k == 3:   # Porphyry chain
        out = ""
        for j in range(5):
            out += f'<ellipse cx="50" cy="{12+j*19}" rx="{18-j*1.5}" ry="6" fill="none" stroke="{g}" stroke-width="1"/>'
            if j < 4: out += f'<path d="M50 {18+j*19} V{25+j*19}" stroke="{g}"/>' + f'<path d="M50 {20+j*19} Q{30} {22+j*19} 14 {22+j*19} M50 {20+j*19} Q70 {22+j*19} 86 {22+j*19}" fill="none" stroke="{i}" stroke-width=".7" opacity=".7"/>'
        return out
    if k == 4:   # Llull's figure: K9 on a circle
        P = [(50 + 40 * math.sin(2 * math.pi * j / 9), 50 - 40 * math.cos(2 * math.pi * j / 9)) for j in range(9)]
        ch = [[P[a], P[b]] for a in range(9) for b in range(a + 1, 9)]
        letters = "BCDEFGHIK"
        return (paths(ch, w, .6, .8, "sg-draw") + f'<circle cx="50" cy="50" r="40" fill="none" stroke="{g}" stroke-width="1"/>'
                + "".join(text(50 + 47 * math.sin(2 * math.pi * j / 9), 53 - 47 * math.cos(2 * math.pi * j / 9), letters[j], 7, g, "middle", CINZEL) for j in range(9)))
    # k == 5: Ramist dichotomy, binary tree depth 3 (left to right)
    out = ""
    def node(x, y, d, h):
        nonlocal out
        if d == 3: out += f'<circle cx="{F(x)}" cy="{F(y)}" r="2" fill="{g}"/>'; return
        for s in (-1, 1):
            out += f'<path class="sg-draw" d="M{F(x)} {F(y)} Q{F(x+8)} {F(y)} {F(x+8)} {F(y+s*h)} T{F(x+26)} {F(y+s*h)}" fill="none" stroke="{g if d==0 else i}" stroke-width="1"/>'
            node(x + 26, y + s * h, d + 1, h / 2)
    node(12, 50, 0, 22)
    return out


def sg_fizyka(k, p):
    a, b, ph = [(1, 2, math.pi / 2), (3, 2, math.pi / 2), (3, 4, math.pi / 4), (5, 3, math.pi / 2), (1, 3, math.pi / 2), (5, 4, math.pi / 2)][k]
    t = np.linspace(0, 2 * math.pi, 600)
    pts = [(50 + 40 * math.sin(a * s + ph), 50 + 40 * math.sin(b * s)) for s in t]
    return paths([pts], p["akcent"], 1.2, 1, "sg-draw")


def sg_lingwistyka(k, p):
    # the five binary bracketings of four leaves (Catalan C3 = 5)
    trees = [(((0, 1), 2), 3), ((0, (1, 2)), 3), ((0, 1), (2, 3)), (0, ((1, 2), 3)), (0, (1, (2, 3)))]
    t = trees[k % 5]
    X = {0: 14, 1: 38, 2: 62, 3: 86}
    out = []
    def walk(n, depth):
        if isinstance(n, int): return (X[n], 88)
        l = walk(n[0], depth + 1); r = walk(n[1], depth + 1)
        x = (l[0] + r[0]) / 2; y = min(l[1], r[1]) - 22
        out.append(f'<path class="sg-draw" d="M{F(l[0])} {F(l[1])} L{F(x)} {F(y)} L{F(r[0])} {F(r[1])}" fill="none" stroke="{p["akcent"]}" stroke-width="1.3"/>')
        return (x, y)
    walk(t, 0)
    dots = "".join(f'<circle cx="{x}" cy="88" r="3" fill="{p["barwa3"]}"/>' for x in X.values())
    return "".join(out) + dots


def sg_czlowiek(k, p):
    def ring(n, r=36, off=0): return [(50 + r * math.sin(2 * math.pi * j / n + off), 50 - r * math.cos(2 * math.pi * j / n + off)) for j in range(n)]
    if k == 0: P = [(50, 50)] + ring(6); E = [(0, j) for j in range(1, 7)]
    elif k == 1: P = ring(7); E = [(j, (j + 1) % 7) for j in range(7)]
    elif k == 2: P = ring(5); E = [(a, b) for a in range(5) for b in range(a + 1, 5)]
    elif k == 3:
        P = [(50, 14), (28, 44), (72, 44), (16, 80), (40, 80), (62, 80), (86, 80)]; E = [(0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (2, 6)]
    elif k == 4:
        P = [(20, 20 + 30 * j) for j in range(3)] + [(80, 20 + 30 * j) for j in range(3)]; E = [(a, b) for a in range(3) for b in range(3, 6)]
    else:
        P = ring(10, 38); E = [(j, (j + 1) % 10) for j in range(10)] + [(j, (j + 2) % 10) for j in range(10)]
        E = [e for e in E if e not in [(2, 4), (7, 9)]] + [(2, 7), (4, 9)]   # Watts–Strogatz rewiring
    out = "".join(f'<path d="M{F(P[a][0])} {F(P[a][1])} L{F(P[b][0])} {F(P[b][1])}" stroke="{p["barwa1b"]}" stroke-width="1" opacity=".9"/>' for a, b in E)
    out += "".join(f'<circle class="sg-node" style="animation-delay:{j*0.18:.2f}s" cx="{F(x)}" cy="{F(y)}" r="4.2" fill="{p["akcent"]}"/>' for j, (x, y) in enumerate(P))
    return out


SIG = {"analiza": (sg_analiza, 6), "algebra": (sg_algebra, 6), "informatyka": (sg_informatyka, 6), "prob": (sg_prob, 6),
       "dyn": (sg_dyn, 6), "stoch": (sg_stoch, 6), "fin": (sg_fin, 6), "econ": (sg_econ, 6), "ml": (sg_ml, 6), "filozofia": (sg_filozofia, 6),
       "fizyka": (sg_fizyka, 6), "lingwistyka": (sg_lingwistyka, 5), "czlowiek": (sg_czlowiek, 6)}
N_SIGILS = {k: v[1] for k, v in SIG.items()}

SIGIL_NAMES = {
    "analiza": ["z ↦ z²", "z ↦ eᶻ", "Żukowski z+1/z", "z ↦ sin z", "Möbius (z−½)/(1−½z)", "z ↦ z³"],
    "algebra": ["{5/2} · D₅", "{7/3} · D₇", "{8/3} · D₈", "{9/4} · D₉", "heksagram · D₆", "wiatrak · C₆"],
    "informatyka": ["reguła 30", "reguła 90", "reguła 110", "reguła 150", "reguła 54", "reguła 126"],
    "prob": ["N(0,1)", "Exp(1)", "Beta(2,5)", "Gamma(3,1)", "Poisson(3)", "Laplace(0,1)"],
    "dyn": ["węzeł stabilny", "siodło", "ognisko stabilne", "środek", "ognisko niestabilne", "węzeł zdegenerowany"],
    "stoch": ["ruch Browna", "most Browna", "Ornstein–Uhlenbeck", "geometryczny ruch Browna", "proces Poissona i kompensator", "płaski ruch Browna"],
    "fin": ["obligacja: kupony + wykup", "drzewo dwumianowe CRR", "proces nadwyżki Craméra–Lundberga", "trójkąt szkód", "l(x) i d(x), Gompertz–Makeham", "krzywa dochodowości Nelsona–Siegla"],
    "econ": [g[0] for g in GAMES],
    "ml": ["sigmoida", "tanh", "ReLU", "GELU", "softplus", "leaky ReLU"],
    "filozofia": ["kwadrat logiczny", "Barbara (Euler)", "diagram Venna", "drzewo Porfiriusza", "figura Llulla K₉", "dychotomia Ramusa"],
    "fizyka": ["Lissajous 1:2", "3:2", "3:4", "5:3", "1:3", "5:4"],
    "lingwistyka": ["((ab)c)d", "(a(bc))d", "(ab)(cd)", "a((bc)d)", "a(b(cd))"],
    "czlowiek": ["gwiazda K₁,₆", "cykl C₇", "klika K₅", "drzewo", "K₃,₃", "mały świat (Watts–Strogatz)"],
}


def sigil(i, k, p):
    f, n = SIG[i]
    return f(k % n, p)

# ---------------------------------------------------------------------------
# faint page patterns (absolute layer behind the page), 1440 x H
# ---------------------------------------------------------------------------

def pattern(i, p, W=1440, H=2400):
    rnd = random.Random(7)
    c = p["barwa1b"]
    o = []
    if i == "analiza":
        for k in range(0, W + 1, 60): o.append(f'<path d="M{k} 0 V{H}" stroke="{c}" stroke-width=".5"/>')
        for k in range(0, H + 1, 60): o.append(f'<path d="M0 {k} H{W}" stroke="{c}" stroke-width=".5"/>')
    elif i == "algebra":
        for r in range(0, H // 52 + 2):
            for q in range(0, W // 60 + 2):
                o.append(f'<circle cx="{q*60 + (30 if r%2 else 0)}" cy="{r*52}" r="1.4" fill="{c}"/>')
    elif i == "informatyka":
        for r in range(0, H, 24):
            for q in range(0, W, 24):
                if rnd.random() < .18: o.append(f'<rect x="{q+8}" y="{r+8}" width="8" height="8" fill="{c}"/>')
    elif i in ("prob", "filozofia"):
        n = int(W * H / 2600)
        for _ in range(n):   # homogeneous Poisson point process (fixed count, uniform)
            o.append(f'<circle cx="{rnd.uniform(0,W):.0f}" cy="{rnd.uniform(0,H):.0f}" r="{rnd.choice([.8,1.1,1.5])}" fill="{c}"/>')
    elif i == "dyn":
        for y0 in range(0, H, 46):
            pts = [(x, y0 + 14 * math.sin(x / 140 + y0 / 90)) for x in range(0, W + 40, 40)]
            o.append(f'<path d="{poly(pts)}" fill="none" stroke="{c}" stroke-width=".6"/>')
    elif i == "stoch":                # mosty Browna: koniec = początek, więc kafel łączy się bez szwu
        g = np.random.default_rng(3); n = 80
        for y0 in range(20, H, 40):
            w = np.concatenate([[0], np.cumsum(g.normal(0, 1, n))]); w = (w - np.linspace(0, 1, n + 1) * w[-1]) * 2.6
            o.append(f'<path d="{poly([(W * a / n, y0 + b) for a, b in enumerate(w)])}" fill="none" stroke="{c}" stroke-width=".7"/>')
    elif i == "fin":
        for y0 in range(0, H, 30):
            pts = [(x, y0 + 9 * math.sin(x / 38) * math.sin(y0 / 130)) for x in range(0, W + 12, 12)]
            o.append(f'<path d="{poly(pts)}" fill="none" stroke="{p["barwa3"]}" stroke-width=".45"/>')
    elif i == "econ":
        for k in range(0, W + 1, 12): o.append(f'<path d="M{k} 0 V{H}" stroke="{c}" stroke-width="{.6 if k%60==0 else .25}"/>')
        for k in range(0, H + 1, 12): o.append(f'<path d="M0 {k} H{W}" stroke="{c}" stroke-width="{.6 if k%60==0 else .25}"/>')
    elif i == "ml":
        for r in range(0, H, 28):
            for q in range(0, W, 28): o.append(f'<circle cx="{q}" cy="{r}" r=".9" fill="{c}"/>')
    elif i == "fizyka":
        for x in range(0, W, 6):
            v = math.cos(x / 22) ** 2
            if v > .5: o.append(f'<path d="M{x} 0 V{H}" stroke="{c}" stroke-width="{(v-.5)*4:.2f}"/>')
    elif i == "lingwistyka":
        for y in range(0, H, 34): o.append(f'<path d="M0 {y} H{W}" stroke="{c}" stroke-width=".5"/>')
        for x in (180, W - 180): o.append(f'<path d="M{x} 0 V{H}" stroke="{c}" stroke-width=".6"/>')
    elif i == "czlowiek":
        pts = [(rnd.uniform(0, W), rnd.uniform(0, H)) for _ in range(int(W * H / 26000))]
        for a in range(len(pts)):
            for b in range(a + 1, len(pts)):
                if math.dist(pts[a], pts[b]) < 120: o.append(f'<path d="M{pts[a][0]:.0f} {pts[a][1]:.0f} L{pts[b][0]:.0f} {pts[b][1]:.0f}" stroke="{c}" stroke-width=".5"/>')
        o += [f'<circle cx="{x:.0f}" cy="{y:.0f}" r="1.6" fill="{c}"/>' for x, y in pts]
    return "".join(o)
