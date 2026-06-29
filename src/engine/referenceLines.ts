import { assertProbability } from "./validate";

/**
 * Net benefit of treating EVERYONE at threshold probability pt.
 *
 *   NB_all = prevalence - (1 - prevalence) * (pt/(1-pt))
 *
 * Treating everyone catches every event (TP rate = prevalence) at the cost of a
 * false positive for every non-event.
 */
export function treatAll(prevalence: number, pt: number): number {
  assertProbability(prevalence, "treatAll: prevalence");
  assertProbability(pt, "treatAll: pt");

  // Guard pt = 1. With prevalence = 1 there are no non-events so the FP term is
  // 0; otherwise the diverging exchange rate drives NB to -Infinity. Never NaN.
  if (pt === 1) {
    return prevalence >= 1 ? prevalence : Number.NEGATIVE_INFINITY;
  }

  const exchangeRate = pt / (1 - pt);
  return prevalence - (1 - prevalence) * exchangeRate;
}

/** Net benefit of treating NO ONE: identically zero, the baseline strategy. */
export function treatNone(): number {
  return 0;
}
