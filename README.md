# Decision Curve Analysis, explained

An interactive, intuition-first explainer of **Decision Curve Analysis** (Vickers
& Elkin, 2006), pitched at a graduate-biostatistics reading level.

**Live:** https://macsermkiat.github.io/DCA/

A model can post a high AUC and still be clinically useless — or harmful — at the
threshold probabilities where treatment decisions are actually made. This site
builds the intuition for **net benefit** and the **decision curve**, then hands
you a live playground that rebuilds the paper's Figure 2 by hand from a
calibrated, 902-patient synthetic SVI cohort.

## What it covers

- **Threshold probability** as a declared exchange rate between a false negative
  and a false positive (`pt/(1-pt)`), with an interactive balance-scale figure.
- **Net benefit** earned with a worked example before the formula, then the
  formula, the 2×2, and the treat-all / treat-none reference lines.
- **The playground**: one coupled slider drives a synced 2×2, a live net-benefit
  readout, and the decision curve versus treat-all and treat-none — with the
  clinically sensible band shaded and a "matches the paper" check beside the
  live values.

## Faithfulness to the paper

The math engine reproduces the published source within documented tolerances
(see [`docs/provenance.md`](docs/provenance.md) for the pinned numbers):

- `n = 902`, `events = 87`, prevalence pinned at exactly 87/902.
- **Table 1**: at `pt = 10%` the 2×2 is TP=65, FP=225, FN=22, TN=590.
- **Table 2**: every model net-benefit row reproduced within ±0.005; treat-all
  matches the closed form exactly.
- Predicted-risk range 1.8%–84.3%; AUC ≈ 0.80.

The 902-patient cohort is generated **deterministically** by a seeded PRNG from
an explicit calibration table, frozen to `src/data/svi-cohort.json`, and read at
runtime — the app never calls the generator. A snapshot-integrity test fails loud
if the generator ever drifts from the committed JSON.

## Tech

Vite + React + TypeScript · React Router (HashRouter, host-agnostic) · D3
submodules (`d3-scale`, `d3-shape`) for math with React-rendered SVG ·
build-time KaTeX (HTML + MathML; no runtime shipped) · Vitest + Testing Library
· Playwright. No backend, no analytics, no tracking.

## Develop

```bash
npm install
npm run dev          # local dev server
npm test             # unit + integration (Vitest)
npm run e2e          # Playwright (builds + previews first)
npm run typecheck
npm run build        # production build (set VITE_BASE for a sub-path host)
npm run gen:cohort   # regenerate the frozen cohort (dev tooling only)
npm run gen:formulas # re-render the KaTeX formulas (dev tooling only)
```

The math engine is pure TypeScript (`src/engine/`) — numbers in, numbers out,
no React or DOM — and carries the correctness burden (formula hand-fixtures,
cohort calibration, snapshot integrity). The geometry layer (`src/charts/
geometry.ts`) turns numbers into SVG paths and is unit-tested as a pure function.

## Deploy

Static SPA to **GitHub Pages** via `.github/workflows/deploy.yml` (build type:
GitHub Actions). The Vite base path is driven by one env var (`VITE_BASE`, set to
`/DCA/` in CI). HashRouter keeps deep-link refresh from 404-ing on a static host;
`public/404.html` is a real 404 page for unknown paths.

## Accessibility (WCAG 2.2 AA)

- One reusable accessible chart primitive: lines differ by **stroke pattern +
  inline end-labels**, never colour alone (greyscale-safe), with a "view as data
  table" alternative for every chart.
- All controls keyboard-operable with visible focus; the threshold slider is a
  native range input (arrows / Home / End / PageUp / PageDown) exposing
  `role="slider"` + `aria-valuetext`.
- Net-benefit / 2×2 readouts announce settled values via a debounced
  `aria-live="polite"` region; focus moves to the page `<h1>` on route change.
- Colour contrast verified ≥ AA for all text and graphical pairings; KaTeX emits
  MathML with a plain-language container label; `prefers-reduced-motion` disables
  the figure animations; 44×44px touch targets.

## Figure provenance

Every figure is **recreated from scratch** with original styling and original
synthetic data — never traced or screenshotted from the paper. The decision curve
is the **raw empirical** (stepwise) curve, not the paper's smoothed Figure 2; raw
counts are what reproduce Table 2 exactly, and this is stated on the page. The
source PDF is **not** committed (it is referenced by DOI + PMC).

## Citation

Vickers AJ, Elkin EB. "Decision Curve Analysis: A Novel Method for Evaluating
Prediction Models." _Medical Decision Making._ 2006;26(6):565–574.
doi:10.1177/0272989X06295361 · PMC2577036.

**APA**

> Vickers, A. J., & Elkin, E. B. (2006). Decision curve analysis: A novel method
> for evaluating prediction models. _Medical Decision Making, 26_(6), 565–574.
> https://doi.org/10.1177/0272989X06295361

**BibTeX**

```bibtex
@article{vickers2006dca,
  title   = {Decision Curve Analysis: A Novel Method for Evaluating Prediction Models},
  author  = {Vickers, Andrew J. and Elkin, Elena B.},
  journal = {Medical Decision Making},
  volume  = {26},
  number  = {6},
  pages   = {565--574},
  year    = {2006},
  doi     = {10.1177/0272989X06295361},
  pmid    = {17099194},
  pmcid   = {PMC2577036}
}
```

This explainer is an independent educational recreation; it is not affiliated
with or endorsed by the authors.

## License

[MIT](LICENSE) for this project's code, copy, and recreated figures. The 2006
paper is the intellectual source and is cited, not redistributed.

Built by Sermkiat Lolak, MD, PhD · Part of ProtoCol Interactive Methodology Explainers — plan your full study protocol & validated sample size at https://www.protocol.med
