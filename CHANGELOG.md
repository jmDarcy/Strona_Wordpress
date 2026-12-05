# Changelog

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
