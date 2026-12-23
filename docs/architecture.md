# Architecture — three levels

```
Level I    /notatki/                              the Codex: 10 discipline plates + map
Level II   /notatki/<discipline>/                 one discipline: its subcategories
Level III  /notatki/<discipline>/<subcategory>/   the notes themselves
```

Everything is built from things you can make in Kubio: **pages, a Buttons
block, button labels and links**. CSS reads those and draws the rest. No HTML
blocks, no JavaScript, no plugins.

## How CSS knows where it is

WordPress prints a canonical link on every page:
`<link rel="canonical" href="https://jakubmikolajczak.pl/notatki/analiza/">`.
CSS can test it with `html:has(link[rel="canonical"][href…])`, so every level is
scoped by **address**, not by page ID. Moving or recreating a page does not
break the styling as long as its address stays the same.

| Level | Scope selector | Matches |
|---|---|---|
| I | `[href$="/notatki/" i]` | only the index |
| II | `[href$="/analiza/" i]` | only the Analiza page (at `/notatki/analiza/` or still at `/analiza/`) |
| III | `[href*="/notatki/analiza/" i]:not([href$="/notatki/analiza/" i])` | every page under Analiza |

## Level I (done in Phase I)

* One Buttons block, ten buttons, nothing else needed.
* Each button becomes a large plate. Discipline identity (colours, initial,
  numeral, epithet, illustration, hover animation, frame) comes from
  `config/disciplines.json` through tokens (`--p-…` custom properties).
* A button the CSS does not recognise still gets a neutral brass plate, so
  adding an 11th discipline never looks broken — it just looks plain until it
  gets its own entry in the config and its images.
* Book headings (*Liber I · Fundamenta* …) appear above the first plate of
  each book.

### The interactive map

* A **second Buttons block** whose links end in `#mapa` (see `docs/urls.md`).
  CSS turns that block into the map: the background is `map/base.svg` (plus
  `map/life.svg`, sparks travelling along the relations), and every button
  becomes an invisible hit area over its medallion — positions come from
  `map/nodes.json`, written by the generator.
* Hovering a medallion (or reaching it with Tab) swaps in
  `map/focus/<id>.svg`: everything else dims, that discipline's relations
  light up and flow from foundation to application, each with its concept
  on a label, and the caption below says what it rests on and what it leads to.
  Clicking opens the discipline.
* The map CSS is not tied to `/notatki/`: the block works on any page, so the
  map can later move to a page of its own.
* While no `#mapa` block exists on /notatki/, a static map stands above the
  plates as before — nothing breaks in between.
* Phones get the vertical map (`map/mobile.svg`); nodes are plain links there.

## Level II (Phase II — built: Capitulum)

Every discipline page = running head · incipit (verso frontispiece + recto head
+ lemma) · tabula rerum (Buttons block) · explicit. Details, decisions and the
file list: `AGENTS.md` §10. In short:

* **Scope:** canonical link ending in `/<slug>/` (`config → poziom2.slug`).
  Unlike the earlier plan this is *not* `/notatki/<slug>/`, so a page that still
  lives at the top level (as several do in Dec 2026) is styled too; Level III
  pages end in their own slug and stay out.
* **Layout:** `.wp-block-post-content` becomes a grid; its `::before`/`::after`
  draw verso and recto, the quotation section is placed in the lemma cell, the
  catalogue section spans below, a one-button “Spis ksiąg” section is lifted
  into the running head.
* **Cards:** separate cards with gutters, plain title, sigil strip chosen by
  `:nth-child`, course label from a link fragment (`#kurs-uw`, `#kurs-sgh`),
  three modes per discipline (`folia`, `nurt`, `rejestr`), dense 3-column mode from 13.
* **Images:** `tools/assets/chapters.py` → `assets/notatki/l2/<id>/`.

## Level III (Phase III — later)

Notes pages inherit the discipline palette (from step 3) and get only reading
typography: measure, headings, formulas, figures, a small breadcrumb-style
header in the discipline's colour. No per-page work.

## Source layout

```
config/disciplines.json   names, numerals, initials, epithets, colours, link fragments, image paths
config/relations.json     the 19 relations on the map (type + concept)
css/codex/tokens.css      shared colours, fonts, the initial font face
css/codex/plate.css       the plate component (generic, driven by tokens)
css/pages/notes-index.css Level I page layout, book headings, static map fallback
css/pages/map.css         the interactive map (any page with a #mapa Buttons block)
css/disciplines/<id>.css  optional hand-made tweaks per discipline
css/legacy/…              snapshot of the existing global CSS (reference only)
build/build.py            assembles dist/codex-notatki.css (Python, no dependencies)
dist/codex-notatki.css    the file you paste into WordPress
assets/notatki/…          images and font served by jsDelivr
tools/assets/…            generator for those images (headless Chrome + Node)
preview/notatki.html      offline copy of the page for testing
css/codex/chapter.css     Level II (Capitulum)
tools/assets/chapters.py  Level II images (frontispieces, chapter heads, sigils, patterns)
preview/chapter.html      offline Level II page
```

## Why the CSS looks the way it does

* `body:not(#_):not(#_)` adds weight so the new rules win over older rules in
  the global CSS (which use one `:not(#_)`), without touching those rules.
* `:has()` cannot be nested inside `:has()`. Ancestor rules therefore use a
  plain path (`{{GROUP_PATH}}`), and only the group itself uses `:has()`.
* Pseudo-elements are allocated once per plate: book heading, numeral,
  illustration layer, call-to-action, initial, epithet. This is why the
  plate needs no extra HTML.
* `content: "…" / ""` gives decorative generated text an empty accessible name,
  so screen readers read only the button label.
* `content-visibility: auto` lets the browser skip rendering plates that are
  off-screen.
