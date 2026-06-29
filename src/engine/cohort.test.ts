import { describe, it, expect } from "vitest";
import { confusionAt, prevalence, decisionCurve } from "./cohort";
import type { Cohort } from "./types";

const tiny: Cohort = [
  { risk: 0.05, outcome: 0 },
  { risk: 0.2, outcome: 1 },
  { risk: 0.4, outcome: 1 },
  { risk: 0.5, outcome: 0 },
];

describe("confusionAt: classify positive iff predicted risk >= pt", () => {
  it("uses an inclusive >= threshold (risk exactly at pt counts as positive)", () => {
    // positives: 0.2(o1)->tp, 0.4(o1)->tp, 0.5(o0)->fp ; negatives: 0.05(o0)->tn
    expect(confusionAt(tiny, 0.2)).toEqual({ tp: 2, fp: 1, fn: 0, tn: 1, n: 4 });
  });

  it("splits the 2x2 correctly at pt=0.3", () => {
    // positives: 0.4(o1)->tp, 0.5(o0)->fp ; negatives: 0.05(o0)->tn, 0.2(o1)->fn
    expect(confusionAt(tiny, 0.3)).toEqual({ tp: 1, fp: 1, fn: 1, tn: 1, n: 4 });
  });

  it("at pt=0 classifies everyone positive (the treat-all 2x2)", () => {
    expect(confusionAt(tiny, 0)).toEqual({ tp: 2, fp: 2, fn: 0, tn: 0, n: 4 });
  });
});

describe("prevalence", () => {
  it("is the event rate of the cohort", () => {
    expect(prevalence(tiny)).toBeCloseTo(0.5, 10);
  });

  it("fails loud on an empty cohort", () => {
    expect(() => prevalence([])).toThrow();
  });
});

describe("decisionCurve", () => {
  it("returns model, treat-all and treat-none NB at each pt", () => {
    const pts = [0.2, 0.3];
    const curve = decisionCurve(tiny, pts);
    expect(curve.map((p) => p.pt)).toEqual(pts);
    expect(curve.every((p) => p.treatNone === 0)).toBe(true);
    // model NB at pt=0.3: tp=1, fp=1, n=4 -> 0.25 - 0.25*(0.3/0.7) = 0.142857
    expect(curve[1].model).toBeCloseTo(0.142857, 5);
    // treat-all at pt=0.3, prevalence 0.5: 0.5 - 0.5*(0.3/0.7) = 0.285714
    expect(curve[1].treatAll).toBeCloseTo(0.285714, 5);
  });
});
