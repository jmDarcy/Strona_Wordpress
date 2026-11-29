# Image generator

Produces everything in `assets/notatki/`: illustrations (`art/*.webp`), hover
overlays, frames, initial boxes, glosses and the two maps. You only need this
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
* `generator.js` — crops/animations/frames/initials, the map and the glosses.
  Map positions are in `ELEV`, the 19 relations in `EDGES`.
* `outline.js` — replaces `<text>` in SVGs with glyph outlines, defined once
  and reused, so files stay small and need no web fonts.
* `fonts/` — the fonts used (all SIL Open Font License).

After regenerating: commit, create a new tag, run
`python3 build/build.py --tag <new-tag>`, re-paste the CSS.
