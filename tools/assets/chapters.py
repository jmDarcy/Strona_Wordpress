#!/usr/bin/env python3
"""Codex Illuminatus · poziom II (system Capitulum) — generator obrazów rozdziałów.

Dla każdej dyscypliny pisze do assets/notatki/l2/<id>/:
  verso.svg, verso-anim.svg   frontispis 640×600 (rysunek 640×440 + podpis „Fig.” i formuła)
  recto.svg                   głowa rozdziału 560×300 (§, inicjał, tytuł, epitet, romb)
  sigils.svg                  pasek sigli tematów, N × (100×100) (spoczynek)
  sigils-anim.svg             ten sam pasek z animacją (najechanie / fokus)
  pattern.svg                 kafel tła strony (już przyciemniony)
Potem outline.js zamienia cały tekst na kontury.

Wymaga: Python 3 + numpy + Pillow; Node.js + opentype.js (npm install w tym katalogu).
Użycie (z katalogu głównego repozytorium):
    python3 tools/assets/chapters.py            # → assets/notatki/l2/
"""
import json, math, re, subprocess, sys, pathlib
from PIL import ImageFont

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
import chapters_math as M  # noqa: E402

OUT = ROOT / "assets" / "notatki" / "l2"
FONTS = HERE.parent / "fonts"
CFG = json.loads((ROOT / "config" / "disciplines.json").read_text("utf-8"))
BOOKS = CFG["ksiegi"]
BRASS = "#b89b5e"

_font_cache = {}


def font(name, size):
    key = (name, size)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(str(FONTS / name), size)
    return _font_cache[key]


def width(s, name, size, ls=0.0):
    return font(name, size).getlength(s) + ls * max(len(s) - 1, 0)


def tokens(s):
    """Słowa do łamania; jednoliterowe spójniki (i, a, w, z…) nie zostają na końcu wiersza."""
    out, carry = [], ""
    for w in s.split():
        if len(w) == 1:                      # „i”, „a”, „w”, „<”… nie zostają na końcu wiersza
            carry = (carry + " " + w).strip(); continue
        out.append((carry + " " + w).strip() if carry else w); carry = ""
    if carry: out.append(carry)
    return out


def wrap(s, name, size, maxw, ls=0.0):
    lines, cur = [], ""
    for w in tokens(s):
        t = (cur + " " + w).strip()
        if cur and width(t, name, size, ls) > maxw:
            lines.append(cur); cur = w
        else:
            cur = t
    if cur: lines.append(cur)
    return lines


def mix(c1, c2, t):
    a = [int(c1[k:k + 2], 16) for k in (1, 3, 5)]; b = [int(c2[k:k + 2], 16) for k in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * t):02x}" for x, y in zip(a, b))


def pal(d):
    p = dict(d["kolory"]); p.setdefault("akcent_ilustracji", p["barwa1"]); return p


def svg(w, h, body, extra=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"{extra}>{body}</svg>'

# ------------------------------------------------------------------ animation helpers (SMIL: działa w obrazach tła)

def draw_anim(markup, dur=9, alternate=True, cls="fr-key"):
    """Ścieżki z klasą cls rysują się same (pathLength=1, przesunięcie kreski)."""
    vals = "1;0;0;1" if alternate else "1;0;0"
    kt = "0;.45;.75;1" if alternate else "0;.6;1"
    def rep(m):
        tag = m.group(1)
        attrs = re.sub(r'\s(stroke-dasharray|stroke-dashoffset|pathLength)="[^"]*"', "", m.group(2))
        return (f'<{tag} pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"{attrs}>'
                f'<animate attributeName="stroke-dashoffset" values="{vals}" keyTimes="{kt}" dur="{dur}s" repeatCount="indefinite"/></{tag}>')
    return re.sub(r'<(path|circle|ellipse)((?:(?!/>)[^>])*\bclass="[^"]*\b' + cls + r'\b[^"]*"[^>]*?)/>', rep, markup)


def rot_anim(markup, cx, cy, angle, dur=2.4):
    return (f'<g>{markup}<animateTransform attributeName="transform" type="rotate" '
            f'values="0 {cx} {cy};0 {cx} {cy};{angle:.4f} {cx} {cy};{angle:.4f} {cx} {cy}" keyTimes="0;.2;.8;1" '
            f'dur="{dur}s" repeatCount="indefinite"/></g>')


def sigil_anim(i, k, p):
    raw = M.sigil(i, k, p)
    m = re.search(r'--rot:([\d.]+)deg', raw)
    if m:                                    # rozety i guilloche: obrót o kąt własnej symetrii
        return rot_anim(raw, 50, 50, float(m.group(1)))
    if 'sg-flow' in raw:                     # portrety fazowe: kreska płynie wzdłuż trajektorii
        return re.sub(r'(<path class="sg-flow"[^>]*?)/>',
                      r'\1 stroke-dasharray="3 5"><animate attributeName="stroke-dashoffset" values="0;-16" dur="1s" repeatCount="indefinite"/></path>', raw)
    if 'sg-ca' in raw:                       # automat komórkowy rośnie wiersz po wierszu
        return (f'<defs><clipPath id="c"><rect x="0" y="0" width="100" height="0">'
                f'<animate attributeName="height" values="0;100;100" keyTimes="0;.8;1" dur="3s" calcMode="linear" repeatCount="indefinite"/>'
                f'</rect></clipPath></defs><g clip-path="url(#c)">{raw}</g>')
    if 'sg-node' in raw or 'sg-ne' in raw:   # węzły sieci / równowagi pulsują po kolei
        n = [0]
        def rep(m):
            j = n[0]; n[0] += 1
            r = re.search(r' r="([\d.]+)"', m.group(0)).group(1)
            return (m.group(0)[:-2] + f'><animate attributeName="r" values="{r};{float(r)*1.5:.1f};{r}" '
                    f'dur="1.6s" begin="{j*0.18:.2f}s" repeatCount="indefinite"/></circle>')
        return re.sub(r'<circle class="sg-(?:node|ne)"[^>]*/>', rep, raw)
    if 'sg-draw-g' in raw:
        return raw.replace('<g class="sg-draw-g">', '<g><animate attributeName="opacity" values=".2;1;1" keyTimes="0;.5;1" dur="2.4s" repeatCount="indefinite"/>')
    return draw_anim(raw, 2.4, False, "sg-draw")

# ------------------------------------------------------------------ verso: frontispis + podpis

VH = 600          # wysokość obrazu verso: rysunek 640×440 + podpis i formuła


def verso(d, p, animated):
    i = d["id"]; po = d["poziom2"]
    fr = M.frontispiece(i, p)
    if animated:
        if i == "algebra":
            fr = fr.replace('<g class="fr-rot" style="transform-origin:320px 236px">',
                            '<g><animateTransform attributeName="transform" type="rotate" values="0 320 236;120 320 236;240 320 236" '
                            'keyTimes="0;.333;.667" dur="12s" calcMode="discrete" repeatCount="indefinite"/>')
        else:
            fr = draw_anim(fr)
    # etykiety w rysunku: drobne (≤ 13 px) × 1,3, średnie (14–16 px) × 1,15 — czytelne po zmniejszeniu
    def grow(m):
        v = float(m.group(1))
        return f'font-size="{v * 1.3:.1f}"' if v <= 13 else (f'font-size="{v * 1.15:.1f}"' if v <= 16 else m.group(0))
    fr = re.sub(r'font-size="([\d.]+)"', grow, fr)
    ink2 = mix(p["tusz"], p["tlo"], .18)
    # podpis i formuła pod rysunkiem: duże (22 px / 17 px w obrazie 640 px), do 3 + 2 wierszy
    for cs in (22, 21, 20):
        lh = round(cs * 1.25)
        cap = wrap(po["podpis"], "CormorantGaramond-MediumItalic.ttf", cs, 630)
        if width(cap[0], "CormorantGaramond-MediumItalic.ttf", cs) > 630 - 58:   # 1. wiersz zaczyna się za „FIG.”
            cap = wrap(po["podpis"], "CormorantGaramond-MediumItalic.ttf", cs, 572)
        parts = [x for x in re.split(r"(?<=;)\s+|\s{3,}", po["wzor"]) if x]
        fx, cur = [], ""
        for x in parts:
            t = (cur + "   " + x) if cur else x
            if cur and width(t, "IBMPlexMono-Regular.ttf", 17) > 636:
                fx.append(cur); cur = x
            else:
                cur = t
        fx.append(cur)
        y_end = 474 + len(cap) * lh + 6 + len(fx) * 23
        if len(cap) <= 3 and y_end <= VH - 4: break
    body = (f'<rect x=".5" y=".5" width="639" height="439" fill="{p["tlo"]}" stroke="{BRASS}" stroke-opacity=".35"/>'
            f'<svg x="0" y="0" width="640" height="440" viewBox="0 0 640 440" overflow="hidden">{fr}</svg>'
            + M.text(0, 474, "FIG.", 14, p["akcent"], "start", "cinzel6", ls=2.8))
    y = 474
    for n, line in enumerate(cap):
        body += M.text(58 if n == 0 else 0, y, line, cs, ink2, "start", "cormi5")
        y += lh
    y += 6
    for line in fx:
        body += M.text(0, y, line, 17, p["akcent"], "start", "mono")
        y += 23
    assert y - 23 <= VH - 4, (i, y)
    return svg(640, VH, body)

# ------------------------------------------------------------------ recto: głowa rozdziału

def recto(d, p):
    name = d["nazwa"].upper(); first, rest = name[0], name[1:]
    ig = mix(p["tlo"], p["barwa1"], .35)
    tf = "ChakraPetch-SemiBold.ttf" if (d.get("font_tytulu") or "").endswith("Chakra Petch") else "Cinzel-SemiBold.ttf"
    fk = "chakra" if tf.startswith("Chakra") else "cinzel6"
    size = 40
    while True:
        words = tokens(rest)
        # dwie pierwsze linie obok inicjału (szer. 438), dalsze od lewej krawędzi (560)
        lines, cur = [], ""
        for w in words:
            t = (cur + " " + w) if cur else w
            maxw = 432 if len(lines) < 2 else 556
            if cur and width(t, tf, size, size * .02) > maxw:
                lines.append(cur); cur = w
            else:
                cur = t
        lines.append(cur)
        if len(lines) <= 3 or size <= 30: break
        size -= 2
    lh = size * 1.15
    b = d["ksiega"]
    body = M.text(0, 16, f'{d["numer"]} · INCIPIT', 13, p["akcent"], "start", "cinzel6", ls=2.8)
    body += (f'<rect x=".5" y="36.5" width="103" height="103" fill="{ig}" stroke="{BRASS}"/>'
             f'<rect x="7.5" y="43.5" width="89" height="89" fill="none" stroke="{p["akcent"]}" stroke-opacity=".8"/>'
             + M.text(52, 113, first, 70, p["akcent"], "middle", "deco"))
    y = 36 + size * .92
    for n, line in enumerate(lines):
        x = 122 if n < 2 else 0
        if n == 2: y = max(y, 140 + size * .95)
        body += M.text(x, y, line, size, p["tusz"], "start", fk, ls=round(size * .02, 2))
        y += lh
    y = max(y, 140 + 30) + 8
    body += M.text(0, y, d["epitet"], 26, p["akcent"], "start", "cormi5")
    y += 30
    body += (f'<path d="M0 {y:.0f} H262 M298 {y:.0f} H560" stroke="{BRASS}" stroke-opacity=".5"/>'
             f'<path d="M280 {y-5:.0f} L285 {y:.0f} L280 {y+5:.0f} L275 {y:.0f} Z" fill="{BRASS}"/>')
    assert y <= 296, (d["id"], y)
    return svg(560, 300, body)

# ------------------------------------------------------------------ tło strony (kafel, już przyciemniony)

def pattern(d, p):
    i = d["id"]
    W, H = (480, 416) if i == "algebra" else (480, 480)
    inner = M.pattern(i, p, W, H)
    return svg(W, H, f'<g opacity=".085">{inner}</g>')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    for d in CFG["dyscypliny"]:
        p = pal(d); i = d["id"]
        o = OUT / i; o.mkdir(exist_ok=True)
        (o / "verso.svg").write_text(verso(d, p, False)); (o / "verso-anim.svg").write_text(verso(d, p, True))
        (o / "recto.svg").write_text(recto(d, p))
        (o / "pattern.svg").write_text(pattern(d, p))
        N = M.N_SIGILS[i]
        # sigle w jednym pasku (N × 100 px): CSS wybiera wariant przez background-position
        sub = lambda k, body: f'<svg x="{k * 100}" y="0" width="100" height="100" viewBox="0 0 100 100" overflow="hidden">{body}</svg>'
        (o / "sigils.svg").write_text(svg(100 * N, 100, "".join(sub(k, M.sigil(i, k, p)) for k in range(N))))
        (o / "sigils-anim.svg").write_text(svg(100 * N, 100, "".join(
            sub(k, sigil_anim(i, k, p).replace('id="c"', f'id="c{k}"').replace('url(#c)', f'url(#c{k})')) for k in range(N))))
        n += 6
    print(n, "plików →", OUT)
    subprocess.run(["node", str(HERE / "outline.js"), str(OUT)], check=True)


if __name__ == "__main__":
    main()
