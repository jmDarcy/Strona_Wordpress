# AGENTS.md — Codex Illuminatus, the style of jakubmikolajczak.pl/notatki/

Read this before you touch anything in this repository. It is the single source
of truth for **what the lecture-notes section looks like, why, and how it is
built**. Details live in `docs/`, but everything you need to keep the style
consistent is here.

---

## 1. The idea in one paragraph

The notes are a **bound illuminated codex**. The index page `/notatki/` is its
table of contents: an **interactive map** drawn as an architectural elevation
(a building whose storeys are “books”), followed by **thirteen illuminated plates**,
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
Level I    /notatki/                              index: map + 13 plates + colophon   (built)
Level II   /notatki/<discipline>/                 one discipline: Capitulum chapter       (built)
Level III  /notatki/<discipline>/<subcategory>/   the notes themselves                   (later)
```

Each level is styled by **canonical URL** (WordPress prints
`<link rel="canonical">` on every page), never by page ID.

### The books and the thirteen disciplines

| Book | § | id | Discipline (Polish) | Epithet | Initial | Ground / accent |
|---|---|---|---|---|---|---|
| **Liber I · Fundamenta** | I.1 | `analiza` | Analiza | Liber continui | A | `#0c0f1a` / `#d9b25f` |
| | I.2 | `algebra` | Algebra i geometria | Liber symmetriae | A | `#0b1412` / `#d9b25f` |
| | I.3 | `informatyka` | Informatyka i logika | Liber calculi | I | `#101113` / `#e0624a` |
| **Liber II · Mutatio et casus** | II.1 | `prob` | Probabilistyka i statystyka | Liber fortunae | P | `#0d0e1a` / `#cfd4dc` |
| | II.2 | `dyn` | Równania różniczkowe i układy dynamiczne (map: *Układy dynamiczne*) | Liber fluxionum | R | `#0a1218` / `#e3d7b8` |
| | II.3 | `stoch` | Procesy i analiza stochastyczna | Liber motus incerti | P | `#130812` / `#f25cc8` |
| **Liber III · Usus** | III.1 | `fin` | Matematyka finansowa i aktuarialna | Liber fati et pretii | M | `#100b18` / `#c9a9f0` |
| | III.2 | `econ` | Ekonomia i ekonometria | Liber aequilibrii | E | `#0e120a` / `#cdd957` |
| | III.3 | `ml` | Machine Learning i Data Science | Liber repraesentationis | M | `#0b0d10` / `#4fe3a0` |
| **Liber IV · Philosophia naturalis** (left pillar) | IV.1 | `filozofia` | Filozofia | Liber quaestionum | F | `#140b0e` / `#c8a45a` |
| | IV.2 | `fizyka` | Fizyka i nauki przyrodnicze | Liber naturae | F | `#070d16` / `#8fd3ff` |
| **Liber V · Homo loquens** (right pillar) | V.1 | `lingwistyka` | Lingwistyka i modele językowe | Liber sermonis | L | `#15120f` / `#e2a93b` |
| | V.2 | `czlowiek` | Nauki o człowieku | Liber hominis | N | `#081315` / `#35c5cd` |

Full palettes (ground, ink, accent, c1…c4, swatch names) are in
`config/disciplines.json` and `tools/assets/data.js`. Rules of thumb:
- one ground tint + one accent per discipline; brass frame is common to all;
- accent text must reach ≥ 4.5 : 1 on its ground (that is why Informatyka's text
  accent is `#e0624a` while its artwork keeps rubric red `#c4452f`);
- the thirteen accents must stay distinguishable from each other.

Map vocabulary: Fundamenta at the base, applications (Usus) at the top, the two
pillars on the sides, the **cornerstone ⊢ “formalizacja”** at the foot, linked to
`/notatki/informatyka-i-logika/lean-4-proof-assistant/` (Lean 4 is a transversal
layer, not a category). `stoch` is the **hub**: the centre of the map, the same size
as the others but with a gold rim and an engraved scale, because stochastic analysis is the owner's main field.

With `stoch` added (22 Dec 2026) the owner decided the top-level set is **complete**;
Ekonomia i ekonometria stays one discipline. New topics go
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
  medallions, names, book captions and the arch; every relation cuts a small gap in the architecture; lines fade out around names (no boxes).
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
  {{MAP}} {{MAP_PATH}} {{ASSETS}} {{BOOK_STARTS}} {{MAP_PRELOAD}}`; Level II:
  `{{L2}} {{L2_GROUP}} {{L2_ITEM}} {{L2_PATH}} {{L2_BACK_PATH}} {{L2_MODE_*}}`);
  `build/build.py` fills them, appends per-discipline token blocks from config and
  map node/focus rules, and writes `dist/codex-notatki.css`. Never hand-edit `dist/`.

## 7. Repository map

```
AGENTS.md                 this file
config/disciplines.json   disciplines: names, §, epithets, colours, link fragments, files, books, map/keystone
config/relations.json     the 27 relations (type + concept)
config/subjects.json      optional per-subject sigils on Level II (empty by default)
css/codex/tokens.css      global tokens + initial font face
css/codex/plate.css       the plate component
css/pages/notes-index.css Level I layout, book headings, static-map fallback
css/pages/map.css         the interactive map
css/pages/notes-colophon.css the author's note
css/pages/research.css    the Research page (formal, text only; the file header says which Kubio blocks it expects)
css/codex/chapter.css     Level II (Capitulum): running head, incipit, lemma, catalogue, explicit
css/disciplines/<id>.css  optional per-discipline overrides
css/legacy/               snapshot of the old global CSS (reference only)
build/build.py            assembles dist/ (Python stdlib)
dist/codex-notatki.css    what the owner pastes into WordPress
assets/notatki/           art, hover, ring, frame, initial, map/*, fonts — served by jsDelivr
tools/assets/             generator: data.js, portals.js (motifs), generator.js (frames, initials),
                          plates.js + plates3.js (crops + hover animations), mapi.js (map), outline.js;
                          chapters.py + chapters_math.py (Level II: verso, recto, sigils, patterns)
preview/notatki.html      offline copy of the live page structure for testing
preview/chapter.html      offline Level II page (?d=<id>&n=<count>&q=0&back=0)
docs/                     architecture, design system, URLs, WordPress integration
```

## 8. Workflow and deployment

1. Edit sources (`css/`, `config/`, or `tools/assets/*.js`).
2. If images change: `cd tools/assets && npm install && python3 make_fontcss.py &&
   python3 build_assets.py` → copy into `assets/notatki/`; Level II images:
   `python3 tools/assets/chapters.py` (writes `assets/notatki/l2/`). Commit, **push**.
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

- **A subject (Level II):** a button with label and link on the discipline page
  (optionally ending in a rubric fragment such as `#kurs-sgh`), later its own page
  under the discipline. No CSS change.
- **A discipline (rare, ask first):** config entry, motif + layers (`portals.js` or a
  new `plates*.js`), `TILES`, `CROP`, `RICH` hover, map position (`EL` in `mapi.js`),
  `NAME_LINES`, relations in `EDGES` (generator.js) and `config/relations.json`,
  phone map row, then regenerate, build, document.

## 10. Level II — Capitulum (built, Dec 2026)

The owner chose **Capitulum** (concept A of four; design canvas “Codex Illuminatus —
rozdziały II poziomu”, written proposal “Codex Illuminatus — Level II design
proposal”). Every discipline page has the same four zones in the same order; a
discipline changes their contents, never their order or navigation.

1. **Running head** — the Kubio page title (hero `h1`) shrunk to a strip:
   “Notatki · Liber III · Usus · ” + the real title (owner: no “Codex Illuminatus” there). The hero
   keeps the page's one `h1` for screen readers.
2. **Incipit** — a framed spread drawn on `.wp-block-post-content` (a CSS grid):
   `::before` = *verso* (`l2/<id>/verso-anim.svg`, 640 × 600: a new, computed
   frontispiece + “Fig.” caption 22 px + formula 17 px — owner asked for readable
   sizes; labels inside the drawing are enlarged ×1.3), `::after` = *recto* (`l2/<id>/recto.svg`: § line,
   framed initial, title, epithet, ◆ rule — all outlined text). The owner's Text
   block (its own section, before the catalogue) becomes the *lemma*: 1st
   paragraph = quotation between brass „ and ” marks, 2nd = attribution. No Text block → still complete.
3. **Tabula rerum** — the Buttons block; one button = one subject card
   (590 × ≥162 px, 2 columns with gutters — every card a separate object, never one
   sheet cut into cells; ≥ 13 subjects → 3 columns automatically). Card: plain
   title (no ornamental initial — only the chapter title has one), sigil from the discipline's family
   (`l2/<id>/sigils.svg`, a strip; variant by `:nth-child(Nn+k)` — by position, not
   by name, because names cluster on initial letters), rubric in the foot,
   “Otwórz →”. Hover/focus: animated twin `sigils-anim.svg`.
4. **Explicit** — “◆ Explicit Liber … ◆” + “Opiera się na … / Prowadzi do …” from
   `config/relations.json` (owner decision: keep it).

Owner decisions: no numbering, no progress, no implied order; course labels
only (link fragments `#kurs-uw` → “Kurs · Uniwersytet Warszawski”, `#kurs-sgh`
→ “Kurs · Warsaw School of Economics” — English on purpose; no project/seminar
labels; list in `config/disciplines.json → rubryki`);
the optional “← Spis ksiąg” button is kept (its own section, one button linking
to `/notatki/`; CSS lifts it into the running head).

Per discipline (`config/disciplines.json → poziom2`): `slug` (page address),
`tryb` = catalogue mode `folia` | `nurt` | `rejestr` (the former `arkusz`
sheet was dropped: the owner wants separate cards), `obramowanie`
(card border style), `ornament` (`epsilon`, `obrys`, `tasma`, `kratka`, `mieta`
or null), `podpis` + `wzor` (frontispiece caption and formula). Optional
per-subject sigils: `config/subjects.json`. Scope: canonical link ending in
`/<slug>/` (works before and after the page is moved under Notatki; Level III
pages end in their own slug). Generator: `tools/assets/chapters.py` +
`chapters_math.py` (numpy, Pillow) → `assets/notatki/l2/`, then `outline.js`.
CSS: `css/codex/chapter.css`, written with **CSS nesting** under one scope
(otherwise every rule repeats the thirteen-page `:is()` and the file triples).
Preview: `preview/chapter.html?d=<id>&n=<count>&q=0&back=0`.

Maths standard as on Level I: every frontispiece and sigil is computed
(Fourier/Gibbs, Fano plane, natural deduction + Lean term, Irwin–Hall CLT,
Lorenz RK4, Gompertz–Makeham, cobweb, GD vs heavy ball, square of opposition,
Kepler's equation, CFG tree, forgetting curve; conformal maps, star polygons,
ECA rules, densities, linear phase portraits, actuarial instruments (bond cash flows, CRR tree,
Cramér–Lundberg surplus, run-off triangle, l(x)/d(x), Nelson–Siegel), 2×2 best responses,
activations, logic diagrams, Lissajous, Catalan bracketings, small graphs).

## 10b. Level III — Lectiones (in test, Dec 2026)

Final pages (a course, a topic, or a chronological collection of materials).
The owner builds them in ONE Kubio column, as before; no HTML column (the old
“Marginalia arcana” were dropped by the owner). CSS (`css/codex/lectio.css`):

* **Divider = cut.** The column gets one brass frame; each divider paints a strip
  of page ground across it, so the column reads as separate boxes. First/last/double
  dividers are hidden. Never ask the owner for one Kubio column per box.
* **First Text block after a divider = box title**, numbered I, II, … by a counter;
  caption “Lectio” only when the next block is a `#wyklad` link.
  **Any other Text block in the box = gloss** (“¶ Glossa”, italic) — not detected
  by italics, which Kubio stores as a class, not `<em>`.
* **Links: type from the end of the address** — `#wyklad` (full width),
  `#lista`/`#test` (left) + `#lista-rozw`/`#test-rozw` (right, joined “Clavis”),
  `ankiweb.net` → Memoria, `github.io` → Machina, other `.pdf` → “Folium · PDF”.
  Marker only (`#test-rozw`), empty or missing address → “wkrótce”. Icons off.
* Scope by address AND content (`{{L3}}`: canonical under `/notatki/` — but not `/notatki/` itself —
  and a divider followed by a Text block in the post content; Research and Academic projects
  have the same block pattern and must stay untouched), colours by address: under `/<discipline-slug>/…` the page takes that
  chapter's ground/accent/ink (`l3_block` in `build/build.py`); defaults via `:where()`.
* `:has()` cannot be nested in `:has()` — keep `{{L3_MARK}}` flat.
* **Incipit** (the Kubio section above the boxes, no divider): roles by position —
  3 Text blocks = Latin line (then a ◆ rule) · quote (brass „ ”) · author; 2 = quote · author.
  Overrides the legacy quote style. **Legend** = `assets/notatki/l3/legend*.svg`
  (`tools/assets/legend.js`, outlined text) above the sheet; **explicit** below it:
  “◆ Explicit · ‹discipline› ◆” (`--l3-exp`, from config). The page's own title is
  not readable from CSS.
* Assets are served from **fastly.jsdelivr.net** (cdn.jsdelivr.net failed outright on
  the owner's network on 12 Dec 2026). Pages must be children of their discipline page
  for the colours (`/notatki/‹discipline›/‹page›/`).

## 11. Don'ts

- Don't add a legend back to the map, re-add “Powiązania” glosses to plates, or
  enlarge plates beyond ~400 px height — all were explicit owner decisions.
- Don't use page IDs, Kubio `style-local-*` classes or section IDs as selectors.
- Don't put text in SVGs as live `<text>` with web fonts; outline it.
- Don't ship animation that is not tied to real content of the discipline.
- Don't commit secrets; don't push without the owner asking; don't edit the live site.
