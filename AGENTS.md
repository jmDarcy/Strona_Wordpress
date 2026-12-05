# AGENTS.md — Codex Illuminatus, the style of jakubmikolajczak.pl/notatki/

Read this before you touch anything in this repository. It is the single source
of truth for **what the lecture-notes section looks like, why, and how it is
built**. Details live in `docs/`, but everything you need to keep the style
consistent is here.

---

## 1. The idea in one paragraph

The notes are a **bound illuminated codex**. The index page `/notatki/` is its
table of contents: an **interactive map** drawn as an architectural elevation
(a building whose storeys are “books”), followed by **twelve illuminated plates**,
one per discipline, grouped under **book headings** (*Liber I … Liber V*), and
closed by a **colophon** (the author's note). Every discipline has its own
mathematically authentic illustration and its own hover animation; nothing is
generic decoration. The tone is: dark vellum, brass frames, gold and rubric red,
Latin book titles, Polish content, real mathematics drawn precisely.

## 2. Hard constraints (never break these)

1. **WordPress + Kubio.** The owner can only create pages, Buttons blocks,
   button labels and links, Text blocks, columns, upload media, and edit the
   **global CSS box**. No HTML blocks, no JavaScript, no plugins, no custom
   components. Everything visual is done by CSS reading the existing Kubio DOM.
2. **Do not overwrite or remove unrelated site styles.** All Codex CSS lives in
   one block in the global CSS, between `/* CODEX-NOTATKI:START */` and
   `/* CODEX-NOTATKI:END */`, generated from this repo. Rules are scoped (see §6).
3. **No JS, works without JS**, respects `prefers-reduced-motion`, keeps real
   links and real button text for accessibility.
4. **Minimal manual work for the owner:** adding something should mean
   “add a button with a label and a link”. Never require him to rearrange columns
   or paste per-page snippets if CSS can infer it.
5. **Committing does not deploy.** The CSS is pasted by hand; images are served
   by jsDelivr from this public repo at a fixed commit hash (§8).

## 3. Information architecture

```
Level I    /notatki/                              index: map + 12 plates + colophon   (built)
Level II   /notatki/<discipline>/                 one discipline: subcategory cards     (planned)
Level III  /notatki/<discipline>/<subcategory>/   the notes themselves                   (later)
```

Each level is styled by **canonical URL** (WordPress prints
`<link rel="canonical">` on every page), never by page ID.

### The books and the twelve disciplines

| Book | § | id | Discipline (Polish) | Epithet | Initial | Ground / accent |
|---|---|---|---|---|---|---|
| **Liber I · Fundamenta** | I.1 | `analiza` | Analiza | Liber continui | A | `#0c0f1a` / `#d9b25f` |
| | I.2 | `algebra` | Algebra i geometria | Liber symmetriae | A | `#0b1412` / `#d9b25f` |
| | I.3 | `informatyka` | Informatyka i logika | Liber calculi | I | `#101113` / `#e0624a` |
| **Liber II · Mutatio et casus** | II.1 | `prob` | Probabilistyka i statystyka | Liber fortunae | P | `#0d0e1a` / `#cfd4dc` |
| | II.2 | `dyn` | Równania różniczkowe i układy dynamiczne (map: *Układy dynamiczne*) | Liber fluxionum | R | `#0a1218` / `#e3d7b8` |
| **Liber III · Usus** | III.1 | `fin` | Matematyka finansowa i aktuarialna | Liber fati et pretii | M | `#120d0b` / `#c9a24a` |
| | III.2 | `econ` | Ekonomia i ekonometria | Liber aequilibrii | E | `#12100c` / `#d39a3a` |
| | III.3 | `ml` | Machine Learning i Data Science | Liber repraesentationis | M | `#0b0d10` / `#4fe3a0` |
| **Liber IV · Philosophia naturalis** (left pillar) | IV.1 | `filozofia` | Filozofia | Liber quaestionum | F | `#140b0e` / `#c8a45a` |
| | IV.2 | `fizyka` | Fizyka i nauki przyrodnicze | Liber naturae | F | `#070d16` / `#8fd3ff` |
| **Liber V · Homo loquens** (right pillar) | V.1 | `lingwistyka` | Lingwistyka i modele językowe | Liber sermonis | L | `#15120f` / `#e2a93b` |
| | V.2 | `czlowiek` | Nauki o człowieku | Liber hominis | N | `#150e14` / `#e8a0b8` |

Full palettes (ground, ink, accent, c1…c4, swatch names) are in
`config/disciplines.json` and `tools/assets/data.js`. Rules of thumb:
- one ground tint + one accent per discipline; brass frame is common to all;
- accent text must reach ≥ 4.5 : 1 on its ground (that is why Informatyka's text
  accent is `#e0624a` while its artwork keeps rubric red `#c4452f`);
- the twelve accents must stay distinguishable from each other.

Map vocabulary: Fundamenta at the base, applications (Usus) at the top, the two
pillars on the sides, the **cornerstone ⊢ “formalizacja”** at the foot, linked to
`/notatki/informatyka-i-logika/lean4-proof-assistant/` (Lean 4 is a transversal
layer, not a category).

The owner decided the top-level set is **complete for now**. New topics go
inside existing disciplines (game theory → Ekonomia, information theory →
Informatyka i logika). Do not propose new top-level disciplines unless asked.

## 4. Visual language

### Global tokens (`css/codex/tokens.css`)

| Token | Value | Use |
|---|---|---|
| `--cx-noc` | `#0b0c0e` | site background |
| `--cx-mosiadz` | `#b89b5e` | brass: every frame, rule and border |
| `--cx-mosiadz-jasny` | `#d9c08e` | light brass, default accent |
| `--cx-mosiadz-ciemny` | `#8a7350` | dark brass |
| `--cx-tusz` | `#ece6da` | ink (main text) |
| `--cx-tusz-cichy` | `#bdb6a9` | quiet ink (secondary text) |
| `--cx-rubryka` | `#c4452f` | rubric red: formalisation ⊢, first letters |
| muted label grey | `#8f887c` | book captions, signatures |

### Type

| Face | Role |
|---|---|
| **Cinzel** (600, letter-spaced, often uppercase) | titles, numerals `§ I.1`, book headings, calls to action, map names |
| **Codex Inicjal** = Cinzel Decorative (self-hosted `assets/notatki/fonts/`) | the illuminated initial on each plate |
| **Cormorant Garamond** italic | epithets, captions, prose, the colophon |
| **IBM Plex Mono** | formulas, small technical labels, signatures |
| Chakra Petch | only the ML title (the one modern voice) |
| IM Fell English, Uncial Antiqua | only inside specific illustrations (Filozofia, Lingwistyka) |

Text inside SVG images is **converted to outlines** (`tools/assets/outline.js`);
maths symbols missing from the brand fonts fall back to DejaVu glyphs. Images
never depend on web fonts.

### Ornament and wording
- Brass double rules (`3px double #b89b5e`), thin inner outlines (`outline-offset`),
  small diamonds ◆, Roman numerals, Latin titles. No emoji, no gradient washes,
  no drop-shadow glitz beyond the existing plate shadow.
- Labels in Polish, book and epithet titles in Latin. The map's relation types are
  called **powiązania** (never “połączenia”): *fundamentalne · teoria → zastosowanie ·
  metodologiczne · obliczeniowe · epistemologiczne*. The map has **no legend**
  (owner's choice) — colours and line styles carry it:

| Type | Colour | Stroke |
|---|---|---|
| fund | `#d9c08e` | solid |
| appl | `#d98b52` | `12 4 2 4` |
| meth | `#8fb7c9` | `7 5` |
| comp | `#e0624a` | `1.5 4.5` |
| epi | `#b9a7d6` | solid curve |

## 5. Components on `/notatki/`

### 5.1 The plate (one Kubio button = one plate) — `css/codex/plate.css`
- ~1120 × 400 px on desktop (`min(1120px, 100vw - 32px)` wide, min-height
  `clamp(340px, 36cqi, 410px)`); grid: text column 40 %, illustration right.
- Pseudo-elements are fully allocated, do not add more:
  `outer::before` book heading · `outer::after` § numeral · `a::before`
  illustration layer (+ hover overlay) · `a::after` “Otwórz rozdział →” ·
  `text::before` initial box · `text::after` Latin epithet.
- Layers: brass frame SVG (`frame/<id>.svg`), landscape WebP illustration
  (`art/<id>.webp`, 1100 × 651, cropped from a 1200 × 860 motif canvas),
  initial box (`initial/<id>.svg`, letter drawn by CSS).
- Hover / keyboard focus: discipline-specific animated SVG overlay
  (`hover/<id>.svg`, SMIL + CSS, same viewBox as the crop), a comet running round
  the frame (`ring/<id>.svg`), 3.5 % slow zoom, glowing initial. Touch screens
  (`hover: none`) play the animation at rest. Reduced motion: overlays and comet
  forced to `none` via `!important` on the custom properties.
- Phone (container query ≤ 640 px): illustration band on top (56 cqi), text below.
- An unknown button still gets a neutral brass plate — nothing ever looks broken.
- **Every animation shows real mathematics of that discipline** (contour integrals,
  D₆ orbits, a DFA run, random walks, phase flow, Lexis lifelines, tâtonnement,
  spiral classification, Porphyry's tree, a dependency parse, double-slit photons,
  social contagion and Stroop). Keep that standard for anything new.

### 5.2 Book headings — `css/pages/notes-index.css`
Two-line Cinzel heading (“Liber I / Fundamenta”) placed by `outer::before` on the
first plate of each book (`poczatek_ksiegi: true` in config). Plate order on the
page = button order in Kubio.

### 5.3 The interactive map — `css/pages/map.css`, `tools/assets/mapi.js`
- A **second Buttons block whose links end in `#mapa`**; each button becomes an
  invisible hit area over its medallion (positions from `assets/notatki/map/nodes.json`).
  Any Buttons block containing a `#mapa` link is the map and is never styled as plates.
- Drawing 1640 × 900, shown up to 1600 px wide; base `map/base.svg` + sparks
  `map/life.svg`; hover/focus swaps in `map/focus/<id>.svg` (veil, flowing relations,
  concept labels on pills, caption “opiera się na … / prowadzi do …”). The 13th node is
  the ⊢ cornerstone (`lean4` in the link) with a typed Lean proof.
- Relations from pillar disciplines are cubic curves chosen by an optimiser to avoid
  medallions, names, book captions and the arch; every relation has a dark casing.
  Same-pillar relations bow outward. Concept labels must stay inside the map.
- Phone (`max-width: 700px`): vertical five-book map `map/mobile.svg`
  (600 × 1520), nodes are plain links.
- If no `#mapa` block exists, a static map stands above the plates.

### 5.4 The colophon — `css/pages/notes-colophon.css`
The Text block in the first section after the plates (if it has no notes links)
becomes a manuscript colophon: “◆ EXPLICIT · NOTA AUTORA ◆”, double brass rules,
rubric-red first letter, centred Cormorant italic, signature
“◆ / Jakub Mikolajczak · MMXXVI”. Heading and signature come from CSS; the owner
edits only the text.

## 6. CSS engineering rules

- **Scope** every Level I rule with
  `html:has(link[rel="canonical"][href$="/notatki/" i])` (`{{SCOPE}}`).
  Map rules are scoped by the `#mapa` block only, so the map can move pages.
- **Specificity:** `body:not(#_):not(#_)` (`{{BODY}}`) beats the legacy global CSS,
  which uses a single `:not(#_)`. Do not edit legacy rules; override them.
- Identify disciplines by **case-insensitive link fragments** (`match` in config),
  chosen to work with both the current and the target URLs. Avoid fragments that
  could collide (`/fizyka` not `fizyka`, because of “metafizyka”).
- **`:has()` cannot be nested in `:has()`** — the whole rule is silently dropped.
  Ancestor rules use the flat `{{GROUP_PATH}}`; only the group itself uses `:has()`.
- Kubio quirks: button outers get `padding: 0 15px` (reset it); links need
  `box-sizing: border-box`; column inners are flex rows (set `display:block` when
  stacking pseudo-content); Kubio's `style-local-N` classes and section IDs are
  unstable — never target them.
- Decorative generated text uses `content: "…" / ""` (empty accessible name).
- Sources contain placeholders (`{{SCOPE}} {{BODY}} {{GROUP}} {{GROUP_PATH}}
  {{MAP}} {{MAP_PATH}} {{ASSETS}} {{BOOK_STARTS}} {{MAP_PRELOAD}}`);
  `build/build.py` fills them, appends per-discipline token blocks from config and
  map node/focus rules, and writes `dist/codex-notatki.css`. Never hand-edit `dist/`.

## 7. Repository map

```
AGENTS.md                 this file
config/disciplines.json   disciplines: names, §, epithets, colours, link fragments, files, books, map/keystone
config/relations.json     the 27 relations (type + concept)
css/codex/tokens.css      global tokens + initial font face
css/codex/plate.css       the plate component
css/pages/notes-index.css Level I layout, book headings, static-map fallback
css/pages/map.css         the interactive map
css/pages/notes-colophon.css the author's note
css/disciplines/<id>.css  optional per-discipline overrides
css/legacy/               snapshot of the old global CSS (reference only)
build/build.py            assembles dist/ (Python stdlib)
dist/codex-notatki.css    what the owner pastes into WordPress
assets/notatki/           art, hover, ring, frame, initial, map/*, fonts — served by jsDelivr
tools/assets/             generator: data.js, portals.js (motifs), generator.js (frames, initials),
                          plates.js + plates3.js (crops + hover animations), mapi.js (map), outline.js
preview/notatki.html      offline copy of the live page structure for testing
docs/                     architecture, design system, URLs, WordPress integration
```

## 8. Workflow and deployment

1. Edit sources (`css/`, `config/`, or `tools/assets/*.js`).
2. If images change: `cd tools/assets && npm install && python3 make_fontcss.py &&
   python3 build_assets.py` → copy into `assets/notatki/`, commit, **push**.
3. `python3 build/build.py --ref $(git rev-parse HEAD)` — the ref must be a commit
   that **exists on GitHub** (never an amended or unpushed hash); commit `dist/`, push.
4. Test offline: `python3 build/build.py --inline --out preview/codex-inline.css`
   and open `preview/notatki.html` (headless Chrome screenshots at 1440–1680 px and
   390 px, plus hover states).
5. The owner replaces the `CODEX-NOTATKI` block in the WordPress global CSS with
   `dist/codex-notatki.css`. Tell him exactly what to paste and which buttons/links
   (if any) to add; list links in `docs/urls.md`.
6. Before declaring done, verify on the live page if a browser is available:
   fetch the new dist from jsDelivr and swap it into the page's style in the
   browser only (never touch the site itself).

## 9. Adding things

- **A subcategory (Level II, from Phase II on):** a page under its discipline + a
  button with label and link. No CSS change.
- **A discipline (rare, ask first):** config entry, motif + layers (`portals.js` or a
  new `plates*.js`), `TILES`, `CROP`, `RICH` hover, map position (`EL` in `mapi.js`),
  `NAME_LINES`, relations in `EDGES` (generator.js) and `config/relations.json`,
  phone map row, then regenerate, build, document.

## 10. Level II — intermediate pages (in progress)

- Each discipline page gets **its own unique style**, inheriting the discipline's
  palette by canonical URL (`html:has(link[rel=canonical][href*="/notatki/<slug>/" i])`).
- Subcategory buttons are **about half the size of a plate**; the owner keeps one
  Buttons block in one column and CSS lays it out (grid, list, staircase…).
- First page: **Matematyka finansowa i aktuarialna**
  (`/notatki/matematyka-finansowa-i-aktuarialna/`). Three concepts are on the design
  canvas “Matematyka finansowa i aktuarialna — intermediate page concepts”:
  A *Arkusz kuponów* (bond-coupon sheet, 3 columns, recommended),
  B *Księga główna* (ledger rows), C *Diagram Lexisa* (lifeline staircase).
  The owner has not chosen yet — ask before building.
- Level III (notes pages): reading typography in the discipline's palette; later.

## 11. Don'ts

- Don't add a legend back to the map, re-add “Powiązania” glosses to plates, or
  enlarge plates beyond ~400 px height — all were explicit owner decisions.
- Don't use page IDs, Kubio `style-local-*` classes or section IDs as selectors.
- Don't put text in SVGs as live `<text>` with web fonts; outline it.
- Don't ship animation that is not tied to real content of the discipline.
- Don't commit secrets; don't push without the owner asking; don't edit the live site.
