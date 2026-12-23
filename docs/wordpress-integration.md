# Getting the design onto the website

**Committing to GitHub does not change the website.** WordPress never reads
this repository. Two separate things have to reach the site:

1. **The CSS** (`dist/codex-notatki.css`, ~48 KB of text). You paste it into
   the global CSS box by hand.
2. **The images and the initial font** (`assets/notatki/…`). The CSS points at
   them by URL, and visitors' browsers fetch them from **jsDelivr**, a free CDN
   that serves files straight from this public GitHub repository.

```
repo (GitHub, public) ──fixed version──► jsDelivr CDN ──images──┐
                                                                 ▼
dist/codex-notatki.css ──copy & paste──► Kubio global CSS ──► jakubmikolajczak.pl/notatki/
```

The “fixed version” is either a **tag** (`notatki-v1`) or a **commit hash**.
`build/build.py --ref <tag-or-hash>` writes it into every URL. A fixed version
never changes, so the CDN can cache it forever and later commits cannot break
the live page. (Since v2 the build uses the commit hash, so no tag is needed.)

## Updating to v4 (Level II discipline pages · Capitulum)

1. Replace the `CODEX-NOTATKI` block in the global CSS with the new
   `dist/codex-notatki.css`, exactly as below in “Replace the CSS block”. The
   index page `/notatki/` does not change.
2. Build the discipline pages as described in `docs/urls.md` → “Building a
   discipline page”. A page is styled as soon as its address ends in its
   discipline's slug (`/notatki/analiza/`, also an old top-level `/analiza/`).
3. Check one page in a private window: desktop and phone, hover over a few
   cards, press Tab to move through them.

The new CSS uses CSS nesting (all current browsers since 2023). A very old
browser simply shows the plain Kubio buttons.

## Updating to v2 (interactive map, smaller and livelier plates)

### 1. Replace the CSS block
1. Open `dist/codex-notatki.css` (on GitHub: open the file → *Raw* → select
   all → copy).
2. In WordPress, open the global CSS box. Find
   `/* CODEX-NOTATKI:START */` … `/* CODEX-NOTATKI:END */` and replace
   **everything between and including those two lines** with the new file.
3. Save.

At this point the plates are already the new ones, and the static map still
stands above them.

### 2. Add the interactive map (one more Buttons block)
1. Edit the Notatki page in Kubio.
2. Select the existing Buttons block with the ten disciplines → *Duplicate*.
3. Move the copy **above** the original (or into its own row above it — both
   work).
4. In the copy, edit each button's link: add `#mapa` at the end, e.g.
   `https://jakubmikolajczak.pl/notatki/analiza/#mapa`
   (the full list is in `docs/urls.md`). Labels can stay as they are — they
   are hidden on the map but read by screen readers.
5. Update the page.

As soon as one `#mapa` link exists on the page, the static map disappears and
the copy becomes the interactive map: hover a medallion to see its relations,
click to open the discipline.

### 3. Check
Open https://jakubmikolajczak.pl/notatki/ in a private window. Hover a few
medallions and a few plates; check on a phone. If a caching plugin is active,
clear its cache once.

## First deployment (how v1 was done — for reference)

1. Upload the repository to `jmDarcy/Strona_Wordpress` and make it public
   (jsDelivr reads only public repositories).
2. Fix a version: a tag (GitHub → *Releases → Draft a new release → tag*) or
   simply use the commit hash.
3. `python3 build/build.py --ref <tag-or-hash>`.
4. Check that an image opens, e.g.
   `https://fastly.jsdelivr.net/gh/jmDarcy/Strona_Wordpress@<ref>/assets/notatki/map/base.svg`.
5. Paste `dist/codex-notatki.css` at the very end of the global CSS.

## Updating later

1. Change sources (`css/…`, `config/…`, or regenerate images with
   `tools/assets/build_assets.py`).
2. If images changed: commit and push them first.
3. Build the CSS against that commit:
   `python3 build/build.py --ref $(git rev-parse HEAD)`; commit `dist/`.
4. In WordPress, replace the block between `CODEX-NOTATKI:START` and
   `CODEX-NOTATKI:END` with the new file.

## Undo

Delete the block between `CODEX-NOTATKI:START` and `CODEX-NOTATKI:END` and
save. The page returns to the plain buttons (the map block then shows as a
second column of plain buttons — delete or hide it too). Nothing else on the
site is touched by this block.

## Safety: why this cannot break other pages

* Plate and layout rules start with
  `html:has(link[rel="canonical"][href$="/notatki/" i])` — only the page whose
  canonical address ends in `/notatki/`.
* Inside it they only target the Buttons block that links to `/notatki/…`
  (without `#mapa`). Menu and footer buttons are untouched.
* Map rules only target a Buttons block whose links contain `#mapa` — on any
  page, so the map can move later.
* Browsers without `:has()` support ignore the rules and show plain buttons.
* No JavaScript, no HTML blocks, no plugin.

## Alternative hosting for images

| Option | Works? | Notes |
|---|---|---|
| jsDelivr from GitHub (default) | yes | needs a public repo and a fixed ref (tag or commit) |
| WordPress Media Library | partly | WebP uploads work; **SVG uploads are blocked by WordPress by default** (they need a plugin, which we avoid), and upload paths lose the folder structure. Not recommended. |
| Any other static host | yes | upload `assets/notatki/` keeping the folders, then `python3 build/build.py --assets https://your-host/path/` |

## Local preview

`preview/notatki.html` copies the live page structure (with the map block) and
the old global CSS. Run
`python3 build/build.py --inline --out preview/codex-inline.css` and open the
HTML file: everything works offline, images included.
