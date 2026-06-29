# Evaluation scorecard — judge/rubric loop

Rubric: [`tasks/rubric.md`](./rubric.md) (kept **stable across iterations** so the
scores are comparable — changing the instrument mid-loop would confound the
measurement). Four domains, each scored 0–100 by an independent judge against
concrete evidence (code + screenshots + `npm test`). Target: **≥ 90 every domain**.

## Results by iteration

| Domain | Iter 1 | Iter 2 | Iter 3 | Target |
| ------ | ------ | ------ | ------ | ------ |
| A — Correctness & faithfulness | 95 | 96 | 96 | ≥90 ✅ |
| B — Understandability / pedagogy | 92 | 91 | 91 | ≥90 ✅ |
| C — UX / UI & visual design | 88 | 89 | 90 | ≥90 ✅ |
| D — Accessibility (WCAG 2.2 AA) | 95 | 94 | 95 | ≥90 ✅ |

All four domains clear the bar. (Iter 3 re-judged only the changed domains C and D;
A and B carry forward from iter 2.)

## What each pass changed (app + judges)

- **Iter 1 → 2** (driven by the panel's findings): carded the confusion matrix and
  unified panel elevation (UX cohesion); decoupled the treat-all series colour from
  the burnt-orange UI accent (brick red) and neutralised the band; hardened narrow
  widths and verified at 375px; Threshold page reordered to lead with the concrete
  "9×" before the algebra; softened the "rebuilds Figure 2" claim; 44px step-bar dots.
- **Iter 2 → 3**: fully custom-styled the range slider (no default widget); anchored
  the treat-none chart label inline so it no longer collides with the model label;
  mobile 3-up readout + compact header; added a debounced `aria-live` region for the
  2×2 counts; enlarged in-SVG axis text for small screens.

## Noise ceiling (surfaced, not chased)

LLM judge panels swing ≈ ±6 per run; a stable ≥90 average is **noise-limited**, not a
craft gap. Domain C climbed 88 → 89 → 90 with each pass yielding a real, defensible
fix, but the final residual deductions are minor, partly subjective, or inherent
(scaled fixed-aspect SVG axis text on phones; the warm-red treat-all sharing a colour
family with the warm UI accent; an Apple-first serif stack). Per that lesson the loop
is **capped here** rather than grinding for ±1–2 noise points: all domains meet the
target and the remaining items are documented, not hidden.

## Carried-forward backlog (real, deferred — not blockers)

- Tighten the cohort's sub-10% bands so the Table 2 model column straddles the paper
  values instead of riding slightly high (AUC would settle nearer 0.80). Disclosed in
  `docs/provenance.md`.
- Consolidate the two `aria-live` regions (NB + 2×2) into one settled announcement.
- A genuinely responsive chart re-layout (bigger fonts / fewer ticks) for phones.
- Stretch scope from the PRD remains deferred: `/compare`, `/sandbox`, `/recap`,
  animated figure set, dark mode, advanced "fixed binary test" toggle.
