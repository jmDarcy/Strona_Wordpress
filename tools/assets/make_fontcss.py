#!/usr/bin/env python3
"""Tworzy fontcss.js (kroje osadzone jako data: URI) dla gen.html.
Potrzebne, bo SVG rysowane na <canvas> nie widzi zewnętrznych fontów."""
import base64, pathlib
HERE = pathlib.Path(__file__).resolve().parent
FONTS = HERE.parent / "fonts"
FACES = {"Cinzel": "Cinzel[wght].ttf", "CormI": "CormorantGaramond-Italic[wght].ttf",
         "Plex": "IBMPlexMono-Regular.ttf", "Fell": "IMFeENit28P.ttf", "Uncial": "UncialAntiqua-Regular.ttf"}
css = "".join("@font-face{font-family:'%s';src:url(data:font/ttf;base64,%s)}" %
              (n, base64.b64encode((FONTS / f).read_bytes()).decode()) for n, f in FACES.items())
css += (".pm{font:14px Plex}.pm2{font:20px Plex}.pf{font:italic 19px Fell}"
        ".pl{font:600 17px Cinzel;letter-spacing:.08em}.pu{font:26px Uncial}.pe{font:italic 28px CormI}")
(HERE / "fontcss.js").write_text('window.FONTCSS="%s";' % css)
print("fontcss.js:", len(css) // 1024, "KB")
