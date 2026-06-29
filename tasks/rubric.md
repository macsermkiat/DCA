# DCA explainer — evaluation rubric (v1)

Four domains. Each is scored **0–100** by a dedicated judge against the criteria
below; the project target is **≥ 90 in every domain**. Judges must cite concrete
evidence (file:line or screenshot), list point deductions, and give specific,
actionable fixes — not vibes.

> Scoring discipline: start at 100 and subtract for defects. A criterion "met"
> loses 0; partial loses part of its weight; absent/wrong loses all of it.
> LLM judge panels are noisy (~±6/run); a stable ≥90 average is the realistic
> ceiling, so do not invent deductions to seem rigorous, and do not inflate.

## Domain A — Correctness & faithfulness (weight 100)

- (30) Net-benefit math is correct; `NB = TP/n − (FP/n)(pt/(1−pt))`, treat-all,
  treat-none, AUC, classification at `risk ≥ pt`.
- (25) Reproduces the paper: Table 1 (65/225/22/590 at 10%), Table 2 model column
  within ±0.005, prevalence pinned 87/902, range 1.8–84.3%, AUC ≈ 0.80.
- (15) pt=0 / pt=1 guarded (no NaN/Infinity); fails loud on bad input.
- (15) Frozen deterministic cohort; snapshot-integrity guard; engine pure.
- (15) No uncited or overclaimed clinical statements; raw-vs-smoothed disclosed.

## Domain B — Understandability / pedagogy (weight 100)

- (25) Intuition-first ordering: threshold → net benefit → playground; each
  concept is available before it is needed.
- (20) Worked numeric example precedes the formula; the formula feels earned.
- (20) Graduate-biostatistics voice: precise, not padded, assumes the right
  background without hand-holding or talking down.
- (20) The headline idea (accurate ≠ useful; threshold does double duty; read
  vertically) is made explicit and memorable.
- (15) Figures and copy actively aid understanding (labels, captions, callouts).

## Domain C — UX / UI & visual design (weight 100)

- (25) Clear visual hierarchy and layout; the hero playground reads at a glance.
- (20) Polished, cohesive design system (type pairing, spacing, colour, cards);
  not generic-AI (no side-tab tells, no centered-everything sludge).
- (20) The playground feels responsive and legible; chart is clean and labelled.
- (20) Responsive at mobile width; nav/step-bar/prev-next aid orientation.
- (15) Microcopy, empty/loading states, and affordances are considered.

## Domain D — Accessibility (WCAG 2.2 AA) (weight 100)

- (25) Keyboard: every control operable, visible focus, logical order, skip link.
- (20) Charts: stroke-pattern + end-labels (not colour alone); data-table alt.
- (20) Screen reader: semantic tables, aria-live readout, MathML + plain-language
  label, role/labels correct.
- (20) Contrast ≥ AA for text and graphical objects (both verified).
- (15) Focus moves to `<h1>` on route change; reduced-motion respected; 44px
  touch targets.

## Evidence pointers for judges

- Live: https://macsermkiat.github.io/DCA/
- Screenshots: `test-results/{intro,threshold,net-benefit,playground}.png`
- Engine + tests: `src/engine/**`, `src/charts/geometry.ts`
- UI: `src/pages/**`, `src/components/**`, `src/charts/**`, `src/styles/**`
- Provenance / pinned numbers: `docs/provenance.md`
