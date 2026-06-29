# Handoff: "Decision Curve Analysis, explained" — interactive student website

> Purpose of this file: a self-contained context seed for a FRESH session. Read this
> top-to-bottom, then run `/to-prd` to turn it into a PRD in the issue tracker.
> Nothing has been built yet. This is a vetted, judge-reviewed PLAN, not code.

---

## 1. One-line goal

Build an interactive, image-rich educational website that teaches **Decision Curve
Analysis (DCA)** to **students**, anchored to the founding paper. The hero is a live
"decision curve" playground that rebuilds the paper's Figure 2 by hand and lets students
see why a high-AUC model can still be clinically useless.

## 2. Source paper (the oracle)

- Vickers AJ, Elkin EB. **"Decision Curve Analysis: A Novel Method for Evaluating
  Prediction Models."** *Medical Decision Making.* 2006;26(6):565-574. DOI:
  10.1177/0272989X06295361. Memorial Sloan-Kettering.
- Local copy: `nihms74373.pdf` (NIHMS author manuscript) in the project root.
- PMC: https://pmc.ncbi.nlm.nih.gov/articles/PMC2577036/

### Core concept
Accuracy metrics (sensitivity, specificity, AUC) do not tell you whether a prediction
model is clinically USEFUL. DCA computes **net benefit** across a range of **threshold
probabilities** (pt). The threshold probability is the risk at which a patient/clinician
would opt for treatment; it encodes how they weigh a false negative vs a false positive.

### Math (verified correct by review)
- Net benefit: `NB(pt) = TP/n - (FP/n) * (pt/(1-pt))`
- For a given pt, classify positive if **predicted risk >= pt**. The threshold does
  DOUBLE DUTY: it is the classification cutoff AND the false-positive exchange rate.
- Treat-all: `NB_all(pt) = prevalence - (1-prevalence) * (pt/(1-pt))`
- Treat-none: `NB = 0`
- Read the curve VERTICALLY: at a fixed pt, the highest line is the best strategy.
- Units of net benefit: "net true positives per patient" (NB=0.044 means 4.4 net true
  positives per 100 patients, with FPs converted onto the TP scale via the exchange rate).

### Worked example (must reproduce exactly)
Predicting seminal vesicle invasion (SVI) in **902** prostate-cancer patients (model from
stage, grade, PSA). Pin these:
- Events = **87**, n = **902** (prevalence = 87/902 = 9.645%; the paper's "9.6%" is
  rounding — pin 87/902, do NOT use 0.096 or you fail your own treat-all test).
- AUC ~ 0.80; predicted-risk range 1.8%-84.3%.
- At pt = 10%: TP=65, FP=225, FN=22, TN=590 -> NB(model)=0.044, NB(treat-all)=-0.0039,
  NB(treat-none)=0. (Recomputed and confirmed in review.)
- Clinically sensible pt range for SVI is LOW (single digits to ~10-20%) because a missed
  invasion (FN) is judged worse than over-treatment (FP). Verify the exact surgical
  framing (seminal-vesicle-tip preservation; FP harm = unnecessary aggressive dissection
  with incontinence/impotence risk; FN harm = inadequate cancer resection) against the
  paper before publishing; do not overclaim surgical specifics.

## 3. Locked design decisions (from a grilling session)

| Decision | Choice |
|---|---|
| Audience | Students learning the concept; intuition-first, worked example, play-with-it |
| Hero | Live decision-curve playground rebuilding Figure 2 |
| Data | Paper-calibrated synthetic 902-patient SVI cohort (default) + two-Gaussian sandbox |
| Stack | Vite + React + TypeScript, React Router, project-local node_modules |
| Charts | D3 (d3-scale, d3-shape submodules) + React-rendered SVG (React owns DOM, D3 does math) |
| Math typesetting | KaTeX, rendered at BUILD time (drop ~70KB runtime) |
| Structure | Multi-page, one concept per route, deep-linkable, step-bar + prev/next |
| Visual | Friendly EdTech: rounded cards, soft shadows, warm accent palette, step badges; light default + dark toggle (dark = stretch) |
| Imagery | All vector SVG: decision tree, animated 2x2 grid, FP-vs-FN balance scale, live recreations of Figs 2-6 |
| Testing | TDD-hard on a pure-TS math engine (reproduce paper numbers); light smoke tests on UI |
| Deploy | Static build + SPA-fallback config + deploy docs (the human deploys; no auto-deploy) |
| i18n | English only (explicit non-goal) |
| Analytics | None (privacy by default) |

## 4. Pages (revised for pedagogy)

1. `/` Intro — hook "Is your model accurate, or is it USEFUL?" + an orienting labeled
   thumbnail of a decision curve ("by the end you'll read this chart").
2. `/problem` — why AUC/sens/spec miss clinical value (SVI setup).
3. `/threshold` — threshold probability = weighing FN vs FP; animated balance scale tied
   to the exact algebra (harm:benefit = pt/(1-pt)).
4. `/net-benefit` — FIRST a concrete numeric worked example by hand, THEN the formula via
   KaTeX, THEN the animated 2x2 grid. Explicitly introduce treat-all AND treat-none here
   (the playground's three lines are uninterpretable without this). State NB units, the
   no-cross-pt-comparison rule, and why treat-all goes negative.
5. `/playground` (HERO) — single COUPLED slider by default (cutoff == pt). Synced 2x2
   table, live NB readout, decision curve vs treat-all/treat-none, shaded clinical pt
   band, "matches the paper" check (shows Vickers & Elkin Table 2 values beside computed).
   Guided first-run locks one control at a time. "Advanced: fixed binary test" toggle
   unlocks a separate cutoff with copy explaining it is only valid for a fixed binary
   test, never for a continuous risk model. (STRETCH for advanced toggle.)
6. `/compare` (STRETCH) — higher-AUC-not-always-better; construct an honest crossover
   (lower-AUC model wins only inside a labeled clinical band). Cite as broader DCA
   literature, NOT as the 2006 paper's headline result.
7. `/sandbox` (STRETCH) — two-Gaussian generator (prevalence + separation sliders).
   Convert marker -> calibrated Bayes posterior P(D|x); show a mini-calibration check.
   Mark as "Explore further / advanced."
8. `/recap` (STRETCH) — when to use DCA, limitations, citation, printable summary card.

## 5. Math engine spec (the part that must be correct)

Pure TS, framework-agnostic, no React/DOM. Public API returns numbers/arrays only;
a separate chart geometry layer converts to SVG paths.
- `netBenefit(tp, fp, n, pt)` = `tp/n - (fp/n) * (pt/(1-pt))`
- `treatAll(prevalence, pt)`, `treatNone()` reference lines
- `decisionCurve(cohort, ptGrid)` — RAW empirical, pointwise: at each pt classify
  positive if predicted risk >= pt, count TP/FP, compute NB. (Render the raw stepwise
  curve; the paper's smooth Figure 2 is a smoothed rendering — we show raw for honesty
  and because Table 2 reproduction is well-defined on raw counts. Note this on the page.)
- `generateSVICohort(seed)` — DETERMINISTIC via a seeded PRNG (mulberry32/seedrandom,
  NOT Math.random). Build-time script in `scripts/`, output frozen to
  `src/data/svi-cohort.json`. App reads JSON at runtime; never calls the generator.
- `twoGaussian(...)` — sandbox generator; marker -> Bayes posterior for calibrated risk.

### Cohort generation strategy (defuse the rabbit hole)
Do NOT "sample and pray / tune until tests pass." Construct deterministically:
1. Fix n=902, events=87 (locks prevalence and the entire treat-all line exactly).
2. Build a calibration table (probability bins with integer patient/event counts) so you
   have direct integer control of the 2x2 at every threshold.
3. Shape bin event-rates (logit-normal/beta) to AUC ~ 0.80 and predicted-prob range
   [1.8%, 84.3%] (set min/max bin midpoints exactly).
4. Local integer adjustment to nail TP=65/FP=225 at cutoff 0.10 (a tiny terminating
   search, not a global re-tune).
5. Freeze and commit the 902 (prob, outcome) rows. Generator is one-time dev tooling.

### Tolerance policy (write into tests)
- Exact (+-0): n=902; events=87; treat-all at all pt.
- Tight (+-0.001 absolute NB): model NB at published thresholds (pt=10% -> 0.044);
  treat-all at 10% -> -0.0039.
- Loose, documented: AUC = 0.80 +- 0.01; range min<=1.8% / max>=84.3%; each Table 2 row
  within +-0.005 absolute NB.
- Add a snapshot-integrity test: running the generator at the seed deep-equals the
  committed JSON (drift fails loud).
- Guard pt=1 (division by zero) and pt=0 with explicit tests (no silent NaN/Infinity).
- Separate test suites: (1) formula correctness on tiny hand-computed fixtures
  (independent of the cohort), (2) cohort calibration assertions.

## 6. Accessibility requirements (WCAG 2.2 AA; first-class, not afterthought)

Build ONE accessible chart primitive and reuse it. Must-fix:
- Sliders keyboard-operable (arrows/PageUp-Down/Home/End), `role="slider"` + aria-value*
  + `aria-valuetext`. Drag is an enhancement, never the only path.
- `aria-live="polite"` on NB/2x2 readouts; debounce ~300ms so it announces settled values.
- Curves differentiated by stroke pattern (solid/dashed/dotted) + inline end-labels, not
  color alone. Test in grayscale.
- Every chart has a screen-reader-reachable data-table alternative ("view as table").
- Focus management: move focus to the new page `<h1>` on route change.
- `prefers-reduced-motion`: disable/crossfade the balance-scale and 2x2 animations.
- KaTeX: enable MathML output + container `aria-label` plain-language reading.
- 2x2 grid as a semantic `<table>` (or hidden synced table if SVG-animated).
- Color contrast measured in BOTH themes (warm palette is a contrast risk); 44x44px touch
  targets for slider thumbs and nav on touch viewports.

## 7. Architecture notes

- Suggested `src/` layout: `engine/` (netBenefit, decisionCurve, referenceLines,
  cohort/{prng, generateSVICohort, twoGaussian}, types, index) | `data/`
  (svi-cohort.json, paper-fixtures.ts) | `charts/` (DecisionCurveChart, Axis, GridLines,
  DraggableThreshold, geometry.ts, useChartScales) | `components/` (ConfusionMatrix,
  NetBenefitReadout, Slider, StepBar, PrevNext, Formula, ThemeToggle) | `pages/` (one per
  route) | `hooks/` (usePlaygroundState with URL search-param sync, useRafThrottle,
  useTheme) | `app/` (router with configurable basename). `scripts/generate-cohort.ts`
  build-time only. Invariant: engine returns numbers; `charts/geometry.ts` makes paths.
- Routing/deploy: default **HashRouter** for host-agnostic static deploys; do a day-1
  deploy spike to the chosen host (e.g., GitHub Pages subpath) to flush base-path / SPA
  fallback / refresh-404 issues. Drive Vite `base` from one env var.
- Drag hot-path: pre-sort cohort by predicted risk once; classify at a threshold via
  cumulative counts / binary search (O(log n)); memoize the static full curve; only the
  moving marker + single 2x2 recompute on pointermove; rAF-throttle handlers; render
  curve/cohort as single SVG paths, not per-row nodes.
- State: plain useState/useReducer + useMemo; encode playground state in URL search params
  for shareable deep links. No global store.
- Dependencies (keep lean): react, react-dom, react-router-dom, d3-scale, d3-shape,
  katex (build-time), a seeded-PRNG util; dev: vite, typescript, vitest,
  @testing-library/react, playwright (smoke/screenshot). visx is an optional alternative
  to hand-rolling axes/ticks — decide during build.

## 8. MVP vs Stretch

**MVP (ship first, the hero vertical slice):**
- Pure-TS math engine + frozen SVI cohort + formula tests + Table-2 calibration tests.
- `/playground` fully working and keyboard-accessible (coupled slider default).
- `/` (intro, absorbing the /problem framing), `/threshold`, `/net-benefit` with real
  drafted content + their figure recreations.
- Light theme; baseline a11y (semantic HTML, keyboard controls, chart data-table
  fallback, AA contrast, focus management, reduced-motion).
- Deploy to ONE target with SPA fallback + 404, deployed early.
- README, LICENSE, citation, figure-provenance note.

**Stretch:** `/compare` (with a numeric crossover prototype gate), `/sandbox` (calibrated
Gaussian + edge-case handling), `/recap`, full animated figure set (Figs 3-6, animated
2x2, balance scale), dark mode, advanced "fixed binary test" toggle, multi-host deploy
docs, shareable-URL polish, Playwright interaction suite, progress persistence, glossary
tooltips, printable summary, optional narration.

## 9. Cross-cutting workstreams (don't forget)

- **Content/copy**: lesson prose, voice/tone, define exact student reading level
  (undergrad / med / grad biostat — pick one). Glossary (threshold probability, net
  benefit, prevalence, sensitivity, specificity, AUC, calibration, treat-all/none).
- **Licensing/attribution**: add repo LICENSE; recreate ALL figures from scratch with own
  styling + own synthetic data (never trace/screenshot originals); add a provenance note;
  cite Vickers & Elkin 2006 (BibTeX + APA); verify NIHMS PDF hosting terms (consider not
  committing the PDF). `/compare` citation must be the broader DCA literature, not 2006.
- **Web hygiene**: favicon, per-route `<title>`, meta description, Open Graph/Twitter
  cards (it will be shared in courses), a real 404 page, README.
- **States**: error/empty/loading, especially sandbox degenerate inputs (AUC->0.5,
  identical Gaussians, NaN).

## 10. Acceptance criteria / definition of done

Math: NB formula verified on >=3 tiny hand fixtures; frozen cohort reproduces every
Table 2 row within tolerance; treat-all/none exact; prevalence=87/902 asserted; generator
one-time and out of the build. Hero: playground recreates Figure 2; controls update curve
correctly within latency budget; integration test (not just smoke) that playground values
match engine; sandbox handles degenerate inputs without NaN/crash. A11y: all controls
keyboard-operable with visible focus + labels; every chart has SR data-table/text
alternative; AA contrast; reduced-motion respected. Content/legal: every page reviewed for
DCA accuracy; no uncited claims; LICENSE + provenance + correct citations present. Deploy:
deployed URL loads; deep-link refresh on `/playground` does not 404 (verified live);
favicon/title/meta/OG/404/README present; sliders usable at mobile width.

## 11. Revised build order

0. Pin facts & policy: verify Table 2 against the PDF; reconcile 87/902; write
   licensing/attribution + transparency notes; fix the student reading level and voice.
   (Content workstream starts now, in parallel.)
1. Scaffold Vite+React+TS, router, design tokens, layout/nav — AND deploy the empty
   skeleton immediately; verify base path + SPA fallback + deep-link refresh + 404. Stand
   up the Playwright harness now.
2. Math engine + frozen cohort: formula tests on tiny fixtures (red->green) -> time-boxed
   generator spike -> freeze fixture -> calibration tests. Decide raw-vs-smoothed (raw)
   and test it.
3. Vertical slice = `/playground` wired to the engine, with the accessible chart
   primitive built here. Re-deploy and validate end-to-end. THIS IS THE MVP GATE.
4. MVP lesson pages (`/`, `/threshold`, `/net-benefit`) with real drafted content + figure
   recreations.
5. MVP done: baseline a11y pass; README/LICENSE/meta/OG/favicon; playground integration
   tests; ship.
6. Stretch in priority order: `/compare` (numeric prototype gate) -> `/sandbox` (edge
   cases) -> `/recap` -> animations -> dark mode -> advanced toggle -> multi-host docs ->
   Playwright interaction suite.

## 12. Open decisions for the PRD author to surface

- Exact student reading level / course context (undergrad vs med vs grad biostat).
- Deploy host choice (the docs target GitHub Pages + Netlify/Vercel; pick a primary).
- Whether to keep the committed PDF in the repo given licensing.
- visx vs hand-rolled axes.
