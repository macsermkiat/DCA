import { axisTicks, type Scales } from "./geometry";

// Hand-rolled SVG axes (no charting framework). Axes are decorative for screen
// readers (aria-hidden) because every chart ships a data-table alternative; the
// numbers are reachable there.

interface AxisProps {
  scales: Scales;
  label: string;
  tickCount?: number;
  format: (value: number) => string;
}

export function XAxis({ scales, label, tickCount = 6, format }: AxisProps) {
  const ticks = axisTicks(scales.x, tickCount);
  return (
    <g
      className="axis axis--x"
      transform={`translate(0,${scales.innerHeight})`}
      aria-hidden="true"
    >
      <line x1={0} y1={0} x2={scales.innerWidth} y2={0} className="axis__line" />
      {ticks.map((t) => (
        <g key={t.value} transform={`translate(${t.pos},0)`}>
          <line y1={0} y2={6} className="axis__tick" />
          <text y={20} textAnchor="middle" className="axis__tick-label">
            {format(t.value)}
          </text>
        </g>
      ))}
      <text
        x={scales.innerWidth / 2}
        y={40}
        textAnchor="middle"
        className="axis__title"
      >
        {label}
      </text>
    </g>
  );
}

export function YAxis({ scales, label, tickCount = 6, format }: AxisProps) {
  const ticks = axisTicks(scales.y, tickCount);
  return (
    <g className="axis axis--y" aria-hidden="true">
      <line x1={0} y1={0} x2={0} y2={scales.innerHeight} className="axis__line" />
      {ticks.map((t) => (
        <g key={t.value} transform={`translate(0,${t.pos})`}>
          <line x1={0} x2={-6} className="axis__tick" />
          <text x={-10} dy="0.32em" textAnchor="end" className="axis__tick-label">
            {format(t.value)}
          </text>
        </g>
      ))}
      <text
        transform={`translate(${-46},${scales.innerHeight / 2}) rotate(-90)`}
        textAnchor="middle"
        className="axis__title"
      >
        {label}
      </text>
    </g>
  );
}
