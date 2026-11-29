# Getting the design onto the website

**Committing to GitHub does not change the website.** WordPress never reads
this repository. Two separate things have to reach the site:

1. **The CSS** (`dist/codex-notatki.css`, ~28 KB of text). You paste it into the
   global CSS box by hand.
2. **The images and the initial font** (`assets/notatki/…`, ~1.5 MB, 53 files).
   The CSS points at them by URL, so they must be online somewhere the browser
   can fetch. The default is **jsDelivr**, a free CDN that serves files straight
   from a *public* GitHub repository.

```
repo (GitHub, public) ──tag notatki-v1──► jsDelivr CDN ──images──┐
                                                                 ▼
dist/codex-notatki.css ──copy & paste──► Kubio global CSS ──► jakubmikolajczak.pl/notatki/
```

## First deployment (Phase I)

### 1. Put the files in the repository
Upload the contents of this folder to `jmDarcy/Strona_Wordpress` (GitHub web:
*Add file → Upload files*, drag the folders in, commit; or `git push`).
Keep the folder structure exactly as it is — the CSS expects
`assets/notatki/art/…`, `assets/notatki/hover/…`, etc.

### 2. Make the repository public
jsDelivr can only read public repositories (*Settings → General → Danger Zone
→ Change visibility*). Nothing in the repo is secret: it holds CSS, images,
fonts under the SIL Open Font License, and documentation.

If the repository must stay private, create a second, public repository only
for `assets/` and rebuild with
`python3 build/build.py --assets https://cdn.jsdelivr.net/gh/jmDarcy/<that-repo>@notatki-v1/assets/notatki/`.

### 3. Create the tag `notatki-v1`
GitHub web: *Releases → Draft a new release → Choose a tag → type
`notatki-v1` → Create new tag → Publish release*.
A tag freezes this exact version of the files, so the CDN serves it
permanently and fast, and later changes cannot break the live page by accident.

### 4. Check that the images are reachable
Open in a browser:
`https://cdn.jsdelivr.net/gh/jmDarcy/Strona_Wordpress@notatki-v1/assets/notatki/map/elevation.svg`
You should see the relationship map. If you get an error, the repo is still
private, the tag is missing, or the folder structure differs.

### 5. Paste the CSS
1. Open `dist/codex-notatki.css`, select all, copy.
2. In WordPress open the global CSS box you already use (the one that starts
   with the `@import url("https://fonts.googleapis.com/…")` line).
3. Scroll to the **very end** and paste. Do not change anything above it.
4. Save / Update.

The block starts with `/* CODEX-NOTATKI:START */` and ends with
`/* CODEX-NOTATKI:END */`, so you can always find it again.

### 6. Fix the links
Follow `docs/urls.md`. The plates work with the current links too, so this can
happen later; the pages behind them can be created whenever you are ready.

### 7. Look at the page
Open https://jakubmikolajczak.pl/notatki/ in a private window (to skip caches),
on a computer and on a phone. If your site uses a caching plugin, clear its
cache once.

## Updating later

1. Change sources (`css/…`, `config/…`, or regenerate images with
   `tools/assets/build_assets.py`).
2. If images changed: commit, create a **new** tag (`notatki-v2`).
3. Rebuild the CSS: `python3 build/build.py --tag notatki-v2`.
4. In WordPress, replace everything between `CODEX-NOTATKI:START` and
   `CODEX-NOTATKI:END` with the new `dist/codex-notatki.css`.

If only CSS changed (no images), keep the old tag:
`python3 build/build.py --tag notatki-v1`.

## Undo

Delete the block between `CODEX-NOTATKI:START` and `CODEX-NOTATKI:END` and
save. The page returns to the plain column of buttons. Nothing else on the
site is touched by this block (see “Safety” below).

## Safety: why this cannot break other pages

* Every rule starts with
  `html:has(link[rel="canonical"][href$="/notatki/" i])` — it applies only on the
  page whose canonical address ends in `/notatki/`. Other pages, including the
  future `/notatki/analiza/`, are not affected.
* Inside that page it only targets the Buttons block that contains links to
  `/notatki/…`. Other button blocks (menu, footer) are untouched.
* Browsers without `:has()` support (very old ones) ignore the rules and show
  the original buttons.
* No JavaScript, no HTML blocks, no plugin.

## Alternative hosting for images

| Option | Works? | Notes |
|---|---|---|
| jsDelivr from GitHub (default) | yes | needs a public repo and a tag |
| WordPress Media Library | partly | WebP uploads work; **SVG uploads are blocked by WordPress by default** (they need a plugin, which we avoid). Upload paths also include the month (`/wp-content/uploads/2026/11/…`), so the folder structure is lost. Not recommended. |
| Any other static host | yes | upload `assets/notatki/` keeping the folders, then `python3 build/build.py --assets https://your-host/path/` |

## Local preview

`preview/notatki.html` is a copy of the live page structure with the old global
CSS. Run `python3 build/build.py --inline --out preview/codex-inline.css` and
open the HTML file in a browser: it shows the finished page offline, images
included. (The live site's own fonts load from Google, so the offline preview
may show a fallback serif for book headings.)
