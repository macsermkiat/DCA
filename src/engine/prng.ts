/**
 * mulberry32 — a tiny, fast, deterministic seeded PRNG.
 *
 * Used to build the frozen cohort reproducibly. Never use Math.random for the
 * cohort: the same seed must always rebuild the identical 902 patients, which is
 * what the snapshot-integrity test relies on.
 *
 * Returns a function that yields successive floats in [0, 1).
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
