import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

// Playground state lives in the URL (?pt=0.1) so a configured example is a
// shareable deep link. One coupled control: the threshold probability also IS
// the classification cutoff (cutoff == pt) by default.
export const PT_MIN = 0.01;
export const PT_MAX = 0.5;
export const PT_STEP = 0.01;
const DEFAULT_PT = 0.1;

export function clampPt(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PT;
  return Math.min(PT_MAX, Math.max(PT_MIN, value));
}

export function usePlaygroundState() {
  const [params, setParams] = useSearchParams();
  const raw = params.get("pt");
  const pt = clampPt(raw === null ? DEFAULT_PT : Number(raw));

  const setPt = useCallback(
    (next: number) => {
      const clamped = clampPt(next);
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          // Trim trailing zeros for a tidy shareable URL (0.1, not 0.100).
          p.set("pt", String(Math.round(clamped * 1000) / 1000));
          return p;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  return { pt, setPt };
}
