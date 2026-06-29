import { describe, it, expect } from "vitest";
import { mulberry32 } from "./prng";

// A deterministic, seeded PRNG is the backbone of the frozen cohort: the same
// seed must always rebuild the identical cohort (Math.random would not).
describe("mulberry32 seeded PRNG", () => {
  it("is deterministic: the same seed yields the same sequence", () => {
    const a = mulberry32(12345);
    const b = mulberry32(12345);
    const seqA = Array.from({ length: 8 }, () => a());
    const seqB = Array.from({ length: 8 }, () => b());
    expect(seqA).toEqual(seqB);
  });

  it("produces different sequences for different seeds", () => {
    expect(mulberry32(1)()).not.toEqual(mulberry32(2)());
  });

  it("returns values in [0, 1)", () => {
    const r = mulberry32(99);
    for (let i = 0; i < 2000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});
