# Strona_Wordpress — Codex Illuminatus

Source for the redesign of https://jakubmikolajczak.pl, starting with the
lecture-notes index **/notatki/** (Phase I).

The site is WordPress + Kubio. Everything here works within what the editor
allows: pages, a Buttons block, labels, links, and the global CSS box.
No HTML blocks, no JavaScript, no plugins.

> **Agents and collaborators:** start with [`AGENTS.md`](AGENTS.md) — the style guide and working rules for the notes section.

## Quick start

| I want to… | Read / run |
|---|---|
| put Phase I on the site | `docs/wordpress-integration.md` |
| know which links and pages to fix or create | `docs/urls.md` |
| understand the three levels and Phase II plan | `docs/architecture.md` |
| see colours, type, relations, accessibility | `docs/design-system.md` |
| rebuild the CSS after a change | `python3 build/build.py` |
| preview offline | `python3 build/build.py --inline --out preview/codex-inline.css`, open `preview/notatki.html` |
| regenerate the images | `tools/README.md` |

## What goes where

```
config/        single source of truth (disciplines, relations)
css/           CSS sources with {{PLACEHOLDERS}}
build/         build.py — glues sources + config into dist/
dist/          codex-notatki.css → paste at the end of the WordPress global CSS
assets/        images + initial font, served by jsDelivr from a tag
tools/         image generator (not needed for normal updates)
preview/       offline copy of the live page for testing
docs/          documentation
```

**Remember:** pushing to GitHub does not change the website. The CSS is pasted
by hand; the images are fetched by visitors' browsers from jsDelivr, which reads
this repository only if it is **public** and only at a fixed version
(a tag or a commit hash). See `docs/wordpress-integration.md`.

## Adding a discipline or subcategory

* **New subcategory** (Level II, from Phase II on): create the page under its
  discipline, add a button with its label and link. Nothing else.
* **Interactive map:** a second Buttons block with the same links ending in
  `#mapa` (see `docs/urls.md`).
* **New discipline** (Level I): add a button on /notatki/ — it immediately
  shows as a neutral brass plate. To give it its own look, add an entry to
  `config/disciplines.json`, generate its images, tag, rebuild, re-paste.
