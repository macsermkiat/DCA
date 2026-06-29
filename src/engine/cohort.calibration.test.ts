import { describe, it, expect } from "vitest";
import { SVI_COHORT } from "../data/cohort";
import { buildSVICohort } from "./generateSVICohort";
import { confusionAt, decisionCurve, prevalence, treatAll, auc } from "./index";

// The frozen cohort is the project's claim of faithfulness to the paper. These
// assertions encode WHY each number matters; they fail when calibration rots,
// not merely when code is refactored.

// Table 2, "Prediction Model" column (pt = 1%..10%).
const TABLE2_MODEL = [
  0.087, 0.078, 0.072, 0.066, 0.062, 0.059, 0.056, 0.053, 0.048, 0.044,
];
// Table 2, "Treat All" column.
const TABLE2_TREAT_ALL = [
  0.087, 0.078, 0.069, 0.059, 0.049, 0.039, 0.028, 0.018, 0.007, -0.004,
];
const PTS = Array.from({ length: 10 }, (_, i) => (i + 1) / 100);

describe("frozen SVI cohort — calibration to Vickers & Elkin (2006)", () => {
  it("pins n = 902 and events = 87 exactly (prevalence = 87/902, never 0.096)", () => {
    expect(SVI_COHORT.length).toBe(902);
    expect(SVI_COHORT.filter((p) => p.outcome === 1).length).toBe(87);
    expect(prevalence(SVI_COHORT)).toBe(87 / 902);
  });

  it("reproduces Table 1: at pt = 10% the 2x2 is TP=65, FP=225, FN=22, TN=590", () => {
    expect(confusionAt(SVI_COHORT, 0.1)).toEqual({
      tp: 65,
      fp: 225,
      fn: 22,
      tn: 590,
      n: 902,
    });
  });

  it("reproduces every Table 2 model row within +-0.005 absolute net benefit", () => {
    const curve = decisionCurve(SVI_COHORT, PTS);
    curve.forEach((point, i) => {
      expect(Math.abs(point.model - TABLE2_MODEL[i])).toBeLessThanOrEqual(0.005);
    });
  });

  it("matches Table 2 treat-all (closed form) to 3 decimals at every threshold", () => {
    PTS.forEach((pt, i) => {
      expect(treatAll(87 / 902, pt)).toBeCloseTo(TABLE2_TREAT_ALL[i], 3);
    });
  });

  it("hits the headline numbers tightly: model NB=0.0443, treat-all=-0.0039 at pt=10%", () => {
    const [p10] = decisionCurve(SVI_COHORT, [0.1]);
    expect(p10.model).toBeCloseTo(0.0443, 3);
    expect(p10.treatAll).toBeCloseTo(-0.0039, 3);
  });

  it("spans the paper's predicted-risk range (min <= 1.8%, max >= 84.3%)", () => {
    const risks = SVI_COHORT.map((p) => p.risk);
    expect(Math.min(...risks)).toBeLessThanOrEqual(0.018);
    expect(Math.max(...risks)).toBeGreaterThanOrEqual(0.843);
  });

  it("has AUC = 0.80 +- 0.01 — high accuracy, which is precisely NOT the point", () => {
    const a = auc(SVI_COHORT);
    expect(a).toBeGreaterThanOrEqual(0.79);
    expect(a).toBeLessThanOrEqual(0.81);
  });

  it("produces no NaN across a fine pt grid (pt=1 guard holds end to end)", () => {
    const grid = Array.from({ length: 100 }, (_, i) => i / 100); // 0 .. 0.99
    const curve = decisionCurve(SVI_COHORT, grid);
    expect(curve.some((p) => Number.isNaN(p.model))).toBe(false);
    expect(curve.some((p) => Number.isNaN(p.treatAll))).toBe(false);
  });
});

describe("snapshot integrity — drift fails loud", () => {
  it("re-running the generator at the frozen seed deep-equals the committed JSON", () => {
    expect(buildSVICohort()).toEqual([...SVI_COHORT]);
  });
});
