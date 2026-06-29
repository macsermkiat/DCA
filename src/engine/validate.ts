// Shared boundary validation. The engine fails loud on bad inputs rather than
// returning a silent NaN/Infinity.
export function assertProbability(p: number, name: string): void {
  if (!Number.isFinite(p) || p < 0 || p > 1) {
    throw new Error(`${name} must be a finite number in [0, 1], got ${p}`);
  }
}
