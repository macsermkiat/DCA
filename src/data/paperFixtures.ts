// Vickers & Elkin (2006) Table 2 values, for the "matches the paper" panel.
// These are the published numbers the live engine is checked against.
export interface PaperRow {
  /** Threshold probability as a percentage. */
  ptPercent: number;
  /** Published treat-all net benefit. */
  treatAll: number;
  /** Published prediction-model net benefit. */
  model: number;
}

export const TABLE2: readonly PaperRow[] = [
  { ptPercent: 1, treatAll: 0.087, model: 0.087 },
  { ptPercent: 2, treatAll: 0.078, model: 0.078 },
  { ptPercent: 3, treatAll: 0.069, model: 0.072 },
  { ptPercent: 4, treatAll: 0.059, model: 0.066 },
  { ptPercent: 5, treatAll: 0.049, model: 0.062 },
  { ptPercent: 6, treatAll: 0.039, model: 0.059 },
  { ptPercent: 7, treatAll: 0.028, model: 0.056 },
  { ptPercent: 8, treatAll: 0.018, model: 0.053 },
  { ptPercent: 9, treatAll: 0.007, model: 0.048 },
  { ptPercent: 10, treatAll: -0.004, model: 0.044 },
] as const;

/** Find the published row nearest a given pt (for the live-vs-paper comparison). */
export function nearestPaperRow(pt: number): PaperRow {
  const target = pt * 100;
  return TABLE2.reduce((best, row) =>
    Math.abs(row.ptPercent - target) < Math.abs(best.ptPercent - target)
      ? row
      : best,
  );
}
