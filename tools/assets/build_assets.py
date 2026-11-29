#!/usr/bin/env python3
"""Generuje wszystkie obrazy płyt i mapy do assets/notatki/.

Wymaga: Python 3 + playwright (pip install playwright; playwright install chromium),
        Node.js + opentype.js (npm install w tym katalogu).
Użycie (z katalogu głównego repozytorium):
    python3 tools/assets/build_assets.py            # → assets/notatki/
    python3 tools/assets/build_assets.py /inny/katalog
"""
import asyncio, base64, os, sys, subprocess, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
OUT = sys.argv[1] if len(sys.argv) > 1 else str(HERE.parent.parent / "assets" / "notatki")
CHROME = os.environ.get("CHROME")  # opcjonalnie: ścieżka do Chrome; domyślnie Chromium z playwright

async def main():
    if not (HERE / "fontcss.js").exists():
        subprocess.run([sys.executable, str(HERE / "make_fontcss.py")], check=True)
    async with async_playwright() as p:
        kw = {"args": ["--allow-file-access-from-files"]}
        if CHROME: kw["executable_path"] = CHROME
        b = await p.chromium.launch(**kw)
        pg = await b.new_page()
        pg.on("pageerror", lambda e: print("ERR", e))
        await pg.goto((HERE / "gen.html").as_uri()); await pg.wait_for_timeout(1500)
        files = await pg.evaluate("BUILD()")
        for k, v in files.items():
            path = os.path.join(OUT, k); os.makedirs(os.path.dirname(path), exist_ok=True)
            if v.startswith("data:image/webp;base64,"):
                open(path, "wb").write(base64.b64decode(v.split(",", 1)[1]))
            else:
                open(path, "w").write(v)
        await b.close()
    print(len(files), "plików →", OUT)

asyncio.run(main())
# tekst w SVG → kontury (pliki nie potrzebują fontów w przeglądarce)
subprocess.run(["node", str(HERE / "outline.js"), OUT], check=True)
