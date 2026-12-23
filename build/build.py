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
from urllib.parse import quote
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

# ---- POZIOM II (Capitulum): strony dyscyplin -------------------------------
# Strona dyscypliny = link kanoniczny kończący się na /<slug>/ (slug z
# config: poziom2.slug). Działa zarówno dla /notatki/<slug>/, jak i dla strony
# jeszcze nieprzeniesionej pod Notatki (/<slug>/); strony III poziomu kończą
# się na /<temat>/, więc są poza zasięgiem.
def l2_scope(slug: str) -> str:
    return f'html:has(link[rel="canonical"][href$="/{slug}/" i])'

# Katalog tematów: blok Przyciski w treści strony, którego przyciski NIE
# prowadzą do /notatki/ (taki jednoprzyciskowy blok to „← Spis ksiąg”).
L2_BACK = 'a[href$="/notatki/" i]'
L2_GROUP = ('.wp-block-post-content .wp-block-kubio-buttongroup__spacing'
            f':not(:has(> .wp-block-kubio-button__outer > {L2_BACK}))')
L2_PATH = '.wp-block-kubio-buttongroup__spacing > .wp-block-kubio-button__outer > a:not([href$="/notatki/" i])'
# Rozdział bez tematów: pusty blok Przyciski też jest katalogiem. Każde
# :has(… {{L2_PATH}}) dostaje drugi wariant (:has nie może stać w :has).
L2_EMPTY = '.wp-block-kubio-buttongroup__spacing:empty'
# strona Research (css/pages/research.css)
RS = 'html:has(link[rel="canonical"][href$="/research/" i])'
L2_BACK_PATH = f'.wp-block-kubio-button__outer > {L2_BACK}'
L2_ITEM = "{{L2_GROUP}} > .wp-block-kubio-button__outer"
L2_MODES = ("folia", "nurt", "rejestr")

# ---- POZIOM III (Lectiones): strony końcowe -------------------------------
# Rozpoznawane po treści, nie po adresie: kolumna, w której po linii (divider)
# stoi blok Tekst. Takiego układu nie ma na stronach I i II poziomu.
# (:has() nie może stać wewnątrz innego :has(), stąd ścieżka bez zagnieżdżeń)
L3_MARK = "> .wp-block-kubio-divider__outer + .wp-block-kubio-text__text"
L3_ALIGN = f".wp-block-kubio-column__align:has({L3_MARK})"
L3_COL = f".wp-block-post-content {L3_ALIGN}"
# Tylko strony pod /notatki/ (i nie sam spis /notatki/): ten sam układ bloków
# (linia + Tekst) występuje też np. na stronach Research i Academic projects.
L3_URL = 'link[rel="canonical"][href*="/notatki/" i]:not([href$="/notatki/" i])'
L3 = f"html:has({L3_URL}):has(.wp-block-post-content .wp-block-kubio-column__align {L3_MARK})"


def l3_scope(slug: str) -> str:
    """Strona pod rozdziałem: adres zawiera /<slug>/, ale się na nim nie kończy."""
    return f'html:has(link[rel="canonical"][href*="/{slug}/" i]:not([href$="/{slug}/" i]))'

SOURCES = [
    "css/codex/tokens.css",
    "css/pages/notes-index.css",
    "css/codex/plate.css",
    "css/pages/map.css",
    "css/pages/notes-colophon.css",
    "css/codex/chapter.css",
    "css/codex/lectio.css",
    "css/pages/research.css",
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


def mix_hex(c1, c2, t):
    a = [int(c1[k:k + 2], 16) for k in (1, 3, 5)]; b = [int(c2[k:k + 2], 16) for k in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * t):02x}" for x, y in zip(a, b))


L2_ORNAMENT = {
    # ozdobnik kafla: (--l2-orn: warstwy tła, --l2-osh: cienie wewnętrzne)
    "epsilon": ("linear-gradient(var(--l2-a), var(--l2-a)) 8px 8px / 14px 1px no-repeat, "
                "linear-gradient(var(--l2-a), var(--l2-a)) 8px 8px / 1px 14px no-repeat, "
                "linear-gradient(var(--l2-a), var(--l2-a)) calc(100% - 8px) calc(100% - 8px) / 14px 1px no-repeat, "
                "linear-gradient(var(--l2-a), var(--l2-a)) calc(100% - 8px) calc(100% - 8px) / 1px 14px no-repeat", None),
    "obrys": (None, "inset 0 0 0 7px var(--l2-cg), inset 0 0 0 8px rgba(47, 179, 154, .35)"),
    "tasma": (None, "inset 6px 0 0 #c4452f"),
    "kratka": ("linear-gradient(rgba(168, 184, 110, .08) 1px, transparent 1px) 0 0 / 12px 12px, "
               "linear-gradient(90deg, rgba(168, 184, 110, .08) 1px, transparent 1px) 0 0 / 12px 12px", None),
    # filtracja: trzy zagnieżdżone narożniki, ℱ₀ ⊂ ℱₛ ⊂ ℱₜ
    "filtracja": (", ".join(f"linear-gradient({c}, {c}) {k}px {k}px / {w}px {h}px no-repeat"
                            for k, c in ((5, "#b89b5e"), (8, "#ff7a5c"), (11, "#f25cc8")) for w, h in ((19 - k, 1), (1, 19 - k))), None),
    "mieta": (None, "inset 0 0 0 1px rgba(79, 227, 160, .3)"),
}


def l2_relations(d, discs, rels):
    name = {x["id"]: x["krotka"] for x in discs}
    base = [f"{name[r['od']]} ({r['pojecie']})" for r in rels if r["do"] == d["id"]]
    lead = [f"{name[r['do']]} ({r['pojecie']})" for r in rels if r["od"] == d["id"]]
    lines = []
    if base: lines.append("Opiera się na: " + " · ".join(base))
    if lead: lines.append("Prowadzi do: " + " · ".join(lead))
    return "\n".join(lines)


def l2_block(d, discs, rels, books, base, inline):
    k, p2 = d["kolory"], d["poziom2"]
    f = p2["pliki"]
    sc = l2_scope(p2["slug"])
    t = k["tlo"]
    book = books[d["ksiega"]]["naglowek"]
    import xml.etree.ElementTree as ET
    vb = ET.parse(ROOT / "assets" / "notatki" / f["sigle"]).getroot().get("viewBox").split()
    n = round(float(vb[2]) / 100)                        # liczba wariantów w pasku sigli
    url = lambda rel: f'url("{asset_url(base, rel, inline)}")'
    lines = [
        f"/* {d['numer']} · {d['nazwa']} — poziom II */",
        f"{sc} {{",
        f"  --l2-tlo: {t};",
        f"  --l2-ink: {k['tusz']};",
        f"  --l2-ink2: {mix_hex(k['tusz'], t, .18)};",
        f"  --l2-a: {k['akcent']};",
        f"  --l2-cg: {mix_hex(t, '#ffffff', .025)};",
        f"  --l2-cgh: {mix_hex(t, k['akcent'], .07)};",
        f"  --l2-ig: {mix_hex(t, k['barwa1'], .35)};",
        f"  --l2-veil: {t}c4;",
        f"  --l2-num: {css_str(d['numer'])};",
        f"  --l2-rh: {css_str('Notatki · ' + book[0] + ' · ' + book[1] + ' ·  ')};",
        f"  --l2-exp: {css_str('◆  Explicit ' + d['epitet'] + '  ◆')};",
        f"  --l2-rel: {css_str(l2_relations(d, discs, rels))};",
        f"  --l2-verso: {url(f['verso'])};",
        f"  --l2-verso-a: {url(f['verso_ruch'])};",
        f"  --l2-recto: {url(f['recto'])};",
        f"  --l2-pat: {url(f['wzor_tla'])};",
    ]
    if d["id"] == "algebra":
        lines.append("  --l2-pat-size: 480px 416px;")
    lines.append(f"  --l2-sig: {url(f['sigle'])};")
    lines.append(f"  --l2-siga: {url(f['sigle_ruch'])};")
    lines.append(f"  --l2-n: {n};")
    if d.get("font_tytulu"):
        lines.append(f'  --l2-tf: "{d["font_tytulu"]}", var(--l2-tytul);')
    if p2.get("obramowanie", "solid") != "solid":
        lines.append(f"  --l2-bs: {p2['obramowanie']};")
    orn, osh = L2_ORNAMENT.get(p2.get("ornament") or "", (None, None))
    if orn: lines.append(f"  --l2-orn: {orn};")
    if osh: lines.append(f"  --l2-osh: {osh};")
    lines.append("}")
    # sigle: wariant z cyklu po pozycji przycisku (równy rozkład, bez zależności od nazw)
    lines.append(f"{sc} {{{{BODY}}}} {{{{L2_GROUP}}}} {{")
    for j in range(n):
        lines.append(f"  & > .wp-block-kubio-button__outer:nth-child({n}n+{j + 1}) {{ --l2-sx: {round(100 * j / max(n - 1, 1), 3)}%; }}")
    lines.append("}")
    return "\n".join(lines)


def l3_block(d):
    k, t = d["kolory"], d["kolory"]["tlo"]
    return "\n".join([
        f"{l3_scope(d['poziom2']['slug'])} {{",
        f"  --l3-tlo: {t};",
        f"  --l3-karta: {mix_hex(t, '#ffffff', .035)};",
        f"  --l3-a: {k['akcent']};",
        f"  --l3-ink: {k['tusz']};",
        f"  --l3-ink2: {mix_hex(k['tusz'], t, .2)};",
        f"  --l3-rh: {css_str('Notatki · ' + d['nazwa'])};",
        f"  --l3-exp: {css_str('◆   Explicit · ' + d['nazwa'] + '   ◆')};",
        "}",
    ])


def l2_common(cfg, subj, base, inline):
    out = ["/* ===== poziom II: rubryki tematów (config/disciplines.json → rubryki) ===== */",
           "{{L2}} {{BODY}} {{L2_GROUP}} {"]
    for frag, label in cfg.get("rubryki", {}).items():
        if frag.startswith("_"): continue
        out.append(f'  & > .wp-block-kubio-button__outer:has(> a[href$="{frag}" i]) '
                   f'{{ --l2-rub: {css_str(label)}; }}')
    out.append("}")
    ov = subj.get("nadpisania", [])
    if ov:
        out.append("/* ===== poziom II: własne sigle tematów (config/subjects.json) ===== */")
        for o in ov:
            sc = "{{L2}}"
            for d in cfg["dyscypliny"]:
                if d["id"] == o.get("dyscyplina"): sc = l2_scope(d["poziom2"]["slug"])
            a = asset_url(base, o["sigil"], inline); b = asset_url(base, o.get("sigil_ruch", o["sigil"]), inline)
            out.append(f'{sc} {{{{BODY}}}} {{{{L2_ITEM}}}}:has(> a[href*="{o["match"]}" i]) '
                       f'{{ --l2-sig: url("{a}") !important; --l2-siga: url("{b}") !important; --l2-n: 1 !important; --l2-sx: 0% !important; }}')
    return "\n".join(out)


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
                   f"{{ --cx-mapa-gora: url(\"{foc}\"); --cx-mapa-welon: var(--cx-mapa-welon-obraz); }}")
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

    rels = json.loads((ROOT / "config" / "relations.json").read_text("utf-8"))["powiazania"]
    subj_f = ROOT / "config" / "subjects.json"
    subj = json.loads(subj_f.read_text("utf-8")) if subj_f.exists() else {}
    parts.append("/* ===== poziom II: tokeny rozdziałów (config/disciplines.json → poziom2) ===== */")
    for d in discs:
        if d.get("poziom2"):
            parts.append(l2_block(d, discs, rels, books, base, inline))
    parts.append(l2_common(cfg, subj, base, inline))
    parts.append("/* ===== poziom III: barwy z rozdziału nadrzędnego ===== */")
    for d in discs:
        if d.get("poziom2"):
            parts.append(l3_block(d))
    parts.append("/* CODEX-NOTATKI:END */\n")

    css = "\n\n".join(parts)
    starts = [href_match(d["match"]) for d in discs if d.get("poczatek_ksiegi")]
    # {{BOOK_STARTS}} trafia do :is(...), więc same :has(...) rozdzielone przecinkami
    css = css.replace("{{BOOK_STARTS}}", ", ".join(starts))
    foci = [d["pliki"]["mapa_fokus"] for d in discs] + ([cfg["mapa"]["kamien"]["fokus"]] if cfg.get("mapa", {}).get("kamien") else [])
    preload = ", ".join(f'url("{asset_url(base, f, inline)}")' for f in foci) if not inline else "none"
    css = css.replace("{{MAP_PRELOAD}}", preload)
    # iskry mapy (ok. 9 kB) idą wprost do CSS: bez osobnego pobierania
    life = (ROOT / "assets" / "notatki" / "map" / "life.svg").read_text("utf-8")
    data = lambda svg: 'url("data:image/svg+xml,' + quote(svg, safe=" =:/,;()'-.").replace("%22", "'") + '")'
    css = css.replace("{{MAP_LIFE}}", data(life))
    veil = (ROOT / "assets" / "notatki" / "map" / "veil.svg").read_text("utf-8")
    css = css.replace("{{MAP_VEIL}}", data(veil))
    css = css.replace("{{MAP_PATH}}", MAP_PATH).replace("{{MAP}}", MAP)
    l2 = [l2_scope(d["poziom2"]["slug"]) for d in discs if d.get("poziom2")]
    css = css.replace("{{L2}}", "html:is(" + ", ".join(x[len("html"):] for x in l2) + ")")
    for m in L2_MODES:
        sel = [l2_scope(d["poziom2"]["slug"])[len("html"):] for d in discs if d.get("poziom2", {}).get("tryb") == m]
        css = css.replace("{{L2_MODE_" + m.upper() + "}}", "html:is(" + ", ".join(sel) + ")" if sel else "html:is(.brak-trybu)")
    css = css.replace("{{L3_MARK}}", L3_MARK).replace("{{L3_ALIGN}}", L3_ALIGN).replace("{{L3_COL}}", L3_COL).replace("{{L3}}", L3)
    css = css.replace("{{L2_ITEM}}", L2_ITEM).replace("{{L2_GROUP}}", L2_GROUP)
    css = re.sub(r":has\(([^(){}]*)\{\{L2_PATH\}\}\)", lambda m: f":has({m[1]}{{{{L2_PATH}}}}, {m[1]}{L2_EMPTY})", css)
    css = css.replace("{{L2_BACK_PATH}}", L2_BACK_PATH).replace("{{L2_PATH}}", L2_PATH)
    css = css.replace("{{RSL}}", RS).replace("{{RS}}", RS)
    css = css.replace("{{SCOPE}}", SCOPE).replace("{{BODY}}", BODY).replace("{{GROUP_PATH}}", GROUP_PATH).replace("{{GROUP}}", GROUP)

    if inline:
        css = re.sub(r'url\("\{\{ASSETS\}\}([^"]+)"\)',
                     lambda m: f'url("{asset_url("", m.group(1), True)}")', css)
    else:
        css = css.replace("{{ASSETS}}", base)

    left = re.findall(r"\{\{[A-Z_]+\}\}", css)
    if left:
        sys.exit(f"Nieuzupełnione znaczniki: {sorted(set(left))}")
    # Kubio/WordPress odrzuca CSS, w którym coś wygląda na znacznik HTML („<słowo”)
    tag = re.search(r"<\s*/?\s*[A-Za-z!]", css)
    if tag:
        sys.exit(f"Znak „<” wygląda na znacznik HTML (Kubio odrzuci plik): {css[tag.start():tag.start()+60]!r}")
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

    base = a.assets or f"https://fastly.jsdelivr.net/gh/{REPO}@{a.tag}/assets/notatki/"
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
