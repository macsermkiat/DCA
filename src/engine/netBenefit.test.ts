import { describe, it, expect } from "vitest";
import { netBenefit } from "./netBenefit";

// Tiny, hand-computed fixtures, independent of the cohort. Each encodes WHY the
// value matters (faithfulness to Vickers & Elkin 2006), not merely WHAT it returns.
describe("netBenefit: NB = TP/n - (FP/n) * (pt/(1-pt))", () => {
  it("reproduces the paper's worked example: pt=10%, TP=65, FP=225, n=902 -> 0.0443", () => {
    // From Table 1: (65/902) - (225/902)*(0.1/0.9) = 0.0443.
    expect(netBenefit(65, 225, 902, 0.1)).toBeCloseTo(0.0443, 4);
  });

  it("at pt=0 the false-positive exchange rate is 0, so NB equals the TP rate", () => {
    // pt=0 means a false negative is infinitely worse than a false positive,
    // so false positives carry no cost.
    expect(netBenefit(10, 50, 100, 0)).toBeCloseTo(0.1, 10);
  });

  it("at pt=0.5 a false positive costs exactly what a true positive gains (1:1)", () => {
    expect(netBenefit(10, 10, 100, 0.5)).toBeCloseTo(0, 10);
  });

  it("guards pt=1 with zero false positives: 0*Infinity is treated as 0, not NaN", () => {
    const nb = netBenefit(10, 0, 100, 1);
    expect(Number.isNaN(nb)).toBe(false);
    expect(nb).toBeCloseTo(0.1, 10);
  });

  it("guards pt=1 with false positives present: NB is -Infinity, never NaN", () => {
    const nb = netBenefit(10, 5, 100, 1);
    expect(Number.isNaN(nb)).toBe(false);
    expect(nb).toBe(Number.NEGATIVE_INFINITY);
  });

  it("fails loud on out-of-range pt and non-positive n", () => {
    expect(() => netBenefit(1, 1, 100, -0.01)).toThrow();
    expect(() => netBenefit(1, 1, 100, 1.5)).toThrow();
    expect(() => netBenefit(1, 1, 0, 0.1)).toThrow();
  });
});
