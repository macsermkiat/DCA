// Engine domain types. The engine is pure TS: numbers in, numbers out. No React,
// no DOM. A separate geometry layer turns these numbers into SVG paths.

/** One patient: a model-predicted risk and the observed binary outcome. */
export interface Patient {
  /** Predicted probability of the event (e.g. SVI), in [0, 1]. */
  risk: number;
  /** Observed outcome: 1 = event occurred, 0 = no event. */
  outcome: 0 | 1;
}

export type Cohort = readonly Patient[];

/** A 2x2 confusion matrix plus the total count. */
export interface Confusion {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  n: number;
}

/** Net benefit of all three strategies at a single threshold probability. */
export interface CurvePoint {
  /** Threshold probability pt, in [0, 1]. */
  pt: number;
  /** Net benefit of the prediction model. */
  model: number;
  /** Net benefit of treating everyone. */
  treatAll: number;
  /** Net benefit of treating no one (always 0). */
  treatNone: number;
}
