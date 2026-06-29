# Provenance, pinned facts, and licensing policy

This file is the authoritative record of (a) the numbers the engine must
reproduce, (b) how figures are sourced, and (c) the licensing posture. It backs
build-order Step 0 ("pin facts & policy").

## Source paper (the oracle)

Vickers AJ, Elkin EB. "Decision Curve Analysis: A Novel Method for Evaluating
Prediction Models." _Medical Decision Making._ 2006;26(6):565–574.
DOI: `10.1177/0272989X06295361` · PMC: `PMC2577036`
(https://pmc.ncbi.nlm.nih.gov/articles/PMC2577036/).

**The source PDF is NOT committed to this repository** (NIHMS author manuscript;
we do not redistribute it). It is referenced by DOI + PMC only. `.gitignore`
blocks `*.pdf` to enforce this.

## Pinned facts — verified against the paper (Tables 1 & 2)

Worked example: predicting seminal vesicle invasion (SVI) in 902 prostate-cancer
patients; model uses stage, grade, and PSA.

- **n = 902**, **events = 87**. Prevalence = 87/902 = 9.6452%.
  Pin the integers 87/902 exactly — never substitute 0.096, or the treat-all
  reference line drifts and its own test fails.
- Predicted-risk range: **1.8% to 84.3%**. Model AUC ≈ 0.80.
- Net benefit formula: `NB = TP/n − (FP/n) · (pt/(1−pt))`.
- Classify positive iff predicted risk **≥ pt**. The threshold does double duty:
  classification cutoff AND false-positive exchange rate.

### Table 1 — 2×2 at pt = 10% (positivity criterion ≥ 10%)

|              | SVI = Yes | SVI = No |
| ------------ | --------- | -------- |
| Model ≥ 10%  | TP = 65   | FP = 225 |
| Model < 10%  | FN = 22   | TN = 590 |

Check: 65 + 22 = 87 events; 225 + 590 = 815 non-events; total 902.
NB(model, 10%) = 65/902 − (225/902)(0.1/0.9) = **0.0443**.
NB(treat-all, 10%) = 87/902 − (815/902)(0.1/0.9) = **−0.0039**.
NB(treat-none) = 0.

### Table 2 — net benefit by threshold (the calibration gold)

The frozen cohort must reproduce the **Prediction Model** column within ±0.005
absolute NB; the **Treat All** column must match the closed-form `treatAll()`
exactly (to rounding).

| pt (%) | Treat All | Prediction Model | Advantage (NB) | Reduction in avoidable surgeries / 100 |
| ------ | --------- | ---------------- | -------------- | -------------------------------------- |
| 1      | 0.087     | 0.087            | 0.000          | 0                                      |
| 2      | 0.078     | 0.078            | 0.000          | 0                                      |
| 3      | 0.069     | 0.072            | 0.004          | 13                                     |
| 4      | 0.059     | 0.066            | 0.007          | 17                                     |
| 5      | 0.049     | 0.062            | 0.013          | 25                                     |
| 6      | 0.039     | 0.059            | 0.020          | 31                                     |
| 7      | 0.028     | 0.056            | 0.027          | 36                                     |
| 8      | 0.018     | 0.053            | 0.035          | 40                                     |
| 9      | 0.007     | 0.048            | 0.041          | 41                                     |
| 10     | −0.004    | 0.044            | 0.048          | 43                                     |

Extra reference point (paper text, pt = 2%): treat-all = 0.0780, model = 0.0782
— model and treat-all are nearly identical at the low end because the model's
minimum predicted risk is 1.8%. The frozen cohort reproduces this within the
±0.005 policy (it computes treat-all = 0.0780 and model ≈ 0.0797), not to the
paper's fourth decimal; the calibration tests assert the ±0.005 tolerance, not
the exact text value. (Note: the calibrated cohort lands at AUC ≈ 0.81, the top
of the 0.80 ± 0.01 band — a genuinely calibrated cohort spanning 1.8–84.3% sits
slightly above 0.80; calibration is prioritised over hitting AUC exactly, per
the "calibrated risks, not just AUC-matched" constraint.)

## Figure-provenance policy

- **Every figure is recreated from scratch** with our own styling and our own
  synthetic, paper-calibrated data. We never trace, screenshot, or reproduce the
  paper's original figures.
- The decision curve we render is the **raw empirical, pointwise** curve. The
  paper's Figure 2 is a smoothed rendering; raw is chosen for honesty and because
  Table 2 reproduction is well defined on raw integer counts. This is stated on
  the page that shows the curve.
- The cohort is **deterministic**: generated once by a seeded PRNG in
  `scripts/`, frozen to `src/data/svi-cohort.json`, and read at runtime. The app
  never calls the generator. A snapshot-integrity test fails loud on drift.

## Reading level / voice (locked)

Graduate biostatistics. Lead with the full net-benefit derivation; keep the
intuition tight. Copy assumes fluency with probability, sensitivity/specificity,
and AUC. No uncited clinical claims; surgical specifics (tip-sparing, FP vs FN
harm) are stated only as far as the paper supports.

## Licensing

- This project's code, copy, and recreated figures: MIT (see `LICENSE`).
- The 2006 paper is the intellectual source and is cited, not redistributed.
