const DISC = [
{ id: 'analiza', short: 'Analiza', n: '§ I.1', stratum: 'I', title: ['Analiza'], initial: 'A', epithet: 'Liber continui',
  subs: ['analiza rzeczywista i zespolona', 'teoria miary i całki', 'analiza funkcjonalna', 'topologia ogólna', 'analiza numeryczna'],
  persp: ['def', 'proof', 'intu', 'lean', 'comp'], strong: ['proof', 'intu'],
  alt: 'enhanced phase portrait of a rational function with its zeros and poles',
  pal: { ground: '#0c0f1a', c1: '#23408e', c1b: '#4f6fd6', c2: '#4f6fd6', c3: '#d9b25f', c4: '#ece3cf', accent: '#d9b25f', accent2: '#e8c878', ink: '#ece3cf', frame: '#b89b5e' },
  sw: [['Night vellum', '#0c0f1a'], ['Lapis', '#23408e'], ['Ultramarine', '#4f6fd6'], ['Gold leaf', '#d9b25f'], ['Ivory', '#ece3cf']],
  spec: {
    concept: '<b>Liber continui: the book of the continuum.</b> A lapis-and-gold plate in which a complex function is shown whole: its phase as colour, its modulus as engraved contour lines.',
    insp: 'Lapis-and-gold Gospel books for the colour; Elias Wegert’s phase portraits (Visual Complex Functions, 2012) for the method; Baroque engraved calculus plates for the line work.',
    motif: 'An enhanced phase portrait of f(z) = (z³ − 1)/(z² + 0.36). Colour encodes arg f, the dark bands are level lines of log₂|f|, the fine rays are isochromatic lines every 30°. Zeros (the cube roots of unity) and poles (±0.6i) are visible at a glance, and phase lines meet modulus lines at right angles because f is conformal. That right angle is analysis in one picture.',
    orn: 'A dyadic ruler along the foot: tick height follows the 2-adic valuation, so the border is literally the ruler function. ε–δ brackets in the corners. In the initial, a polygonal spiral converging geometrically to its centre.',
    comp: 'Plate format with the motif bleeding off the right edge. Initial and title in a quiet left column over the faded edge of the portrait. The legend line at the foot names the function, like a caption on an atlas plate.',
    type: 'Cinzel title; Cinzel Decorative initial in gold leaf; Cormorant italic epithet; mono legend. The most classical member of the family.',
    motion: 'Hover: a dashed integration contour circles the pole and the residue formula appears. The contour rotates with transform only, and it says the one thing the picture cannot: integrate around the singularity.',
    impl: 'The portrait is a pre-rendered WebP (≈100 KB at 1200 × 860) from the Media library. The contour, ruler and brackets are small SVG data URIs in global CSS (under 3 KB together). Hover uses rotate on a pseudo-element.',
    system: 'Lapis replaces the current violet 270 of the old “matematyka” page. The gold of the leaf is the site brass, warmed.',
    sub: 'Real analysis: nested intervals and the ruler. Complex: phase portraits of other functions. Measure: the Cantor function staircase. Functional: Fourier modes as an orthogonal basis. Topology: a deformation of the phase picture. Numerical: quadrature nodes on the same ruler.' } },

{ id: 'algebra', short: 'Algebra i geometria', n: '§ I.2', stratum: 'I', title: ['Algebra', 'i geometria'], initial: 'A', epithet: 'Liber symmetriae',
  subs: ['algebra liniowa', 'algebra abstrakcyjna', 'teoria liczb', 'geometria', 'topologia algebraiczna'],
  persp: ['def', 'proof', 'intu', 'lean', 'comp'], strong: ['proof', 'lean'],
  alt: 'a twelve-fold star pattern with p6m symmetry and its fundamental domain in gold',
  pal: { ground: '#0b1412', c1: '#1f6f5c', c1b: '#2fb39a', c2: '#2fb39a', c3: '#e9e2cf', c4: '#b5523b', accent: '#d9b25f', accent2: '#2fb39a', ink: '#e9e2cf', frame: '#b89b5e' },
  sw: [['Deep malachite', '#0b1412'], ['Malachite', '#1f6f5c'], ['Verdigris', '#2fb39a'], ['Ivory', '#e9e2cf'], ['Carnelian', '#b5523b']],
  spec: {
    concept: '<b>Liber symmetriae: the book of symmetry.</b> A strapwork star pattern in verdigris, with one small gold triangle that generates all of it.',
    insp: 'Islamic geometric strapwork (the girih and zellige traditions of the Alhambra and Isfahan), read through the classification of the 17 wallpaper groups; Renaissance perspective treatises for the geometry side.',
    motif: 'A twelve-fold rosette tiling with symmetry group p6m. The gold triangle is a fundamental domain: every other line on the plate is its image under the group. The picture claims that a pattern is a group acting on one tile, which is exactly the algebra.',
    orn: 'A Cayley table of D₃ in the margin, coloured by element, so you can see the group law as a Latin square. Eisenstein-lattice dots along the border. A2 root-system rosettes in the corners.',
    comp: 'Symmetric where the motif lives (centred on a lattice point), asymmetric overall: the pattern fills the right two thirds, the Cayley table sits in the lower left like a marginal gloss.',
    type: 'Cinzel; the initial carries a strapwork star; numerals of the table set in mono. Malachite and verdigris on dark green-black, a carnelian accent kept for one element.',
    motion: 'Hover: the whole pattern rotates by 60° about the lattice point and lands on itself. Nothing changes except the gold triangle, which moves to its image. Invariance made visible in one second, with rotate only.',
    impl: 'Pure SVG (line art compresses well, ≈12 KB). As a background image the rotating layer is a pseudo-element; no script.',
    system: 'Shares the gold of § I.1 for the fundamental domain: foundations are gilded.',
    sub: 'Linear algebra: the unit circle mapped to an ellipse with eigen-directions. Abstract algebra: Cayley graphs. Number theory: Gaussian primes. Geometry: perspective grids. Algebraic topology: a trefoil knot diagram.' } },

{ id: 'informatyka', short: 'Informatyka i logika', n: '§ I.3', stratum: 'I', title: ['Informatyka', 'i logika'], initial: 'I', epithet: 'Liber calculi',
  subs: ['algorytmy i struktury danych', 'teoria obliczeń i złożoność', 'logika i teoria typów', 'matematyka dyskretna', 'systemy i bezpieczeństwo'],
  persp: ['def', 'proof', 'lean', 'comp', 'emp'], strong: ['lean', 'comp'],
  alt: 'the space-time diagram of the Rule 110 cellular automaton and a three-state automaton',
  pal: { ground: '#101113', c1: '#c4452f', c1b: '#c4452f', c2: '#23262b', c3: '#e8e0cc', c4: '#c4452f', accent: '#c4452f', accent2: '#e8e0cc', ink: '#e8e0cc', frame: '#b89b5e' },
  sw: [['Carbon', '#101113'], ['Graphite', '#23262b'], ['Cinnabar rubric', '#c4452f'], ['Bone', '#e8e0cc'], ['Brass', '#b89b5e']],
  spec: {
    concept: '<b>Liber calculi: the book of reckoning.</b> A punch-card textile of computation in bone and cinnabar, the red of manuscript rubrics, with a small machine drawn over it.',
    insp: 'Ramon Llull’s Ars magna and Leibniz’s calculus ratiocinator for the idea of mechanical reasoning; Jacquard punch cards; the rubricated manuscripts in which red ink marked the rules.',
    motif: 'The space-time diagram of Rule 110, where each row is computed from the one above by a single local rule. It is Turing-complete (Cook, 2004): universal computation woven from one 8-bit table. Over it, a three-state automaton that recognises binary numbers divisible by 3.',
    orn: 'Punched holes along both borders; turnstiles ⊢ in the corners; the Church numeral λf.λx. f (f x) as an inscription at the foot; a punch-card column as the initial.',
    comp: 'The automaton’s texture fills the plate and fades under the title column; the machine diagram floats in the right third like a seal pressed onto the weave.',
    type: 'The only discipline that sets labels in IBM Plex Mono as display; Cinzel title; the initial is a punched column.',
    motion: 'Hover: a cinnabar scanline sweeps down the plate, row by row: time steps of the automaton being computed. Pure translate.',
    impl: 'The automaton as a 1-bit PNG or WebP (≈30 KB, crisp at any size because the cells are squares). Machine, holes and inscription as SVG.',
    system: 'Cinnabar is the site’s only red, reserved for rules: here, and for the formal-verification sigil ⊢ everywhere else.',
    sub: 'Algorithms: sorting networks. Computation theory: a Turing machine tape. Complexity: reduction diagrams. Logic and types: Gentzen proof trees. Discrete mathematics: the Petersen graph. Systems: packet routes.' } },

{ id: 'prob', short: 'Probabilistyka', n: '§ II.1', stratum: 'II', title: ['Probabilistyka', 'i statystyka'], initial: 'P', epithet: 'Liber fortunae',
  subs: ['rachunek prawdopodobieństwa', 'procesy stochastyczne', 'statystyka matematyczna', 'wnioskowanie bayesowskie', 'statystyka wielowymiarowa'],
  persp: ['def', 'proof', 'intu', 'comp', 'emp'], strong: ['intu', 'emp'],
  alt: 'a sheaf of 220 random walks with the histogram of their endpoints against the Gaussian density',
  pal: { ground: '#0d0e1a', c1: '#2b2f6b', c1b: '#6c78d8', c2: '#6c78d8', c3: '#cfd4dc', c4: '#e07a5f', accent: '#cfd4dc', accent2: '#cfd4dc', ink: '#e7e9ee', frame: '#b89b5e' },
  sw: [['Night indigo', '#0d0e1a'], ['Indigo', '#2b2f6b'], ['Periwinkle', '#6c78d8'], ['Silver', '#cfd4dc'], ['Coral', '#e07a5f']],
  spec: {
    concept: '<b>Liber fortunae: the book of chance.</b> Silverpoint lines of chance on indigo, with the empirical and the theoretical meeting at the right edge.',
    insp: 'Silverpoint drawing for the line quality; the golden age of statistical graphics (Galton’s quincunx, Nightingale’s rose diagrams) for the habit of showing data honestly.',
    motif: 'A sheaf of 220 random walks leaving one point, the ±2σ√t envelope dashed, and at the right edge the histogram of the endpoints (coral) against the normal density (silver). Probability on the left (paths), statistics on the right (a sample compared with a model): both halves of the name in one composition.',
    orn: 'Quincunx pegs along the border; Pascal’s triangle mod 2 in the corners (the Sierpiński triangle again: a deliberate echo of the homepage); a bell curve inside the initial.',
    comp: 'Time runs left to right across the plate, so the composition reads like a sentence: origin, spreading, distribution.',
    type: 'Cinzel; silver initial; legends in mono. The palette is cool and quiet so the coral histogram is the only warm mark.',
    motion: 'Hover: one coral path draws itself from origin to end. A single realisation, chosen from the sheaf.',
    impl: 'Paths pre-rendered to WebP (fine lines, ≈90 KB); highlighted path as SVG with a dash-offset reveal (a small paint, once per hover).',
    system: 'Silver is the site brass desaturated: chance is the metal without colour.',
    sub: 'Probability theory: Venn and measure diagrams. Stochastic processes: Markov chain graphs. Statistics: likelihood surfaces. Bayesian: prior to posterior overlays. Multivariate: covariance ellipses (the bridge to § I.2).' } },

{ id: 'dyn', short: 'Układy dynamiczne', n: '§ II.2', stratum: 'II', title: ['Równania różniczkowe', 'i układy dynamiczne'], initial: 'R', epithet: 'Liber fluxionum',
  subs: ['równania zwyczajne', 'równania cząstkowe', 'stochastyczne równania różniczkowe', 'układy dynamiczne i chaos'],
  persp: ['def', 'proof', 'intu', 'comp', 'emp'], strong: ['intu', 'comp'],
  alt: 'the phase portrait of the pendulum with closed orbits, rotations and the separatrix',
  pal: { ground: '#0a1218', c1: '#3f88a6', c1b: '#3f88a6', c2: '#6fb3c9', c3: '#e3d7b8', c4: '#d1495b', accent: '#e3d7b8', accent2: '#e3d7b8', ink: '#e3d7b8', frame: '#b89b5e' },
  sw: [['Deep water', '#0a1218'], ['Prussian blue', '#12324a'], ['Tide', '#3f88a6'], ['Parchment', '#e3d7b8'], ['Vermilion', '#d1495b']],
  spec: {
    concept: '<b>Liber fluxionum: the book of flows,</b> after Newton’s name for derivatives. Prussian-blue streamlines with one vermilion curve that divides two kinds of motion.',
    insp: 'Leonardo’s studies of water and the Prussian-blue cyanotype tradition; Poincaré’s qualitative theory, which turned equations into pictures of flows.',
    motif: 'The pendulum’s phase portrait: level sets of H = p²/2 − cos θ. Inside the vermilion separatrix the pendulum swings; outside it goes over the top. One energy value, one curve, two qualitatively different futures.',
    orn: 'Characteristic lines hatched along the border (the transport equation); a Lorenz attractor inside the initial; in the margin, Euler’s method drifting off the exact circle of ẋ = −y, ẏ = x: numerics with its error visible.',
    comp: 'Centred on the stable equilibrium, wide-format; the eye shape of the separatrix makes a natural focus behind the right two thirds.',
    type: 'Cinzel; parchment initial; dot-accented notation (θ̈, ẋ) set in mono to honour Newton’s fluxion dots.',
    motion: 'Hover: a vermilion bob travels one closed orbit. It moves faster at the bottom and slower at the turning points, as the pendulum does.',
    impl: 'All line art: SVG (≈25 KB). The bob uses CSS offset-path (Chrome 55, Firefox 72, Safari 16).',
    system: 'Blue water as a second foundation colour, closer to § I.1’s lapis but lighter: dynamics grows out of analysis.',
    sub: 'ODE: phase portraits of other systems. PDE: Chladni figures of the wave equation. SDE: noisy trajectories around the deterministic flow (shared with § II.1 and § III.1). Chaos: the logistic bifurcation diagram.' } },

{ id: 'fin', short: 'Finanse i aktuariat', n: '§ III.1', stratum: 'III', title: ['Matematyka', 'finansowa', 'i aktuarialna'], initial: 'M', epithet: 'Liber fati et pretii',
  subs: ['matematyka finansowa', 'instrumenty pochodne', 'ubezpieczenia na życie', 'ubezpieczenia majątkowe', 'teoria ryzyka i wypłacalność'],
  persp: ['def', 'proof', 'comp', 'emp'], strong: ['comp', 'emp'],
  alt: 'a Lexis diagram of cohorts thinning under improving mortality, guilloche rosettes and a discounted cash-flow ladder',
  pal: { ground: '#100b18', c1: '#3f2b66', c1b: '#6d4fb0', c2: '#9b86d0', c3: '#c9a9f0', c4: '#7d5bc4', accent: '#c9a9f0', accent2: '#c9a9f0', ink: '#eee6f5', frame: '#b89b5e' },
  sw: [['Chancery night', '#100b18'], ['Royal purple', '#3f2b66'], ['Seal violet', '#6d4fb0'], ['Lavender ink', '#c9a9f0'], ['Old brass', '#d9c08e']],
  spec: {
    concept: '<b>Liber fati et pretii: the book of fate and price.</b> A banknote-engraved plate in which a life table becomes a landscape.',
    insp: 'Security printing (guilloché, microtext, intaglio) and Dutch ledgers; Edmond Halley’s 1693 life table, built from the burial records of Breslau, today’s Wrocław.',
    motif: 'A Lexis diagram: calendar time across, age up. Every diagonal is a cohort; its line thins and fades as survival falls under a Gompertz–Makeham hazard that improves with calendar time. The oxblood isolines (survival 0.9, 0.5, 0.1) therefore rise from left to right: longevity improvement, the risk behind every annuity reserve, drawn as a landscape. One cohort is picked out in pale gold.',
    orn: 'Guilloché rosettes (hypotrochoids, the curves of banknote engraving) in the corners and the initial; microtext borders repeating l(x+t) = l(x)·exp(−∫μ); a ladder of discounted cash flows vᵗ at 4% in the margin: valuation next to mortality.',
    comp: 'The diagram as a framed plate in the right two thirds, like the vignette of a bond certificate; the text column carries the ladder at its foot.',
    type: 'Cinzel; Bodoni Moda for numerals, the face of engraved securities; microtext at 7 px as a deliberate texture, never as content.',
    motion: 'Hover: two guilloché rosettes counter-rotate and produce a moiré, the effect that makes banknotes hard to copy. Rotate only.',
    impl: 'Lexis diagram as WebP (≈110 KB); rosettes and microtext as SVG (≈10 KB).',
    system: 'Your professional home and the warmest plate: oxblood and intaglio gold, the brass of the site at its richest.',
    sub: 'Financial mathematics: cash-flow ladders. Derivatives: binomial lattices as trellis ornament. Life: Lexis diagrams. Non-life: the run-off triangle of chain-ladder as a geometric motif. Risk theory: the Cramér–Lundberg surplus saw-tooth. Solvency: a loss distribution with its 99.5% quantile.' } },

{ id: 'econ', short: 'Ekonomia', n: '§ III.2', stratum: 'III', title: ['Ekonomia', 'i ekonometria'], initial: 'E', epithet: 'Liber aequilibrii',
  subs: ['mikroekonomia i równowaga ogólna', 'teoria gier i decyzji', 'ekonomia matematyczna', 'ekonometria', 'makroekonomia'],
  persp: ['def', 'proof', 'lean', 'comp', 'emp'], strong: ['proof', 'lean', 'emp'],
  alt: 'an Edgeworth box with indifference curves, the contract curve and a budget line through the endowment',
  // v5: ochre → absinthe, because ochre sat almost on top of § V.1's saffron
  pal: { ground: '#0e120a', c1: '#cdd957', c1b: '#93a03c', c2: '#7fb0a6', c3: '#eef0dc', c4: '#ec7b52', accent: '#cdd957', accent2: '#e6efa0', ink: '#eceedb', frame: '#b89b5e' },
  sw: [['Bottle black', '#0e120a'], ['Absinthe', '#cdd957'], ['Verdigris grey', '#7fb0a6'], ['Ivory', '#eef0dc'], ['Copper', '#ec7b52']],
  spec: {
    concept: '<b>Liber aequilibrii: the book of equilibrium.</b> An Enlightenment engraving plate for theory, with a modern data graphic set into its margin for evidence.',
    insp: 'The plates of Diderot’s Encyclopédie; Quesnay’s Tableau économique (1758), whose zigzags are the first diagram of an economy.',
    motif: 'An Edgeworth box: agent A’s indifference curves rise from the bottom-left corner, agent B’s from the top-right. Their tangencies form the contract curve (ochre); the endowment ω sits off it. Two people, two goods, the whole of general equilibrium and the seed of game theory.',
    orn: 'Quesnay zigzags along the borders; a prisoner’s dilemma matrix with the Nash cell gilded; a scatter with its regression line in the lower right: econometrics as the plate’s empirical margin.',
    comp: 'A diptych in one frame: theory large and engraved, data small and exact. The box is set square and centred in the right two thirds, like a technical plate.',
    type: 'Cinzel; ochre initial with an indifference curve; matrix and data in mono.',
    motion: 'Hover: the budget line through ω pivots from a wrong price to the Walrasian price, and the equilibrium point lights up on the contract curve. That is tâtonnement, price adjustment to equilibrium, shown as one rotation about ω.',
    impl: 'All SVG (≈20 KB). The pivot is a rotate transition on one line; the equilibrium is computed exactly for the Cobb–Douglas agents drawn.',
    system: 'Ochre is the brass of the site made matte: theory in pigment rather than metal. Your PhD direction (mathematical economics with Lean) shows as the strong ⊢ mark.',
    sub: 'Microeconomics: indifference maps. Game theory: extensive-form trees as branching ornament. Mechanism design: bid lines of an auction. Econometrics: regression with confidence bands. Mathematical economics: fixed-point diagrams (Brouwer, Kakutani), the natural home of Lean. Macro: the circular flow.' } },

{ id: 'ml', short: 'ML i Data Science', n: '§ III.3', stratum: 'III', title: ['Machine', 'Learning', 'i Data Science'], initial: 'M', epithet: 'Liber repraesentationis',
  subs: ['uczenie nadzorowane', 'uczenie głębokie', 'interpretowalność', 'inżynieria i wizualizacja danych', 'uczenie w aktuariacie'],
  persp: ['def', 'intu', 'comp', 'emp'], strong: ['comp', 'emp'],
  alt: 'two interleaved spirals of points over the level sets of a decision function',
  pal: { ground: '#0b0d10', c1: '#4fe3a0', c1b: '#4fe3a0', c2: '#ad63ee', c3: '#dfe9f1', c4: '#ad63ee', accent: '#4fe3a0', accent2: '#4fe3a0', ink: '#dfe9f1', frame: '#b89b5e' },
  sw: [['Graphite', '#0b0d10'], ['Signal green', '#4fe3a0'], ['Violet', '#ad63ee'], ['Ice', '#dfe9f1'], ['Panel', '#1a1d22']],
  spec: {
    concept: '<b>Liber repraesentationis: the book of representations.</b> The one plate that speaks the homepage’s language: instrument-panel green and violet, Op-art level sets.',
    insp: 'Op art (Bridget Riley) for the banded fields; plotter art (Vera Molnár) for points as marks; the homepage HUD for colour and type.',
    motif: 'The two-spirals problem, a classic benchmark that no linear model can solve. Points of two classes interleave; behind them the level sets of a decision function f = sin(θ − r) curl as Op-art bands, and the white boundary threads between the arms.',
    orn: 'A weight-matrix heatmap as the border; a pairs plot (the data-science half) in the margin; neuron nodes in the corners; the initial holds a miniature of the spirals.',
    comp: 'Centred motif with strong radial energy, text column at left: the most dynamic plate, as the closing chapter.',
    type: 'Chakra Petch for the title (the homepage button face), Plex Mono legends; the only plate without a serif display face.',
    motion: 'Hover: the points move into the learned representation (unrolled into phase and radius), where a single straight line separates the classes. That is what a network does, shown as a cross-fade between two exact point sets.',
    impl: 'Level sets as WebP (≈90 KB); point sets as two SVG layers cross-faded with opacity.',
    system: 'Ties the Notes section back to the homepage; green is used nowhere else in the atlas, so it stays the signature of computation with data.',
    sub: 'Supervised learning: decision boundaries of other models. Deep learning: architectures as layered diagrams. Interpretability: Shapley waterfall charts (your thesis). Data engineering: pipelines as flow diagrams. Actuarial ML: GLM next to gradient boosting on the same risk surface.' } }
];

/* shared nodes: concepts that belong to several disciplines */
const NODES = [
  ['Teoria miary', ['analiza', 'prob'], 'The language of probability; integrals and expectations are the same object.'],
  ['Algebra liniowa w statystyce', ['algebra', 'prob', 'ml'], 'Covariance matrices, projections, PCA, least squares.'],
  ['Stochastyczne równania różniczkowe', ['prob', 'dyn', 'fin'], 'Itô calculus, Black–Scholes, interest-rate models.'],
  ['Procesy Markowa', ['prob', 'informatyka', 'fin'], 'Multi-state life insurance models, MCMC, automata with probabilities.'],
  ['Uczenie statystyczne i GLM', ['prob', 'ml', 'econ', 'fin'], 'Pricing GLMs, regularisation, gradient boosting in insurance.'],
  ['Optymalizacja', ['analiza', 'econ', 'ml'], 'Convexity, Lagrange multipliers, gradient methods.'],
  ['Twierdzenia o punkcie stałym', ['analiza', 'econ', 'informatyka'], 'Brouwer and Kakutani for equilibria; a natural first target for Lean.'],
  ['Analiza numeryczna', ['analiza', 'informatyka', 'dyn'], 'Discretisation, stability, error of Euler-type schemes.'],
  ['Matematyka dyskretna i grafy', ['algebra', 'informatyka'], 'Combinatorics, graphs, generating functions.'],
  ['Teoria gier', ['econ', 'informatyka', 'prob'], 'Equilibria, mechanism design, algorithmic game theory.'],
  ['Szeregi czasowe', ['prob', 'econ', 'fin'], 'ARIMA, GARCH, cointegration; reserving and market risk.'],
  ['Teoria wiarygodności i modele bayesowskie', ['prob', 'fin'], 'Bühlmann credibility as a Bayesian estimator.'],
  ['Sterowanie optymalne', ['dyn', 'econ', 'fin'], 'Hamilton–Jacobi–Bellman, consumption and investment.']
];

const PERSP = [
  ['def', 'Definicja', 'Definitions and foundations'],
  ['proof', 'Dowód', 'Theorems and rigorous proofs'],
  ['intu', 'Intuicja', 'Geometric and intuitive pictures'],
  ['lean', 'Formalizacja', 'Formal verification in Lean 4'],
  ['comp', 'Obliczenia', 'Code, algorithms, numerical experiments'],
  ['emp', 'Empiria', 'Data and real applications']
];

DISC.push(
{ id: 'filozofia', short: 'Filozofia', n: '§ IV.1', stratum: 'IV', title: ['Filozofia'], initial: 'F', epithet: 'Liber quaestionum',
  subs: ['epistemologia', 'filozofia matematyki i nauki', 'filozofia ekonomii', 'metafizyka i filozofia umysłu', 'logika filozoficzna i etyka'],
  persp: ['def', 'proof', 'intu', 'lean'], strong: ['def', 'intu'],
  alt: 'a Porphyrian tree from substance to man, with the square of opposition and Plato’s divided line',
  pal: { ground: '#140b0e', c1: '#6b2d3c', c1b: '#8b3d50', c2: '#8b3d50', c3: '#e8e2d6', c4: '#9a8fa3', accent: '#c8a45a', accent2: '#e8e2d6', ink: '#efe9df', frame: '#b89b5e' },
  sw: [['Porphyry black', '#140b0e'], ['Porphyry', '#6b2d3c'], ['Marble', '#e8e2d6'], ['Slate violet', '#9a8fa3'], ['Gold', '#c8a45a']],
  spec: {
    concept: '<b>Liber quaestionum: the book of questions.</b> A plate cut in porphyry, the stone of imperial and philosophical portraits, carrying the oldest classification diagram in Western logic.',
    insp: 'The arbor porphyriana as drawn in medieval logic manuscripts (Porphyry’s Isagoge, 3rd century, via Boethius); Roman lapidary inscriptions; early modern philosophical printing in the Fell types.',
    motif: 'The Porphyrian tree: substance is divided by differentiae (corporeal or incorporeal, animate or inanimate, sensitive, rational, mortal) down to man and to individuals. Definition by genus and differentia is a path in a binary tree, so the plate is at once metaphysics, logic and the ancestor of the decision trees in § III.3.',
    orn: 'Plato’s divided line as the top and bottom border, its four segments (eikasia, pistis, dianoia, noesis) cut in one ratio so that the two middle segments are equal, a theorem hidden in epistemology. The Aristotelian square of opposition in the margin; three Euler circles in the corners.',
    comp: 'Vertical and symmetric where the rest of the codex is horizontal: the tree stands like a column in the right half, the chosen differentiae on the left in gold, the rejected ones on the right in grey.',
    type: 'Cinzel for the genera (lapidary capitals with the Latin V for U), IM Fell English italic for the differentiae, Cormorant for the rest.',
    motion: 'Hover: the path of definition gilds itself step by step, from SVBSTANTIA down to HOMO. Opacity only, staggered.',
    impl: 'All SVG (≈14 KB) over a porphyry texture (WebP ≈60 KB, or a CSS gradient if you prefer no image).',
    system: 'Porphyry is the only red-violet in the codex; gold appears only on the chosen path, the same gold as the foundations in Liber I.',
    sub: 'Epistemology: the divided line enlarged. Philosophy of mathematics: Frege’s and Hilbert’s formula notation. Philosophy of science: Hempel’s raven paradox as a Venn diagram. Philosophy of economics: Arrow’s conditions as a hexagon. Metaphysics and mind: Leibniz’s monads as nested circles. Logic and ethics: Kripke frames of possible worlds.' } },

{ id: 'lingwistyka', short: 'Lingwistyka', n: '§ IV.2', stratum: 'IV', title: ['Lingwistyka', 'i modele językowe'], initial: 'L', epithet: 'Liber sermonis',
  subs: ['lingwistyka teoretyczna', 'składnia, semantyka i gramatyki formalne', 'lingwistyka matematyczna', 'lingwistyka obliczeniowa i NLP', 'duże modele językowe'],
  persp: ['def', 'proof', 'intu', 'comp', 'emp'], strong: ['comp', 'emp'],
  alt: 'a sentence by Bruno Schulz with its dependency tree under the four arches of the Chomsky hierarchy',
  pal: { ground: '#15120f', c1: '#8a6a48', c1b: '#a07e58', c2: '#8a6a48', c3: '#9d8cf0', c4: '#6d5bd0', accent: '#e2a93b', accent2: '#efe4cc', ink: '#efe4cc', frame: '#b89b5e' },
  sw: [['Oak-gall black', '#15120f'], ['Iron-gall ink', '#8a6a48'], ['Vellum', '#efe4cc'], ['Ink violet', '#6d5bd0'], ['Saffron', '#e2a93b']],
  spec: {
    concept: '<b>Liber sermonis: the book of speech.</b> A manuscript page in iron-gall ink where one Polish sentence is analysed twice: by a grammarian and by a language model.',
    insp: 'Insular uncial script and ruled manuscript pages; Romanesque portals with nested archivolts; dependency diagrams from Lucien Tesnière to Universal Dependencies.',
    motif: 'The opening of Bruno Schulz’s “Sierpień” (1934), “W lipcu ojciec mój wyjeżdżał do wód”, written in uncial under four nested arches: the Chomsky hierarchy (regular ⊂ context-free ⊂ context-sensitive ⊂ recursively enumerable). Above the words, saffron arcs give its dependency tree in Universal Dependencies labels; the root is the verb. Structure, formal language classes and one real sentence in one composition.',
    orn: 'The SentencePiece word-boundary mark ▁ as the border, the way a modern tokenizer sees spaces; a Zipf rank–frequency plot in the margin (schematic, f ∝ 1/r); dependency arcs in the corners; a single arc inside the initial.',
    comp: 'Architectural: the arches stand on the sentence like a portal on its threshold; the text column at left, the portal in the right two thirds.',
    type: 'Uncial Antiqua for the sentence (the only uncial in the codex), Plex Mono for labels and tokens, Cinzel title.',
    motion: 'Hover: below each word its subword pieces appear (▁W ▁lip|cu ▁oj|ciec …), the same sentence as a language model reads it. The segmentation shown is illustrative; in production it would come from a real tokenizer.',
    impl: 'All SVG (≈18 KB) with the uncial face loaded only on this page, or the sentence converted to outlines so no font is needed.',
    system: 'Ink violet sits between the violet of § III.3 and the indigo of § II.1, which are exactly the two disciplines language models borrow from; saffron is the gold of the codex in ink form.',
    sub: 'Theoretical linguistics: X-bar trees. Syntax and semantics: lambda terms beside a parse. Formal grammars: a pushdown automaton. Mathematical linguistics: Zipf and Heaps laws from a real corpus. NLP: an attention matrix from a real model. Large language models: the transformer block as a cathedral elevation.' } }
);

/* v5 (Dec 2026): stochastic analysis gets a chapter of its own at the centre of the map */
DISC.push(
{ id: 'stoch', short: 'Analiza stochastyczna', n: '§ II.3', stratum: 'II', title: ['Procesy i analiza', 'stochastyczna'], initial: 'P', epithet: 'Liber motus incerti',
  subs: ['procesy stochastyczne', 'martyngały i całka Itô', 'stochastyczne równania różniczkowe', 'sterowanie stochastyczne', 'gry stochastyczne'],
  persp: ['def', 'proof', 'intu', 'lean', 'comp'], strong: ['proof', 'intu'],
  alt: 'the transition density of a double-well diffusion splitting from one point into two filaments, with its quantiles and sample paths',
  pal: { ground: '#130812', c1: '#a3237f', c1b: '#ff86d6', c2: '#ff7a5c', c3: '#ffc46b', c4: '#ff8d6b', accent: '#f25cc8', accent2: '#ffe0a8', ink: '#f8eaf0', frame: '#b89b5e' },
  sw: [['Ember black', '#130812'], ['Magenta', '#f25cc8'], ['Ember', '#ff7a5c'], ['Incandescent gold', '#ffc46b'], ['White heat', '#fff3d6']],
  spec: { concept: '<b>Liber motus incerti: the book of uncertain motion.</b> One stochastic differential equation seen three ways at once: as heat (its density), as engraving (its quantiles) and as single lives (its paths).' } }
);
/* v3 (Dec 2026): two "bucket" disciplines on the pillars — the natural world and the human being */
DISC.push(
{ id: 'fizyka', short: 'Fizyka', n: '§ IV.2', stratum: 'IV', title: ['Fizyka', 'i nauki przyrodnicze'], initial: 'F', epithet: 'Liber naturae',
  subs: ['mechanika klasyczna', 'fizyka statystyczna', 'mechanika kwantowa', 'biologia matematyczna i epidemiologia', 'chemia i nauki o Ziemi'],
  persp: ['def', 'intu', 'comp', 'emp'], strong: ['intu', 'emp'],
  alt: 'a ripple tank: a plane wave passes two slits and interferes; the intensity on the screen shows the fringes',
  pal: { ground: '#070d16', c1: '#1d4e89', c1b: '#2f6fb4', c2: '#f2c14e', c3: '#bfe3ff', c4: '#ff9e6b', accent: '#8fd3ff', accent2: '#bfe3ff', ink: '#e8f1f8', frame: '#b89b5e' },
  sw: [['Night water', '#070d16'], ['Deep wave', '#1d4e89'], ['Crest', '#bfe3ff'], ['Photon gold', '#f2c14e'], ['Cyan', '#8fd3ff']],
  spec: { concept: '<b>Liber naturae: the book of nature.</b> The double-slit experiment as a ripple tank: the one picture that holds waves, probability and measurement at once.' }
},
{ id: 'czlowiek', short: 'Nauki o człowieku', n: '§ V.2', stratum: 'V', title: ['Nauki', 'o człowieku'], initial: 'N', epithet: 'Liber hominis',
  subs: ['psychologia i psychometria', 'kognitywistyka', 'ekonomia behawioralna', 'obliczeniowe nauki społeczne', 'LLM jako badani'],
  persp: ['def', 'intu', 'comp', 'emp'], strong: ['emp', 'comp'],
  alt: 'a sociogram of four communities, a questionnaire item and the item characteristic curves of psychometrics',
  pal: { ground: '#081315', c1: '#0f5c66', c1b: '#1f8f99', c2: '#e88a5e', c3: '#f1e2cb', c4: '#e85d5d', accent: '#35c5cd', accent2: '#f1e2cb', ink: '#e9f3f2', frame: '#b89b5e' },
  sw: [['Deep water', '#081315'], ['Petrol', '#0f5c66'], ['Paper', '#f1e2cb'], ['Terracotta', '#e88a5e'], ['Turquoise', '#35c5cd']],
  spec: { concept: '<b>Liber hominis: the book of the human being.</b> People as a network, a mind as a questionnaire and a reaction time: the human sciences measured.' }
}
);
(() => {
  const order = ['analiza', 'algebra', 'informatyka', 'prob', 'dyn', 'stoch', 'fin', 'econ', 'ml', 'filozofia', 'fizyka', 'lingwistyka', 'czlowiek'];
  DISC.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const lg = DISC.find(d => d.id === 'lingwistyka'); lg.n = '§ V.1'; lg.stratum = 'V';
})();

/* full subdiscipline lists as they would appear on the plates (proposal; you decide the final set) */
const SUBS = {
  analiza: ['Analiza rzeczywista', 'Analiza zespolona', 'Teoria miary i całki', 'Analiza funkcjonalna', 'Topologia ogólna', 'Analiza numeryczna'],
  algebra: ['Algebra liniowa', 'Algebra abstrakcyjna', 'Teoria liczb', 'Geometria', 'Topologia algebraiczna'],
  informatyka: ['Logika matematyczna i podstawy', 'Teoria typów i Lean', 'Algorytmy i struktury danych', 'Teoria obliczeń i złożoność', 'Matematyka dyskretna i grafy', 'Bazy danych', 'Systemy i sieci', 'Kryptografia i bezpieczeństwo'],
  prob: ['Rachunek prawdopodobieństwa', 'Procesy stochastyczne', 'Statystyka matematyczna', 'Wnioskowanie bayesowskie', 'Statystyka wielowymiarowa', 'Szeregi czasowe'],
  dyn: ['Równania różniczkowe zwyczajne', 'Równania różniczkowe cząstkowe', 'Stochastyczne równania różniczkowe', 'Układy dynamiczne i chaos', 'Sterowanie optymalne'],
  fin: ['Matematyka finansowa', 'Instrumenty pochodne', 'Ubezpieczenia na życie', 'Ubezpieczenia majątkowe', 'Teoria ryzyka', 'Wypłacalność i sprawozdawczość'],
  econ: ['Mikroekonomia', 'Teoria gier', 'Teoria decyzji', 'Równowaga ogólna', 'Ekonomia matematyczna', 'Teoria aukcji i mechanism design', 'Ekonomia finansowa', 'Ekonomia behawioralna', 'Ekonometria', 'Makroekonomia'],
  ml: ['Uczenie nadzorowane', 'Uczenie głębokie', 'Modele probabilistyczne', 'Interpretowalność', 'Inżynieria danych', 'Wizualizacja danych', 'Uczenie maszynowe w aktuariacie'],
  filozofia: ['Epistemologia', 'Filozofia matematyki', 'Filozofia nauki', 'Filozofia ekonomii', 'Metafizyka', 'Filozofia umysłu', 'Logika filozoficzna', 'Etyka'],
  lingwistyka: ['Lingwistyka teoretyczna', 'Składnia i semantyka', 'Gramatyki formalne', 'Lingwistyka matematyczna', 'Lingwistyka obliczeniowa i NLP', 'Duże modele językowe', 'Reprezentacje języka']
};
const SLUG = { analiza: 'analiza', algebra: 'algebra-i-geometria', informatyka: 'informatyka', prob: 'probabilistyka', dyn: 'rownania-rozniczkowe', fin: 'mat-fin', econ: 'ekonomia', ml: 'uczenie-maszynowe', filozofia: 'filozofia', lingwistyka: 'lingwistyka' };

/* typed relationships: each shared concept has one type */
const RTYPES = {
  fund: ['Fundamentalne', 'one discipline supplies the language of another', '#d9c08e', ''],
  meth: ['Metodologiczne', 'a method shared by several disciplines', '#8fb7c9', '7 5'],
  appl: ['Teoria → zastosowanie', 'theory meeting practice', '#d98b52', '12 4 2 4'],
  comp: ['Obliczeniowe', 'algorithms, numerics, machines', '#e0624a', '1.5 4.5'],
  epi: ['Epistemologiczne', 'what we know and how: philosophy looking at a field', '#b9a7d6', '']
};
const NODES2 = [
  ['Teoria miary', ['analiza', 'prob'], 'fund'],
  ['Algebra liniowa w statystyce', ['algebra', 'prob', 'ml'], 'fund'],
  ['Teoria informacji', ['prob', 'lingwistyka', 'ml'], 'fund'],
  ['Punkt stały i równowaga', ['analiza', 'econ', 'informatyka'], 'fund'],
  ['Matematyka dyskretna i grafy', ['algebra', 'informatyka'], 'fund'],
  ['Stochastyczne równania różniczkowe', ['prob', 'dyn', 'fin'], 'meth'],
  ['Procesy Markowa', ['prob', 'informatyka', 'fin'], 'meth'],
  ['Optymalizacja', ['analiza', 'econ', 'ml'], 'meth'],
  ['Teoria gier', ['econ', 'informatyka', 'prob'], 'meth'],
  ['Sterowanie optymalne', ['dyn', 'econ', 'fin'], 'meth'],
  ['Semantyka formalna', ['lingwistyka', 'informatyka', 'filozofia'], 'meth'],
  ['Uczenie statystyczne i GLM', ['prob', 'ml', 'econ', 'fin'], 'appl'],
  ['Szeregi czasowe', ['prob', 'econ', 'fin'], 'appl'],
  ['Wiarygodność i modele bayesowskie', ['prob', 'fin'], 'appl'],
  ['Analiza numeryczna', ['analiza', 'informatyka', 'dyn'], 'comp'],
  ['Gramatyki formalne i automaty', ['lingwistyka', 'informatyka'], 'comp'],
  ['Modele językowe', ['lingwistyka', 'ml'], 'comp'],
  ['Logika i podstawy matematyki', ['filozofia', 'informatyka', 'analiza'], 'epi'],
  ['Interpretacje prawdopodobieństwa i indukcja', ['filozofia', 'prob'], 'epi'],
  ['Racjonalność i teoria decyzji', ['filozofia', 'econ', 'prob'], 'epi'],
  ['Umysł, znaczenie i sztuczna inteligencja', ['filozofia', 'lingwistyka', 'ml'], 'epi']
];
