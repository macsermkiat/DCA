import { useId, useMemo } from "react";
import type { CurvePoint } from "../engine/types";
import {
  curvePath,
  makeScales,
  pointToPixel,
  type ChartDims,
  type SeriesKey,
} from "./geometry";
import { XAxis, YAxis } from "./Axis";

// THE reusable accessible chart primitive (WCAG 2.2 AA):
//  - lines differ by stroke pattern (solid/dashed/dotted) + inline end-labels,
//    never colour alone -> readable in greyscale;
//  - the SVG is decorative (role="img" + summary label) and a real <table>
//    "view as data" alternative carries the numbers for screen readers.

interface Series {
  key: SeriesKey;
  label: string;
  className: string; // carries colour + dash via CSS
  dash: string; // explicit dash so greyscale still distinguishes lines
  labelDy: number; // nudge end-labels apart where lines converge near y=0
}

const SERIES: readonly Series[] = [
  { key: "model", label: "Model", className: "series--model", dash: "none", labelDy: -4 },
  { key: "treatAll", label: "Treat all", className: "series--treat-all", dash: "8 5", labelDy: 0 },
  { key: "treatNone", label: "Treat none", className: "series--treat-none", dash: "2 5", labelDy: 15 },
];

const PERCENT = (v: number) => `${Math.round(v * 100)}%`;
const NB2 = (v: number) => v.toFixed(2);
const NB3 = (v: number) => v.toFixed(3);

export interface DecisionCurveChartProps {
  points: readonly CurvePoint[];
  pt: number;
  marker: CurvePoint;
  xDomain?: [number, number];
  yDomain?: [number, number];
  band?: [number, number];
  width?: number;
  height?: number;
  title: string;
  /** Optional explicit rows for the data-table alternative. */
  tableRows?: readonly CurvePoint[];
}

function lastVisible(
  points: readonly CurvePoint[],
  key: SeriesKey,
  yMin: number,
): CurvePoint | null {
  for (let i = points.length - 1; i >= 0; i--) {
    const v = points[i][key];
    if (Number.isFinite(v) && v >= yMin) return points[i];
  }
  return null;
}

export default function DecisionCurveChart({
  points,
  pt,
  marker,
  xDomain = [0, 0.5],
  yDomain = [-0.05, 0.1],
  band,
  width = 620,
  height = 380,
  title,
  tableRows,
}: DecisionCurveChartProps) {
  const captionId = useId();
  const dims: ChartDims = {
    width,
    height,
    margin: { top: 16, right: 88, bottom: 56, left: 64 },
  };
  const scales = useMemo(
    () => makeScales(dims, xDomain, yDomain),
    [dims.width, dims.height, xDomain[0], xDomain[1], yDomain[0], yDomain[1]],
  );
  const paths = useMemo(
    () =>
      SERIES.map((s) => ({ ...s, d: curvePath(points, s.key, scales) })),
    [points, scales],
  );

  const yMin = yDomain[0];
  const markerX = scales.x(pt);
  const tableData = tableRows ?? defaultTableRows(points, xDomain);

  const summary =
    `Decision curve. At a threshold probability of ${PERCENT(pt)}, ` +
    `net benefit is ${NB3(marker.model)} for the model, ` +
    `${NB3(marker.treatAll)} for treat-all, and 0 for treat-none. ` +
    `The highest line at this threshold is the best strategy.`;

  return (
    <figure className="chart" aria-labelledby={captionId}>
      <svg
        className="chart__svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={summary}
        preserveAspectRatio="xMidYMid meet"
      >
        <g transform={`translate(${dims.margin.left},${dims.margin.top})`}>
          {/* clinical pt band */}
          {band && (
            <rect
              className="chart__band"
              x={scales.x(band[0])}
              y={0}
              width={scales.x(band[1]) - scales.x(band[0])}
              height={scales.innerHeight}
            />
          )}

          {/* gridlines from the y ticks */}
          {scales.y.ticks(6).map((v) => (
            <line
              key={v}
              className={v === 0 ? "chart__grid chart__grid--zero" : "chart__grid"}
              x1={0}
              x2={scales.innerWidth}
              y1={scales.y(v)}
              y2={scales.y(v)}
            />
          ))}

          <XAxis scales={scales} label="Threshold probability" format={PERCENT} />
          <YAxis scales={scales} label="Net benefit" format={NB2} />

          {/* series lines */}
          {paths.map((s) => (
            <path
              key={s.key}
              className={`chart__line ${s.className}`}
              d={s.d}
              fill="none"
              strokeDasharray={s.dash === "none" ? undefined : s.dash}
            />
          ))}

          {/* inline end-labels (greyscale-safe identification) */}
          {SERIES.map((s) => {
            // Treat-none is a flat line at y=0 spanning the chart; label it inline
            // near the left-centre so it never collides with the model label where
            // the lines converge at the right edge.
            if (s.key === "treatNone") {
              const lx = scales.x(xDomain[0] + (xDomain[1] - xDomain[0]) * 0.3);
              return (
                <text
                  key={s.key}
                  className={`chart__end-label ${s.className}`}
                  x={lx}
                  y={scales.y(0) + s.labelDy}
                  textAnchor="middle"
                  dy="0.32em"
                >
                  {s.label}
                </text>
              );
            }
            const p = lastVisible(points, s.key, yMin);
            if (!p) return null;
            const { cx, cy } = pointToPixel(p.pt, p[s.key], scales);
            return (
              <text
                key={s.key}
                className={`chart__end-label ${s.className}`}
                x={Math.min(cx + 8, scales.innerWidth + 84)}
                y={cy + s.labelDy}
                dy="0.32em"
              >
                {s.label}
              </text>
            );
          })}

          {/* current-pt marker */}
          <line
            className="chart__marker"
            x1={markerX}
            x2={markerX}
            y1={0}
            y2={scales.innerHeight}
          />
          {SERIES.map((s) => {
            const v = marker[s.key];
            if (!Number.isFinite(v) || v < yMin) return null;
            return (
              <circle
                key={s.key}
                className={`chart__dot ${s.className}`}
                cx={markerX}
                cy={scales.y(v)}
                r={4.5}
              />
            );
          })}
        </g>
      </svg>

      <figcaption id={captionId} className="chart__caption">
        {title}
      </figcaption>

      <details className="chart__table">
        <summary>View as data table</summary>
        <table>
          <caption className="visually-hidden">
            Net benefit by threshold probability for the model, treat-all and
            treat-none strategies.
          </caption>
          <thead>
            <tr>
              <th scope="col">Threshold</th>
              <th scope="col">Model</th>
              <th scope="col">Treat all</th>
              <th scope="col">Treat none</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row) => (
              <tr key={row.pt}>
                <th scope="row">{PERCENT(row.pt)}</th>
                <td>{fmtCell(row.model)}</td>
                <td>{fmtCell(row.treatAll)}</td>
                <td>{NB3(row.treatNone)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function fmtCell(v: number): string {
  if (!Number.isFinite(v)) return "—";
  return v.toFixed(3);
}

function defaultTableRows(
  points: readonly CurvePoint[],
  xDomain: [number, number],
): CurvePoint[] {
  // Sample roughly every 5% across the visible domain for the table.
  const wanted: number[] = [];
  for (let p = xDomain[0]; p <= xDomain[1] + 1e-9; p += 0.05) {
    wanted.push(Math.round(p * 100) / 100);
  }
  return wanted.map((target) =>
    points.reduce((best, p) =>
      Math.abs(p.pt - target) < Math.abs(best.pt - target) ? p : best,
    ),
  );
}
