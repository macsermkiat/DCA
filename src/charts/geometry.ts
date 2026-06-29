import { scaleLinear, type ScaleLinear } from "d3-scale";
import { line } from "d3-shape";
import type { CurvePoint } from "../engine/types";

// Pure geometry layer: numbers -> SVG path data and pixel coordinates. No React,
// no DOM. The engine returns numbers; this turns them into paths. Kept pure so
// the coordinate math is unit-testable without a browser.

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ChartDims {
  width: number;
  height: number;
  margin: Margin;
}

export interface Scales {
  x: ScaleLinear<number, number>;
  y: ScaleLinear<number, number>;
  innerWidth: number;
  innerHeight: number;
}

export type SeriesKey = "model" | "treatAll" | "treatNone";

export function makeScales(
  dims: ChartDims,
  xDomain: readonly [number, number],
  yDomain: readonly [number, number],
): Scales {
  const innerWidth = dims.width - dims.margin.left - dims.margin.right;
  const innerHeight = dims.height - dims.margin.top - dims.margin.bottom;
  const x = scaleLinear().domain([...xDomain]).range([0, innerWidth]);
  // SVG y grows downward, so the range is inverted: high values sit at the top.
  const y = scaleLinear().domain([...yDomain]).range([innerHeight, 0]);
  return { x, y, innerWidth, innerHeight };
}

/**
 * SVG path `d` for one series. Points whose value is non-finite (e.g. treat-all
 * diverging to -Infinity near pt=1) or below the visible y-domain are dropped,
 * so the line honestly breaks rather than drawing off-canvas.
 */
export function curvePath(
  points: readonly CurvePoint[],
  key: SeriesKey,
  scales: Scales,
): string {
  const yMin = scales.y.domain()[0];
  const generator = line<CurvePoint>()
    .defined((p) => Number.isFinite(p[key]) && p[key] >= yMin)
    .x((p) => scales.x(p.pt))
    .y((p) => scales.y(p[key]));
  return generator([...points]) ?? "";
}

export interface Tick {
  value: number;
  pos: number;
}

export function axisTicks(
  scale: ScaleLinear<number, number>,
  count: number,
): Tick[] {
  return scale.ticks(count).map((value) => ({ value, pos: scale(value) }));
}

/** Pixel position of a single (pt, value) within the chart's inner area. */
export function pointToPixel(
  pt: number,
  value: number,
  scales: Scales,
): { cx: number; cy: number } {
  return { cx: scales.x(pt), cy: scales.y(value) };
}
