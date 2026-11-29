# Changelog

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
