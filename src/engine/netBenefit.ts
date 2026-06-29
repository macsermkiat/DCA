import { assertProbability } from "./validate";

/**
 * Net benefit of a strategy with the given 2x2 counts at threshold probability pt.
 *
 *   NB = TP/n - (FP/n) * (pt/(1-pt))
 *
 * The factor pt/(1-pt) is the exchange rate that converts false positives onto
 * the true-positive scale: it is the harm of a false positive relative to the
 * benefit of a true positive, implied by the threshold probability.
 */
export function netBenefit(tp: number, fp: number, n: number, pt: number): number {
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error(`netBenefit: n must be a finite number > 0, got ${n}`);
  }
  assertProbability(pt, "netBenefit: pt");

  // Guard pt = 1 (the exchange rate pt/(1-pt) diverges). With no false positives
  // the FP term is 0; otherwise net benefit is -Infinity. Never NaN.
  if (pt === 1) {
    return fp === 0 ? tp / n : Number.NEGATIVE_INFINITY;
  }

  const exchangeRate = pt / (1 - pt);
  return tp / n - (fp / n) * exchangeRate;
}
