# Image generator

Produces everything in `assets/notatki/`: illustrations (`art/*.webp`), hover
overlays, frame comets, frames, initial boxes and the map (base, sparks,
ten focus overlays, phone version, node positions). You only need this
when the artwork, the relations or the discipline list change.

Requirements: Python 3 with `playwright` (`pip install playwright`,
`playwright install chromium`), Node.js 18+.

```bash
cd tools/assets
npm install                 # opentype.js, converts SVG text to outlines
python3 make_fontcss.py     # embeds fonts/ for the generator (creates fontcss.js)
python3 build_assets.py     # writes ../../assets/notatki/
```

Files:

* `data.js` — disciplines, palettes, subcategories (mirrors `config/`).
* `portals.js` — the large illustration for each discipline.
* `generator.js` — frames, initials, the base map drawing; `BUILD()` lists
  every output file. Map positions are in `ELEV`, the 19 relations in `EDGES`.
* `plates.js` — illustration crops (`CROP`) and the hover animation of each
  plate (`RICH`), plus the frame comet.
* `mapi.js` — the interactive map: base with caption, sparks, focus overlays,
  node boxes for the CSS.
* `outline.js` — replaces `<text>` in SVGs with glyph outlines, defined once
  and reused, so files stay small and need no web fonts.
* `fonts/` — the fonts used (SIL Open Font License; DejaVu fonts under the
  Bitstream Vera / DejaVu licence — used only for maths symbols).

## Level II images (`chapters.py`)

```bash
pip install numpy pillow    # once
cd tools/assets && npm install && cd ../..
python3 tools/assets/chapters.py    # writes assets/notatki/l2/<id>/, then outlines text
```

* `chapters_math.py` — the mathematics: thirteen frontispieces, thirteen sigil
  families, thirteen page patterns. Everything computed, nothing hand-drawn.
* `chapters.py` — lays them out: `verso.svg` / `verso-anim.svg` (frontispiece +
  caption + formula, caption and formula from `config → poziom2`), `recto.svg`
  (§, initial, title, epithet), `sigils.svg` / `sigils-anim.svg` (one strip per
  discipline), `pattern.svg` (page background tile, already faint).
* `fonts/Cinzel-SemiBold.ttf` and `fonts/CormorantGaramond-MediumItalic.ttf` are
  static instances of the variable fonts (fontTools `instancer`), used for the
  chapter heads so outlined titles match the live Cinzel 600 / Cormorant 500.

After regenerating: commit and push, then run
`python3 build/build.py --ref <commit-hash-or-tag>` and re-paste the CSS.
