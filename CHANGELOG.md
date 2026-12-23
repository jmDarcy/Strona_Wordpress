# Changelog

## v9 — 2026-12-23 · Front page

* `css/pages/home.css` (inserted by `build/home.py`): the twisting Sierpiński
  pentagon in the passion-card colours, `#0e0f11`, Cinzel, brass plates.
  Images: `assets/glowna/`, generator `site/strona-glowna/fraktal.py`.
* `site/podstrony/`: sources of the About me, CV, Get in touch, Academic
  projects blocks and the shared menu; previous versions in `kopie-…/`.
* v8: text size and font on Research can be set in the Kubio panel.

## v5.6 — 2026-12-23 · Research page

* `css/pages/research.css`: a formal, text-only page. Section names in the
  margin, one narrow column, Cinzel and thin brass rules, STIX Two Text for
  reading; no figures (owner's choice), cards or moving background.
* Page content: stochastic modelling is the first area, “Links: To be added”
  removed, new last section “CV and contact”.

## v5.5 — 2026-12-23 · the cornerstone's lettering

* “Formalizacja ◆ L∃∀N” in Cormorant italic and Cinzel, between tapering brass
  rules; ∃ and ∀ are Cinzel's own E and A turned by 180° (`outline.js`).

## v5.4 — 2026-12-22 · Lean 4

* Map: the cornerstone is labelled “formalizacja · Lean 4”.
  Its button is recognised by `lean4` or `lean-4`.
* New page (sketch) `/informatyka-i-logika/lean-4-proof-assistant/`, same blocks
  as *Logika matematyczna i teoria mnogości*.
* Level III on phones: the opening lines wrap, so the page no longer grows
  wider than the screen.

## v5.3 — 2026-12-22 · no boxes on the map; chapters without subjects

* Map: no dark boxes behind the names. The lines fade out before the letters
  (soft mask in the still images, clip in the animated overlays); the veil on
  hover is a still picture with soft edges (`map/veil.svg`), not part of the
  animated overlay.
* Level II: a chapter whose Buttons block is still empty shows the full layout
  with one field “w przygotowaniu”.

## v5.2 — 2026-12-22 · after the first look

* Map: the centre (`stoch`) has the usual size; it keeps a gold rim with an
  engraved scale.
* Nauki o człowieku: turquoise and terracotta instead of rose and plum, which
  were too close to the new magenta. Plate, frame, initial, hover, map, chapter.

## v5.1 — 2026-12-22 · § II.3 Procesy i analiza stochastyczna

* Thirteenth discipline `stoch`, *Liber motus incerti*: magenta, ember and gold.
  Plate: dX = (X − X³)dt + σdW with its computed density and simulated paths;
  hover: the front of time, a stopping time τ, Itô's formula. Chapter page:
  reflection principle, six sigils, Brownian-bridge background.
* Map: `stoch` is the hub, with eight new relations. Nothing was removed.
  Probabilistyka and Układy dynamiczne moved outwards; algebra → ml goes around
  Układy dynamiczne; names and book captions sit on a dark backing.
* Ekonomia i ekonometria: absinthe green and copper (its ochre was too close to
  Lingwistyka's saffron).
* Lighter: sparks are gradients instead of blurred shapes, `life.svg` is inlined
  and moves on its own layer.
* `site/global-css.css`: the whole global CSS box as pasted into WordPress,
  including the font and background repair outside the Codex block.

## v5.0 (in test) — Level III · Lectiones

* New `css/codex/lectio.css`: one Kubio column cut into framed boxes at each
  divider; box titles numbered, glosses, material types from link fragments,
  solutions joined to their task, “wkrótce” state, phone layout.
* `build/build.py`: Level III scope and per-discipline colours for child pages.
* Tested live (in a private browser tab only) on `/logika-matematyczna/`.

## v4.2 — 2026-12-05 · § III.1 in violet

* Matematyka finansowa i aktuarialna gets its own palette, *Purpura
  kancelaryjna*: lavender ink `#c9a9f0` on chancery night `#100b18` (royal
  purple, seal violet, old brass). Its gold-on-brown was nearly the same as
  Ekonomia's. Applied on both levels: plate art, frame, ring, initial, hover,
  map medallion and relations, and the chapter page.
* New subject graphics for the finance chapter (instead of guilloché
  rosettes): bond cash flows, CRR binomial tree, a Cramér–Lundberg surplus
  path, a run-off triangle, l(x) with d(x) (Gompertz–Makeham), a
  Nelson–Siegel yield curve.

## v4.1 — 2026-12-05 · Level II after the first look

* Running head without “Codex Illuminatus”: “Notatki · Liber … · …”.
* Frontispiece caption and formula much larger (22 px / 17 px in a 640 × 600
  image), labels inside the drawings ×1.3; the incipit is 600 px tall.
* Quotation between brass „ and ” (no red, closing mark added); both marks
  are the size of the quotation text (v4.2.1).
* Subject cards: no ornamental initial (only the chapter title keeps one).
* Course labels only: `#kurs-uw`, `#kurs-sgh` (project/seminar labels removed).
* Every card is a separate object: the sheet mode (`arkusz`) is gone;
  Finanse, Informatyka and Probabilistyka now use separate cards with gutters.

## v4 — 2026-12-05 · Level II: Capitulum

* Twelve discipline pages share one grammar: running head (the Kubio page title
  shrunk to a strip, with “← Spis ksiąg”), **incipit** (verso: a new computed
  frontispiece with “Fig.” caption and formula; recto: §, illuminated initial,
  title, epithet; the page's quotation as a rubricated lemma), **tabula rerum**
  (one button = one subject card with the label's own initial, a sigil from the
  discipline's family, an optional rubric) and **explicit** (what the discipline
  rests on and leads to, from `config/relations.json`).
* Rubrics by link fragment: `#kurs`, `#kurs-uw` (Kurs · Uniwersytet Warszawski),
  `#kurs-sgh` (Kurs · Warsaw School of Economics), `#projekt`, `#seminarium`, `#zbior`.
* Catalogue modes per discipline: folia, arkusz (sheet), nurt (offset columns),
  rejestr (index rows); 13+ subjects switch to three columns.
* New: `css/codex/chapter.css` (CSS nesting), `tools/assets/chapters.py` +
  `chapters_math.py`, `assets/notatki/l2/`, `config → poziom2`, `rubryki`,
  `config/subjects.json`, `preview/chapter.html`.

## v3.1 — 2026-12-05 · author's note as a colophon

* The note under the plates is styled as a manuscript colophon: “EXPLICIT ·
  NOTA AUTORA” heading, double brass rules, a rubricated first letter,
  centred italic text and a signed ending (`css/pages/notes-colophon.css`).

## v3 — 2026-12-05 · two pillar buckets

* **§ IV.2 Fizyka i nauki przyrodnicze** (*Liber naturae*): a ripple tank behind
  a double slit; hover: plane waves pass the slits, wavelets interfere, single
  photons land one by one and build the fringes.
* **§ V.2 Nauki o człowieku** (*Liber hominis*): a sociogram, a questionnaire
  item and IRT curves; hover: an idea spreads through the network, the
  questionnaire is answered, the curves light up, Stroop words flash.
* Books renamed: **Liber IV · Philosophia naturalis** (Filozofia, Fizyka) and
  **Liber V · Homo loquens** (Lingwistyka § V.1, Nauki o człowieku).
* Map: two medallions per pillar, eight new relations, same-pillar links bow
  outward, concept labels kept inside the map; phone map has five books.

## v2.4 — 2026-11-29

* Legend under the map removed (the connection colours stay as they were).
* Lean 4 overlay: the typed proof, its cursor and “✓ no goals” are centred in
  the caption box (they still used the narrower map's coordinates).

## v2.3 — 2026-11-29 · cleaner map

* Map broader again (1640 × 900, up to 1600 px on screen); pillars moved out.
* Philosophy's and linguistics' relations are routed curves that avoid
  medallions, labels, book captions and the arch; all relations have a dark
  casing, so they no longer merge with the architecture's lines.
* Legend in Polish as *połączenia*: fundamentalne, teoria → zastosowanie,
  metodologiczne, obliczeniowe, epistemologiczne.
* Subtitle under “MAPA ZALEŻNOŚCI” removed.

## v2.2 — 2026-11-29 · the cornerstone is a link

* ⊢ *formalizacja: kamień węgielny* is now an 11th map node, linked to
  `/notatki/informatyka-i-logika/lean4-proof-assistant/`. Hover: red rays run
  from the keystone up into every discipline and a Lean proof is typed and
  checked in the caption (“✓ no goals”). The keystone breathes at rest and is
  also on the phone map.

## v2.1 — 2026-11-29 · broader map

* Map drawn at 1500 × 900 and shown up to 1440 px wide; labels never collide.
* A Buttons block with any `#mapa` link is never styled as plates.

## v2 — 2026-11-29 · interactive map, smaller and livelier plates

* **Interactive map.** Built from a second Buttons block whose links end in
  `#mapa`: every button becomes an invisible hit area over its medallion.
  Hover/focus dims the rest, makes that discipline's relations flow with their
  concepts on labels, and the caption says what it rests on and leads to.
  Sparks travel along all relations at rest. Works on any page; until the
  block exists, a static map stays above the plates.
* **Plates about 40 % smaller** (≈ 1120 × 400 px instead of 1240 × 700),
  landscape illustrations re-cropped from the original motifs.
* **No more “Powiązania” gloss** on plates — relations live only on the map.
* **Much richer hover animation** on every plate (see `docs/design-system.md`),
  a comet around the frame, a slow zoom, a glowing initial. On touch screens
  the animation plays while the plate is visible. Reduced motion: all off.
* Maths symbols in SVGs fall back to DejaVu glyphs (no missing characters).
* Images are served by commit hash (no tag needed).

## notatki-v1 — 2026-11-29 · Phase I (Level I, /notatki/)

* Ten discipline plates built from the existing Kubio Buttons block, no HTML
  changes: frame, illustration, hover animation, initial, numeral, epithet,
  gloss of relations, “Otwórz rozdział →”.
* “Dynamika” renamed **Układy dynamiczne** everywhere (map, glosses, headings).
* New relationship map: an architectural elevation (four books, side pillars,
  ⊢ cornerstone), 19 curated relations in five line styles; separate stacked
  map for phones.
* Book headings *Liber I–IV* above the first plate of each book.
* Phone layout via container queries; reduced-motion support; no JavaScript.
* Scope: only the page whose canonical URL ends in `/notatki/`.
* Checked on the live page by injecting the CSS in a browser (desktop 1024 px
  and phone 375 px): no horizontal overflow, legacy styles overridden, Kubio's
  `0 15px` button padding neutralised.
* Informatyka's text accent lightened to `#e0624a` for contrast.
* Known: links on the live page still point to mostly non-existent pages —
  see `docs/urls.md`.
