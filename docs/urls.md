# Links and pages — what to fix and what to create

> **v5.1 (22 Dec 2026):** Procesy i analiza stochastyczna (§ II.3).
>
> 1. New page with the address `/notatki/procesy-i-analiza-stochastyczna/`.
> 2. Plates block, right after Równania różniczkowe: link
>    `https://jakubmikolajczak.pl/notatki/procesy-i-analiza-stochastyczna/`.
> 3. Map block (any position): the same link ending in `#mapa`.
>
> The CSS recognises it by `analiza-stochastyczna` in the link.

> **v3 (Dec 2026):** two more disciplines on the pillars. Add these buttons
> (plates block: without `#mapa`; map block: with `#mapa`):
>
> | Label | Plate link | Map link |
> |---|---|---|
> | Fizyka i nauki przyrodnicze | `https://jakubmikolajczak.pl/notatki/fizyka-i-nauki-przyrodnicze/` | `…/notatki/fizyka-i-nauki-przyrodnicze/#mapa` |
> | Nauki o człowieku | `https://jakubmikolajczak.pl/notatki/nauki-o-czlowieku/` | `…/notatki/nauki-o-czlowieku/#mapa` |
>
> Put “Fizyka…” right after Filozofia and “Nauki o człowieku” right after
> Lingwistyka in the plates block, so the book headings fall in place.
> The CSS recognises them by `/fizyka` and `nauki-o-czlowieku` in the link.

Audit of https://jakubmikolajczak.pl/notatki/ on 2026-11-29. The page has one
Kubio *Buttons* block with ten buttons. The CSS recognises each button **by a
fragment of its link** (case-insensitive), so the labels can say anything, but
the links must contain the fragments in the last column.

## The ten buttons

| # | Label now | Link now | Status now | Link to set | CSS fragment |
|---|---|---|---|---|---|
| 1 | analiza | `/Notatki/analiza` | redirect-guessed to `/analiza-rzeczywista-i-zespolona/` | `https://jakubmikolajczak.pl/notatki/analiza/` | `/notatki/analiza` |
| 2 | ALGEBRA I GEOMETRIA | `/Notatki/algebra-i-geometria` | 404 | `https://jakubmikolajczak.pl/notatki/algebra-i-geometria/` | `algebra-i-geometria` |
| 3 | Informatyka i logika | `/Notatki/Informatyka-i-logika` | 404 | `https://jakubmikolajczak.pl/notatki/informatyka-i-logika/` | `informatyka-i-logika` |
| 4 | PROBabilistyka i statystyka | `/Notatki/probabilistyka-i-statystyka` | 404 | `https://jakubmikolajczak.pl/notatki/probabilistyka-i-statystyka/` | `probabilistyka` |
| 5 | Równania różniczkowe i układy dynamiczne | `/Notatki/rownania-` (cut off) | 404 | `https://jakubmikolajczak.pl/notatki/rownania-rozniczkowe-i-uklady-dynamiczne/` | `/notatki/rownania` or `uklady-dynamiczne` |
| 6 | Matematyka finansowa i aktuarialna | `/Notatki/Matematyka%20finansowa-i-aktuarialna` (contains a space) | 404 | `https://jakubmikolajczak.pl/notatki/matematyka-finansowa-i-aktuarialna/` | `aktuarialna` or `matematyka-finansowa` |
| 7 | Ekonomia i ekonometria | `/Notatki/Ekonomia-i-ekonometria` | 404 | `https://jakubmikolajczak.pl/notatki/ekonomia-i-ekonometria/` | `ekonometria` |
| 8 | Machine Learning i Data Science | `/Notatki/Machine-Learning-I-Data-Science` | 404 | `https://jakubmikolajczak.pl/notatki/machine-learning-i-data-science/` | `machine-learning` or `data-science` |
| 9 | Filozofia | `/Notatki/Filozofia` | redirects to the top-level page `/filozofia/` | `https://jakubmikolajczak.pl/notatki/filozofia/` | `filozofia` |
| 10 | Lingwistyka i modele językowe | `/Notatki/Lingwistyka-i-modele-jezykowe` | 404 | `https://jakubmikolajczak.pl/notatki/lingwistyka-i-modele-jezykowe/` | `lingwistyka` |

The plates already work with the **current** links, because the fragments were
chosen to match both versions. Fixing the links is about the pages behind them,
not about the design.

### Labels

The plate shows the button label as its title, in capitals. Suggested labels
(the case you type does not matter, CSS capitalises it):

`Analiza` · `Algebra i geometria` · `Informatyka i logika` ·
`Probabilistyka i statystyka` · `Równania różniczkowe i układy dynamiczne` ·
`Matematyka finansowa i aktuarialna` · `Ekonomia i ekonometria` ·
`Machine Learning i Data Science` · `Filozofia` · `Lingwistyka i modele językowe`

Fix only the two odd ones: `analiza` → `Analiza` (not needed for looks, but
screen readers read it as typed), and `PROBabilistyka…` → `Probabilistyka…`.

“Układy dynamiczne” is the short name used on the map, the book headings and in
the map caption. The button keeps the full name; shorten the label to
`Układy dynamiczne` if you prefer — nothing else needs to change.

## Pages to create (Level II)

Create each page with **Parent = Notatki** (Page settings → *Parent page*).
WordPress then builds the address itself from the title:

| Page title | Address WordPress will give it |
|---|---|
| Analiza | `/notatki/analiza/` |
| Algebra i geometria | `/notatki/algebra-i-geometria/` |
| Informatyka i logika | `/notatki/informatyka-i-logika/` |
| Probabilistyka i statystyka | `/notatki/probabilistyka-i-statystyka/` |
| Równania różniczkowe i układy dynamiczne | `/notatki/rownania-rozniczkowe-i-uklady-dynamiczne/` |
| Matematyka finansowa i aktuarialna | `/notatki/matematyka-finansowa-i-aktuarialna/` |
| Ekonomia i ekonometria | `/notatki/ekonomia-i-ekonometria/` |
| Machine Learning i Data Science | `/notatki/machine-learning-i-data-science/` |
| Filozofia | `/notatki/filozofia/` (see below) |
| Lingwistyka i modele językowe | `/notatki/lingwistyka-i-modele-jezykowe/` |

Check the *Permalink / URL slug* field after saving: it must match the table
(Polish letters are converted automatically: ó→o, ż→z, ę→e).

**Filozofia** already exists as a top-level page (`/filozofia/`). Two options:
1. *Recommended:* open that page, set *Parent = Notatki*. Its address becomes
   `/notatki/filozofia/`. Visit the old address once afterwards; if it no longer
   redirects, keep a link to the new one wherever you referenced it.
2. Leave it where it is and point the button at `/filozofia/`. The plate still
   works (the fragment is just `filozofia`), but the page will not get the
   Level II styling, which is keyed to `/notatki/…/` addresses.

**Analiza**: the current link only “works” because WordPress guesses
`/analiza-rzeczywista-i-zespolona/`. That page is a natural **Level III**
subcategory: after creating `/notatki/analiza/`, you can set its parent to
*Analiza* (address becomes `/notatki/analiza/analiza-rzeczywista-i-zespolona/`)
and add a button to it on the Analiza page.

## Building a discipline page (Level II · Capitulum, v4)

Each discipline page needs only these blocks, in this order. The CSS does the
rest (running head, chapter opening, cards, closing line).

1. **Section 1 (optional): the quotation.** One column, one Text block with two
   paragraphs: the quotation (italic or not, as you like) and the author/source.
   Leave the section out and the page is still complete.
2. **Section 2: the subjects.** One column, one Buttons block. One button per
   subject: label = the subject's name, link =
   `https://jakubmikolajczak.pl/notatki/<discipline>/<subject>/`.
   Order, number and names are free; nothing is numbered.
3. **Section 3 (optional): “Spis ksiąg”.** Its own section with one Buttons
   block and one button, label `Spis ksiąg`, link
   `https://jakubmikolajczak.pl/notatki/`. CSS moves it into the strip at the
   top of the page, on the right.

### Course labels

For notes from a university course, add one of these to the **end of the
subject's link**; it prints the university in the card's foot and does nothing
else (there is no such anchor on the page). Other subjects need nothing.

| Fragment | Label on the card |
|---|---|
| `#kurs-uw` | Kurs · Uniwersytet Warszawski |
| `#kurs-sgh` | Kurs · Warsaw School of Economics |

Example: `https://jakubmikolajczak.pl/notatki/ekonomia-i-ekonometria/ekonometria-bayesowska/#kurs-sgh`.
Another university = one line in `config/disciplines.json → rubryki` and a rebuild.

### Subject pages (Level III, later)

Create each with *Parent = its discipline page*, so its address becomes
`/notatki/<discipline>/<subject>/`. Until it exists the card's link leads to a
“not found” page; the card itself looks the same either way.

## Rules for future links

* lower case, hyphens, no spaces, no Polish letters, trailing slash;
* always the full address: `https://jakubmikolajczak.pl/notatki/…/`;
* a Level III page is a child of its Level II page:
  `/notatki/<discipline>/<subcategory>/`.

## The map buttons (`#mapa`)

The interactive map is a **second Buttons block** with the same ten links,
each ending in `#mapa`. The fragment only tells the CSS “this button is a map
node”; clicking it opens the same page (there is no `mapa` anchor, so the page
just opens at the top).

| Label (read by screen readers) | Link |
|---|---|
| Analiza | `https://jakubmikolajczak.pl/notatki/analiza/#mapa` |
| Algebra i geometria | `https://jakubmikolajczak.pl/notatki/algebra-i-geometria/#mapa` |
| Informatyka i logika | `https://jakubmikolajczak.pl/notatki/informatyka-i-logika/#mapa` |
| Probabilistyka i statystyka | `https://jakubmikolajczak.pl/notatki/probabilistyka-i-statystyka/#mapa` |
| Układy dynamiczne | `https://jakubmikolajczak.pl/notatki/rownania-rozniczkowe-i-uklady-dynamiczne/#mapa` |
| Matematyka finansowa i aktuarialna | `https://jakubmikolajczak.pl/notatki/matematyka-finansowa-i-aktuarialna/#mapa` |
| Ekonomia i ekonometria | `https://jakubmikolajczak.pl/notatki/ekonomia-i-ekonometria/#mapa` |
| Machine Learning i Data Science | `https://jakubmikolajczak.pl/notatki/machine-learning-i-data-science/#mapa` |
| Filozofia | `https://jakubmikolajczak.pl/notatki/filozofia/#mapa` |
| Lingwistyka i modele językowe | `https://jakubmikolajczak.pl/notatki/lingwistyka-i-modele-jezykowe/#mapa` |
| Informatyka i logika / Lean 4 proof assistant | `https://jakubmikolajczak.pl/notatki/informatyka-i-logika/lean4-proof-assistant/#mapa` |

The 11th button is the **cornerstone ⊢ (formalizacja)** at the foot of the
map. Its page does not exist yet: create it later as a Level III page
*Lean 4 proof assistant* with parent *Informatyka i logika*, so its address
becomes `/notatki/informatyka-i-logika/lean4-proof-assistant/`. The CSS
recognises it by `lean4` in the link.

Order inside the block does not matter: each node finds its place on the map
by its link.
