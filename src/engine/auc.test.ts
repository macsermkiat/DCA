import { describe, it, expect } from "vitest";
import { auc } from "./auc";
import type { Cohort } from "./types";

describe("auc (Mann-Whitney with tie averaging)", () => {
  it("is 1.0 for perfect separation (every event outranks every non-event)", () => {
    const c: Cohort = [
      { risk: 0.1, outcome: 0 },
      { risk: 0.2, outcome: 0 },
      { risk: 0.8, outcome: 1 },
      { risk: 0.9, outcome: 1 },
    ];
    expect(auc(c)).toBe(1);
  });

  it("is 0.0 when the ranking is exactly inverted", () => {
    const c: Cohort = [
      { risk: 0.1, outcome: 1 },
      { risk: 0.2, outcome: 1 },
      { risk: 0.8, outcome: 0 },
      { risk: 0.9, outcome: 0 },
    ];
    expect(auc(c)).toBe(0);
  });

  it("is 0.5 when all risks are identical (ties give chance performance)", () => {
    const c: Cohort = [
      { risk: 0.3, outcome: 1 },
      { risk: 0.3, outcome: 0 },
      { risk: 0.3, outcome: 1 },
      { risk: 0.3, outcome: 0 },
    ];
    expect(auc(c)).toBeCloseTo(0.5, 10);
  });

  it("handles a known mixed case", () => {
    // events {0.4, 0.6}, non-events {0.3, 0.5}: pairs (0.4>0.3)=1, (0.4>0.5)=0,
    // (0.6>0.3)=1, (0.6>0.5)=1 -> 3/4 = 0.75
    const c: Cohort = [
      { risk: 0.3, outcome: 0 },
      { risk: 0.4, outcome: 1 },
      { risk: 0.5, outcome: 0 },
      { risk: 0.6, outcome: 1 },
    ];
    expect(auc(c)).toBeCloseTo(0.75, 10);
  });

  it("fails loud when a class is empty", () => {
    expect(() => auc([{ risk: 0.2, outcome: 1 }])).toThrow();
  });
});
