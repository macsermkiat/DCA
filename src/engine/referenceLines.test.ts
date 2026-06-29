import { describe, it, expect } from "vitest";
import { treatAll, treatNone } from "./referenceLines";

describe("treatAll: NB_all = prevalence - (1-prevalence) * (pt/(1-pt))", () => {
  const prevalence = 87 / 902; // pin the integers, never the rounded 0.096

  it("reproduces the paper: treat-all at pt=10% with prevalence 87/902 -> -0.0039", () => {
    expect(treatAll(prevalence, 0.1)).toBeCloseTo(-0.0039, 4);
  });

  it("at pt=0 treat-all NB equals the prevalence", () => {
    expect(treatAll(prevalence, 0)).toBeCloseTo(prevalence, 10);
  });

  it("crosses treat-none (0) exactly at pt = prevalence", () => {
    // The paper notes treat-all and treat-none cross at the prevalence.
    expect(treatAll(0.2, 0.2)).toBeCloseTo(0, 10);
  });

  it("guards pt=1: with prevalence < 1 the NB is -Infinity, never NaN", () => {
    const nb = treatAll(prevalence, 1);
    expect(Number.isNaN(nb)).toBe(false);
    expect(nb).toBe(Number.NEGATIVE_INFINITY);
  });

  it("fails loud on an out-of-range prevalence or pt", () => {
    expect(() => treatAll(-0.1, 0.1)).toThrow();
    expect(() => treatAll(1.1, 0.1)).toThrow();
    expect(() => treatAll(0.2, 1.5)).toThrow();
  });
});

describe("treatNone", () => {
  it("is identically zero (the no-treatment baseline)", () => {
    expect(treatNone()).toBe(0);
  });
});
