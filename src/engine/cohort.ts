import type { Cohort, Confusion, CurvePoint } from "./types";
import { netBenefit } from "./netBenefit";
import { treatAll } from "./referenceLines";

/**
 * Build the 2x2 confusion matrix at threshold probability pt. A patient is
 * classified positive iff predicted risk >= pt (inclusive): the threshold does
 * double duty as the classification cutoff and the FP exchange rate.
 *
 * This is the clear, O(n) reference implementation used by the curve and tests.
 * The playground's drag hot-path uses a faster pre-sorted classifier that is
 * verified against this function.
 */
export function confusionAt(cohort: Cohort, pt: number): Confusion {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (const patient of cohort) {
    const positive = patient.risk >= pt;
    if (positive) {
      if (patient.outcome === 1) tp++;
      else fp++;
    } else {
      if (patient.outcome === 1) fn++;
      else tn++;
    }
  }
  return { tp, fp, fn, tn, n: cohort.length };
}

/** Event rate of the cohort (its prevalence). Fails loud on an empty cohort. */
export function prevalence(cohort: Cohort): number {
  if (cohort.length === 0) {
    throw new Error("prevalence: cohort is empty");
  }
  let events = 0;
  for (const patient of cohort) {
    if (patient.outcome === 1) events++;
  }
  return events / cohort.length;
}

/**
 * The raw empirical decision curve: at each pt in the grid, the net benefit of
 * the model, treat-all, and treat-none. Pointwise and stepwise (not smoothed) —
 * raw counts are what reproduce the paper's Table 2 exactly.
 */
export function decisionCurve(
  cohort: Cohort,
  ptGrid: readonly number[],
): CurvePoint[] {
  const prev = prevalence(cohort);
  return ptGrid.map((pt) => {
    const { tp, fp, n } = confusionAt(cohort, pt);
    return {
      pt,
      model: netBenefit(tp, fp, n, pt),
      treatAll: treatAll(prev, pt),
      treatNone: 0,
    };
  });
}
