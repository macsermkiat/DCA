import { describe, it, expect } from "vitest";
import {
  makeScales,
  curvePath,
  axisTicks,
  pointToPixel,
  type ChartDims,
} from "./geometry";
import type { CurvePoint } from "../engine/types";

const dims: ChartDims = {
  width: 500,
  height: 300,
  margin: { top: 20, right: 20, bottom: 40, left: 60 },
};
// innerWidth = 500-60-20 = 420 ; innerHeight = 300-20-40 = 240
const scales = makeScales(dims, [0, 1], [-0.05, 0.1]);

describe("makeScales", () => {
  it("maps the x domain across the inner width", () => {
    expect(scales.innerWidth).toBe(420);
    expect(scales.x(0)).toBeCloseTo(0, 6);
    expect(scales.x(1)).toBeCloseTo(420, 6);
    expect(scales.x(0.5)).toBeCloseTo(210, 6);
  });

  it("inverts the y axis (high values at the top, y=0)", () => {
    expect(scales.innerHeight).toBe(240);
    expect(scales.y(0.1)).toBeCloseTo(0, 6); // top
    expect(scales.y(-0.05)).toBeCloseTo(240, 6); // bottom
  });
});

describe("curvePath", () => {
  const points: CurvePoint[] = [
    { pt: 0, model: 0.09, treatAll: 0.096, treatNone: 0 },
    { pt: 0.5, model: 0.02, treatAll: -0.9, treatNone: 0 },
    { pt: 1, model: 0, treatAll: Number.NEGATIVE_INFINITY, treatNone: 0 },
  ];

  it("produces an SVG path starting with a moveto for finite, in-range points", () => {
    const d = curvePath(points, "model", scales);
    expect(d.startsWith("M")).toBe(true);
  });

  it("drops points that diverge below the visible y-domain (treat-all at high pt)", () => {
    // Only pt=0 (0.096) is within [-0.05, 0.1]; the -0.9 and -Infinity points drop.
    const d = curvePath(points, "treatAll", scales);
    // A single retained point yields a degenerate (very short) path, not a long polyline.
    const commandCount = (d.match(/[ML]/g) ?? []).length;
    expect(commandCount).toBeLessThanOrEqual(1);
  });

  it("never emits NaN coordinates", () => {
    const d = curvePath(points, "treatAll", scales);
    expect(d.includes("NaN")).toBe(false);
  });
});

describe("axisTicks", () => {
  it("returns ascending values each paired with a pixel position in range", () => {
    const ticks = axisTicks(scales.x, 5);
    expect(ticks.length).toBeGreaterThan(0);
    const values = ticks.map((t) => t.value);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
    ticks.forEach((t) => {
      expect(t.pos).toBeGreaterThanOrEqual(0);
      expect(t.pos).toBeLessThanOrEqual(scales.innerWidth + 1e-6);
    });
  });
});

describe("pointToPixel", () => {
  it("places the pt=prevalence crossing at the expected coordinates", () => {
    const { cx, cy } = pointToPixel(0.5, 0.1, scales);
    expect(cx).toBeCloseTo(210, 6);
    expect(cy).toBeCloseTo(0, 6);
  });
});
