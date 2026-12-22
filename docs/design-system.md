# Design system — Codex Illuminatus

## Idea

The notes are a bound codex. The index page is its table of contents: four
*books*, ten illuminated *plates*, and a frontispiece showing how the
disciplines rest on one another — drawn as a building elevation rather than a
circle, so that dependency reads as **load**: foundations at the bottom,
applications at the top, language and philosophy as the two side pillars,
formalisation (⊢) as the cornerstone.

| Book | Disciplines |
|---|---|
| Liber I · Fundamenta | Analiza, Algebra i geometria, Informatyka i logika |
| Liber II · Mutatio et casus | Probabilistyka i statystyka, Układy dynamiczne |
| Liber III · Usus | Matematyka finansowa i aktuarialna, Ekonomia i ekonometria, Machine Learning i Data Science |
| Liber IV · Sermo et mens | Filozofia, Lingwistyka i modele językowe |

## Plates

| § | Name | Short name (map) | Initial | Epithet | Ground / accent | Art | Hover |
|---|---|---|---|---|---|---|---|
| § I.1 | Analiza | Analiza | A | *Liber continui* | `#0c0f1a` / `#d9b25f` | 16 KB | 5 KB |
| § I.2 | Algebra i geometria | Algebra i geometria | A | *Liber symmetriae* | `#0b1412` / `#d9b25f` | 158 KB | 10 KB |
| § I.3 | Informatyka i logika | Informatyka i logika | I | *Liber calculi* | `#101113` / `#e0624a` | 116 KB | 0 KB |
| § II.1 | Probabilistyka i statystyka | Probabilistyka | P | *Liber fortunae* | `#0d0e1a` / `#cfd4dc` | 47 KB | 2 KB |
| § II.2 | Równania różniczkowe i układy dynamiczne | Układy dynamiczne | R | *Liber fluxionum* | `#0a1218` / `#e3d7b8` | 59 KB | 3 KB |
| § II.3 | Procesy i analiza stochastyczna | Procesy i analiza stochastyczna | P | *Liber motus incerti* | `#130812` / `#f25cc8` | 32 KB | 37 KB |
| § III.1 | Matematyka finansowa i aktuarialna | Finanse i aktuariat | M | *Liber fati et pretii* | `#100b18` / `#c9a9f0` | 40 KB | 19 KB |
| § III.2 | Ekonomia i ekonometria | Ekonomia | E | *Liber aequilibrii* | `#0e120a` / `#cdd957` | 29 KB | 5 KB |
| § III.3 | Machine Learning i Data Science | ML i Data Science | M | *Liber repraesentationis* | `#0b0d10` / `#4fe3a0` | 24 KB | 23 KB |
| § IV.1 | Filozofia | Filozofia | F | *Liber quaestionum* | `#140b0e` / `#c8a45a` | 32 KB | 38 KB |
| § IV.2 | Lingwistyka i modele językowe | Lingwistyka | L | *Liber sermonis* | `#15120f` / `#e2a93b` | 22 KB | 8 KB |

Each plate (about 1120 × 400 px on a desktop) is made of: brass frame
(`frame/`), a landscape illustration on the right (`art/`, WebP 1100 × 651),
an illuminated initial (`initial/`), the title and the Latin epithet.

On hover or keyboard focus the plate comes alive (`hover/`, one SVG per
discipline, animated with SMIL + CSS, same viewBox as the illustration):

| Plate | What happens |
|---|---|
| Analiza | zeros ripple, poles spin, a contour integral is traced around one pole and then both, the residue sum appears; a point runs the unit circle; the phase wheel turns |
| Algebra i geometria | the central rosette rotates by 60° steps, the D₆ orbit of the fundamental domain fills in, six mirror axes are drawn, a copy of the domain hops along the lattice, lattice points ripple outwards |
| Informatyka i logika | a Rule 110 computation grows row by row; the automaton reads 1001 from a tape, token and states light up step by step, “9 ≡ 0 (mod 3) ✓”; a scan line passes |
| Probabilistyka i statystyka | eight random walks race to the histogram and light their bin; a N(0, t) slice sweeps and widens like √t; beads fall through a Galton board |
| Układy dynamiczne | particles flow along every orbit of the pendulum's phase portrait at their true relative speeds; a pendulum swings in sync with the highlighted orbit; the separatrix breathes |
| Matematyka fin. i aktuarialna | three lives cross the Lexis diagram (one censored), the calendar-period line sweeps, age 65 glows, guilloché rosettes turn |
| Ekonomia i ekonometria | tâtonnement turns the price line, trade carries ω to the Walrasian equilibrium, the tangent indifference curves are drawn, light runs along the contract curve |
| Machine Learning i Data Science | data streams out along both spirals, a radar sweep classifies, the decision boundary flows, a small network fires, the loss curve falls |
| Filozofia | light descends Porphyry's tree, each differentia is affirmed in gold while its negation is struck through, the three individuals appear, the porphyry flecks twinkle |
| Lingwistyka i modele językowe | the sentence is read word by word, dependency arcs are drawn as their words are read, tokens appear, the Chomsky archivolts pulse outwards |

A comet of the discipline's accent runs around the frame (`ring/`), the
illustration slowly zooms (3.5 %), and the initial box glows. On touch screens
(no hover) the animation plays while the plate is on screen.

## Relationship map

Five kinds of *powiązania* (connections), each with its own colour and line
style. The map itself has no legend; the kinds are named here and on the
labels that appear when a discipline is hovered.

| Code | Name | Meaning | Colour | Stroke |
|---|---|---|---|---|
| `fund` | Połączenie fundamentalne | one discipline supplies the language of another | `#d9c08e` | solid |
| `meth` | Połączenie metodologiczne | a method shared by several disciplines | `#8fb7c9` | 7 5 |
| `appl` | Połączenie teoria → zastosowanie | theory meeting practice | `#d98b52` | 12 4 2 4 |
| `comp` | Połączenie obliczeniowe | algorithms, numerics, machines | `#e0624a` | 1.5 4.5 |
| `epi` | Połączenie epistemologiczne | what we know and how: philosophy looking at a field | `#b9a7d6` | solid |

Only the curated relations of `config/relations.json` are drawn (the old circular map had every
pair); each carries the concept that links the two:

| Relation | Type | Concept |
|---|---|---|
| analiza → prob | fund | teoria miary |
| analiza → dyn | fund | analiza |
| algebra → prob | fund | algebra liniowa |
| algebra → ml | fund | algebra liniowa |
| prob → fin | appl | modele stochastyczne |
| prob → econ | appl | ekonometria |
| prob → ml | appl | uczenie statystyczne |
| dyn → fin | appl | SDE |
| dyn → econ | appl | sterowanie optymalne |
| informatyka → ml | comp | algorytmy |
| algebra → informatyka | meth | matematyka dyskretna |
| fin → econ | meth | ekonomia finansowa |
| econ → ml | meth | optymalizacja |
| filozofia → informatyka | epi | logika |
| filozofia → prob | epi | indukcja |
| filozofia → econ | epi | racjonalność |
| lingwistyka → informatyka | comp | gramatyki formalne |
| lingwistyka → ml | comp | modele językowe |
| lingwistyka → prob | fund | teoria informacji |
| prob → stoch | fund | martyngały |
| dyn → stoch | fund | ODE → SDE |
| analiza → stoch | fund | przestrzenie L² |
| informatyka → stoch | comp | symulacje Monte Carlo |
| stoch → fin | appl | wycena martyngałowa |
| stoch → econ | appl | gry stochastyczne |
| stoch → ml | appl | modele dyfuzyjne |
| fizyka → stoch | fund | ruch Browna |

The map is drawn at 1640 × 900 and shown up to 1600 px wide. Relations inside
the bay are straight; the relations of the two side pillars (philosophy,
linguistics) are curves chosen automatically to miss every medallion, label
and book caption and to stay under the arch, and every relation cuts a
small gap in the architecture it crosses. No boxes behind the names: lines fade
out before the letters. The map is **interactive** (see `docs/architecture.md`): at rest sparks travel
along all relations; hovering a discipline dims the rest, makes its relations
flow from foundation to application with the concept on each, and the caption
lists what it rests on and what it leads to. Phones get `map/mobile.svg`: the
same storeys stacked vertically, showing only the foundation, application and
computation links.

## Colour

Site ground `#0b0c0e`; brass `#b89b5e` (frames) / `#d9c08e` (light) /
`#8a7350` (dark); ink `#ece6da`; rubric red `#c4452f` (formalisation).
Each discipline adds one ground tint and one accent (table above).

## Type

* **Cinzel** — titles, numerals, book headings, calls to action.
* **Codex Inicjal** (Cinzel Decorative, served from `assets/notatki/fonts/`) — initials.
* **Cormorant Garamond** italic — epithets.
* **Chakra Petch** — the Machine Learning title (the one modern voice).
* Text inside SVG images is converted to outlines, so the images need no fonts
  (mathematical symbols fall back to DejaVu Sans / Sans Mono).

## Motion

* At rest nothing moves. Animation appears only while a plate is hovered or
  focused with the keyboard, and only inside the illustration area.
* `prefers-reduced-motion: reduce` removes the plate overlays, the frame
  comet, the zoom and the map sparks (in the CSS, and again inside each SVG).

## Accessibility

* Every plate is still one real link with its real text label; decorative
  generated text has an empty accessible name.
* Map nodes are real links too; their labels stay readable to screen readers
  while being hidden visually, and Tab moves through them with the same
  highlight as hover.
* Keyboard focus shows the same highlight as hover plus a 2 px outline.
* Contrast (checked): titles 13–16 : 1 on their grounds; accent text (numerals, epithets, “Otwórz rozdział”) 5.4–13 : 1. Informatyka's rubric red `#c4452f` stays in its artwork, but its text accent is the lighter `#e0624a` (3.8 → 5.4 : 1).


## Performance

* At rest the page loads ~0.6 MB of images (ten WebP illustrations, frames,
  initials, the map). Plate animations (17–100 KB each) download only when a
  plate is first hovered; map overlays (40–70 KB each) start downloading when
  the cursor enters the map.
* `content-visibility: auto` on plates: the browser skips off-screen plates.
* No JavaScript.
