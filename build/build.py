#!/usr/bin/env python3
"""
Codex Illuminatus — składanie jednego pliku CSS dla strony Notatki.

Tylko biblioteka standardowa Pythona (3.8+). Bez npm, bez bundlerów.

Użycie (z katalogu głównego repozytorium):

    python3 build/build.py                       # dist/codex-notatki.css (zasoby z jsDelivr)
    python3 build/build.py --ref <hash|tag>      # wersja zasobów: hash commita lub tag
    python3 build/build.py --assets https://example.com/codex/   # dowolny adres bazowy
    python3 build/build.py --inline --out preview/codex-inline.css  # zasoby jako data: (podgląd)

Co robi:
  1. czyta config/disciplines.json,
  2. skleja css/codex/tokens.css, css/pages/notes-index.css, css/codex/plate.css,
     css/pages/map.css,
  3. dopisuje tokeny każdej dyscypliny (wygenerowane z konfiguracji),
  4. dopisuje ręczne poprawki z css/disciplines/<id>.css, jeśli istnieją,
     oraz pozycje węzłów mapy i nakładki (assets/notatki/map/nodes.json),
  5. podstawia znaczniki {{SCOPE}}, {{BODY}}, {{GROUP}}, {{GROUP_PATH}}, {{ASSETS}},
     {{BOOK_STARTS}}.
"""
import argparse
import base64
import json
import mimetypes
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = "jmDarcy/Strona_Wordpress"
DEFAULT_REF = "notatki-v2"   # tag Git albo pełny hash commita

# Zakres: wyłącznie strona, której link kanoniczny kończy się na /notatki/.
# Strony II poziomu (/notatki/analiza/ itd.) NIE są objęte — mają własny zakres.
SCOPE = 'html:has(link[rel="canonical"][href$="/notatki/" i])'
# Podwójne :not(#_) = przewaga swoistości nad starszymi regułami globalnego CSS
# (te używają pojedynczego :not(#_)). Niczego nie wybiera, tylko podnosi wagę.
BODY = "body:not(#_):not(#_)"
# Blok przycisków, w którym jest choć jeden link do /notatki/… — to „spis ksiąg”.
# Linki z #mapa należą do mapy, nie do płyt.
# Blok z choćby jednym linkiem #mapa to mapa — nigdy płyty (nawet gdy w mapie
# któryś link przez pomyłkę nie ma #mapa).
GROUP = ('.wp-block-kubio-buttongroup__spacing'
         ':has(> .wp-block-kubio-button__outer > a[href*="/notatki/" i]:not([href*="#mapa" i]))'
         ':not(:has(> .wp-block-kubio-button__outer > a[href*="#mapa" i]))')
# Ta sama ścieżka bez :has() — do użycia WEWNĄTRZ :has() przodków (kolumna,
# blok przycisków). Zagnieżdżone :has(:has()) jest w CSS niedozwolone i cała
# reguła zostałaby po cichu odrzucona.
GROUP_PATH = ('.wp-block-kubio-buttongroup__spacing > .wp-block-kubio-button__outer'
              ' > a[href*="/notatki/" i]:not([href*="#mapa" i])')
# Mapa: blok przycisków, których linki zawierają #mapa (np. …/notatki/analiza/#mapa).
MAP = '.wp-block-kubio-buttongroup__spacing:has(> .wp-block-kubio-button__outer > a[href*="#mapa" i])'
MAP_PATH = '.wp-block-kubio-buttongroup__spacing > .wp-block-kubio-button__outer > a[href*="#mapa" i]'

PLATE = "{{SCOPE}} {{BODY}} {{GROUP}} > .wp-block-kubio-button__outer"

SOURCES = [
    "css/codex/tokens.css",
    "css/pages/notes-index.css",
    "css/codex/plate.css",
    "css/pages/map.css",
    "css/pages/notes-colophon.css",
]


def css_str(s: str) -> str:
    """Łańcuch CSS w cudzysłowie; \\A = nowa linia."""
    s = s.replace("\\", "\\\\").replace('"', '\\"')
    return '"' + s.replace("\n", "\\A ") + '"'


def href_match(tokens):
    inner = ", ".join(f'[href*="{t}" i]' for t in tokens)
    return f":has(> a:is({inner}))"


def asset_url(base: str, rel: str, inline: bool) -> str:
    if inline:
        f = ROOT / "assets" / "notatki" / rel
        mime = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        if f.suffix == ".svg":
            mime = "image/svg+xml"
        if f.suffix == ".woff2":
            mime = "font/woff2"
        if f.suffix == ".webp":
            mime = "image/webp"
        return f"data:{mime};base64," + base64.b64encode(f.read_bytes()).decode()
    return base + rel


def discipline_block(d, books, base, inline):
    k = d["kolory"]
    p = d["pliki"]
    lines = [
        f"/* {d['numer']} · {d['nazwa']} */",
        f"{PLATE}{href_match(d['match'])} {{",
        f"  --p-tlo: {k['tlo']};",
        f"  --p-tusz: {k['tusz']};",
        f"  --p-akcent: {k['akcent']};",
        f"  --p-inicjal: {css_str(d['inicjal'])};",
        f"  --p-numer: {css_str(d['numer'])};",
        f"  --p-epitet: {css_str(d['epitet'])};",
    ]
    for var, key in (("--p-ilustracja", "ilustracja"), ("--p-ruch", "ruch"),
                     ("--p-rama", "rama"), ("--p-pierscien", "pierscien"),
                     ("--p-inicjal-tlo", "inicjal")):
        if p.get(key):
            lines.append(f'  {var}: url("{asset_url(base, p[key], inline)}");')
    if d.get("font_tytulu"):
        lines.append(f'  --p-font-tytul: "{d["font_tytulu"]}", var(--cx-font-tytul);')
    if d.get("poczatek_ksiegi"):
        head = "\n".join(books[d["ksiega"]]["naglowek"])
        lines.append(f"  --cx-ksiega: {css_str(head)};")
    lines.append("}")
    return "\n".join(lines)


def map_blocks(discs, base, inline, cfg_map):
    nodes = json.loads((ROOT / "assets" / "notatki" / "map" / "nodes.json").read_text("utf-8"))
    node = "{{BODY}} {{MAP}} > .wp-block-kubio-button__outer"
    out = ["/* ===== mapa: pozycje węzłów i nakładki (z assets/notatki/map/nodes.json) ===== */"]
    # dziesięć dyscyplin + kamień węgielny (⊢ → Lean 4). Kamień idzie OSTATNI:
    # jego link zawiera też „informatyka-i-logika”, a przy równej wadze wygrywa
    # reguła późniejsza.
    items = [(d["id"], d["match"], d["pliki"]["mapa_fokus"]) for d in discs]
    k = cfg_map.get("kamien")
    if k:
        items.append((k["id"], k["match"], k["fokus"]))
    box = lambda b: f"left: {b['left']}%; top: {b['top']}%; width: {b['w']}%; height: {b['h']}%;"
    for i, m, _ in items:
        out.append(f"{node}{href_match(m)} {{ {box(nodes['desktop'][i])} }}")
    out.append("@media (max-width: 700px) {")
    for i, m, _ in items:
        out.append(f"  {node}{href_match(m)} {{ {box(nodes['phone'][i])} }}")
    out.append("}")
    out.append("@media (min-width: 701px) {")
    for i, m, f in items:
        d = {"match": m}
        foc = asset_url(base, f, inline)
        out.append(f"  {{{{BODY}}}} {{{{MAP}}}}:has(> .wp-block-kubio-button__outer:is(:hover, :focus-within){href_match(d['match'])[5:-1]}) "
                   f"{{ background-image: url(\"{foc}\"), var(--cx-mapa-tlo); }}")
    out.append("}")
    return "\n".join(out)


def build(base, inline, tag):
    cfg = json.loads((ROOT / "config" / "disciplines.json").read_text("utf-8"))
    discs = cfg["dyscypliny"]
    books = cfg["ksiegi"]

    parts = [
        "/* =====================================================================\n"
        "   CODEX ILLUMINATUS · strona Notatki — plik wygenerowany, nie edytuj.\n"
        f"   Źródło: github.com/{REPO} · wersja zasobów: {tag if not inline else 'inline'}\n"
        f"   Zbudowano: {date.today().isoformat()} przez build/build.py\n"
        "   Wklej W CAŁOŚCI na KOŃCU globalnego CSS (Kubio → Ogólne ustawienia → CSS).\n"
        "   Usunięcie tego bloku przywraca poprzedni wygląd strony.\n"
        "   ===================================================================== */\n"
        "/* CODEX-NOTATKI:START */"
    ]
    for src in SOURCES:
        parts.append((ROOT / src).read_text("utf-8").strip())

    parts.append("/* ===== tokeny dyscyplin (z config/disciplines.json) ===== */")
    for d in discs:
        parts.append(discipline_block(d, books, base, inline))
        extra = ROOT / "css" / "disciplines" / f"{d['id']}.css"
        if extra.exists():
            parts.append(f"/* poprawki: css/disciplines/{d['id']}.css */\n"
                         + extra.read_text("utf-8").strip())
    parts.append(map_blocks(discs, base, inline, cfg.get("mapa", {})))
    parts.append("/* CODEX-NOTATKI:END */\n")

    css = "\n\n".join(parts)
    starts = [href_match(d["match"]) for d in discs if d.get("poczatek_ksiegi")]
    # {{BOOK_STARTS}} trafia do :is(...), więc same :has(...) rozdzielone przecinkami
    css = css.replace("{{BOOK_STARTS}}", ", ".join(starts))
    foci = [d["pliki"]["mapa_fokus"] for d in discs] + ([cfg["mapa"]["kamien"]["fokus"]] if cfg.get("mapa", {}).get("kamien") else [])
    preload = ", ".join(f'url("{asset_url(base, f, inline)}")' for f in foci) if not inline else "none"
    css = css.replace("{{MAP_PRELOAD}}", preload)
    css = css.replace("{{MAP_PATH}}", MAP_PATH).replace("{{MAP}}", MAP)
    css = css.replace("{{SCOPE}}", SCOPE).replace("{{BODY}}", BODY).replace("{{GROUP_PATH}}", GROUP_PATH).replace("{{GROUP}}", GROUP)

    if inline:
        css = re.sub(r'url\("\{\{ASSETS\}\}([^"]+)"\)',
                     lambda m: f'url("{asset_url("", m.group(1), True)}")', css)
    else:
        css = css.replace("{{ASSETS}}", base)

    left = re.findall(r"\{\{[A-Z_]+\}\}", css)
    if left:
        sys.exit(f"Nieuzupełnione znaczniki: {sorted(set(left))}")
    if css.count("{") != css.count("}"):
        sys.exit("Niezrównoważone nawiasy klamrowe — sprawdź źródła CSS.")
    return css


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ref", "--tag", dest="tag", default=DEFAULT_REF,
                    help="tag Git lub pełny hash commita, z którego jsDelivr poda zasoby")
    ap.add_argument("--assets", help="własny adres bazowy zasobów (zakończony /)")
    ap.add_argument("--inline", action="store_true", help="wszystkie zasoby jako data: URI (podgląd offline)")
    ap.add_argument("--out", default="dist/codex-notatki.css")
    a = ap.parse_args()

    base = a.assets or f"https://cdn.jsdelivr.net/gh/{REPO}@{a.tag}/assets/notatki/"
    if not base.endswith("/"):
        base += "/"
    css = build(base, a.inline, a.tag)
    out = ROOT / a.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(css, "utf-8")
    shown = out.relative_to(ROOT) if out.is_relative_to(ROOT) else out
    print(f"{shown}: {len(css.encode()) / 1024:.1f} KB"
          + ("" if a.inline else f" · zasoby: {base}"))


if __name__ == "__main__":
    main()
