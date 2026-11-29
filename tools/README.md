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

After regenerating: commit and push, then run
`python3 build/build.py --ref <commit-hash-or-tag>` and re-paste the CSS.
