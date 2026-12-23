# Per-discipline overrides (optional)

Most discipline styling is generated from `config/disciplines.json`, so you
should rarely need this folder.

If one plate needs a hand-made tweak, create `css/disciplines/<id>.css`
(e.g. `ml.css`). `build/build.py` appends it right after that discipline's
token block. You can use the same placeholders as the other source files:

```css
/* css/disciplines/ml.css — example */
{{SCOPE}} {{BODY}} {{GROUP}} > .wp-block-kubio-button__outer:has(> a[href*="machine-learning" i]) .wp-block-kubio-button__text {
  letter-spacing: .04em !important;
}
```

Discipline ids: `analiza`, `algebra`, `informatyka`, `prob`, `dyn`, `stoch`,
`fin`, `econ`, `ml`, `filozofia`, `lingwistyka`.
