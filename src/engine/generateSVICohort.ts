import type { Patient } from "./types";
import { mulberry32 } from "./prng";

/**
 * Deterministic construction of the 902-patient SVI cohort.
 *
 * This is NOT "sample and pray". The cohort is built from an explicit
 * calibration table of probability bands, each with integer (events, nonEvents)
 * counts. That gives direct integer control of the 2x2 at every integer-percent
 * threshold, which is what reproduces Vickers & Elkin Table 2 exactly.
 *
 * Construction logic (see docs/provenance.md):
 *  - n = 902, events = 87 are fixed, which locks prevalence and the whole
 *    treat-all line.
 *  - The bands below 10% are sized so the cumulative (events, non-events) at
 *    each threshold pt = 1%..10% reproduce the Table 2 model column within
 *    tolerance, and exactly hit TP=65 / FP=225 at pt = 10% (Table 1).
 *  - The bands at/above 10% are calibrated (event rate ~ band midpoint) and
 *    shaped so the predicted-risk range spans 1.8%..84.3% with AUC ~ 0.80.
 *
 * The PRNG is used only to decide WHICH patients within a band are events; the
 * cumulative band counts (and therefore Table 2) are independent of the seed.
 */

interface Band {
  /** Lower risk bound (inclusive for placement). */
  lo: number;
  /** Upper risk bound (exclusive for placement). */
  hi: number;
  events: number;
  nonEvents: number;
}

// Bands below 10% lock Table 2; bands at/above 10% supply calibration + range.
// Subtotals: below 10% -> 22 events / 590 non-events; at/above 10% -> 65 / 225.
const CALIBRATION_TABLE: readonly Band[] = [
  // --- below 10%: cumulative counts reproduce Table 2 (model col) ---
  { lo: 0.018, hi: 0.02, events: 1, nonEvents: 125 },
  { lo: 0.02, hi: 0.03, events: 1, nonEvents: 100 },
  { lo: 0.03, hi: 0.04, events: 1, nonEvents: 80 },
  { lo: 0.04, hi: 0.05, events: 1, nonEvents: 65 },
  { lo: 0.05, hi: 0.06, events: 1, nonEvents: 55 },
  { lo: 0.06, hi: 0.07, events: 2, nonEvents: 45 },
  { lo: 0.07, hi: 0.08, events: 3, nonEvents: 40 },
  { lo: 0.08, hi: 0.09, events: 5, nonEvents: 40 },
  { lo: 0.09, hi: 0.1, events: 7, nonEvents: 40 },
  // --- at/above 10%: calibrated tail (event rate rises with risk), spans to
  //     84.3%. Tail totals stay 65 events / 225 non-events so Table 2 row 10
  //     and prevalence stay locked; the internal split is tuned for AUC ~ 0.80.
  { lo: 0.1, hi: 0.15, events: 19, nonEvents: 93 },
  { lo: 0.15, hi: 0.2, events: 14, nonEvents: 56 },
  { lo: 0.2, hi: 0.3, events: 13, nonEvents: 37 },
  { lo: 0.3, hi: 0.45, events: 10, nonEvents: 20 },
  { lo: 0.45, hi: 0.65, events: 7, nonEvents: 13 },
  { lo: 0.65, hi: 0.843, events: 2, nonEvents: 6 },
];

/** The seed is part of the frozen artefact's identity. */
export const SVI_SEED = 20060601;

/** Exact predicted-risk extremes, pinned to the paper's reported range. */
const RISK_MIN = 0.018;
const RISK_MAX = 0.843;

function round6(x: number): number {
  return Math.round(x * 1e6) / 1e6;
}

export function buildSVICohort(seed: number = SVI_SEED): Patient[] {
  const rand = mulberry32(seed);
  const patients: Patient[] = [];

  for (const band of CALIBRATION_TABLE) {
    const total = band.events + band.nonEvents;

    // Distinct risks spread strictly inside (lo, hi) so none lands exactly on an
    // integer-percent threshold (keeps the >= classification unambiguous).
    const risks: number[] = [];
    for (let i = 0; i < total; i++) {
      const frac = (i + 0.5) / total;
      risks.push(round6(band.lo + (band.hi - band.lo) * (0.04 + 0.92 * frac)));
    }

    // Fisher-Yates shuffle (seeded) to choose which positions are events.
    const idx = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = idx[i];
      idx[i] = idx[j];
      idx[j] = tmp;
    }
    const eventPositions = new Set(idx.slice(0, band.events));

    for (let i = 0; i < total; i++) {
      patients.push({ risk: risks[i], outcome: eventPositions.has(i) ? 1 : 0 });
    }
  }

  // Sort ascending by risk and pin the exact reported extremes.
  patients.sort((a, b) => a.risk - b.risk);
  patients[0] = { ...patients[0], risk: RISK_MIN };
  patients[patients.length - 1] = {
    ...patients[patients.length - 1],
    risk: RISK_MAX,
  };

  return patients;
}
