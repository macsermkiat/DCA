import type { CurvePoint } from "../engine/types";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

const fmt = (v: number) => (Number.isFinite(v) ? v.toFixed(3) : "−∞");

function bestStrategy(m: CurvePoint): string {
  const entries: [string, number][] = [
    ["the model", m.model],
    ["treat all", m.treatAll],
    ["treat none", m.treatNone],
  ];
  return entries.reduce((best, e) => (e[1] > best[1] ? e : best))[0];
}

// Visible numbers update instantly for sighted users; a separate visually-hidden
// aria-live region announces the SETTLED value (debounced) so screen-reader
// users hear a single result, not a flood while the slider moves.
export default function NetBenefitReadout({
  marker,
  pt,
}: {
  marker: CurvePoint;
  pt: number;
}) {
  const percent = Math.round(pt * 100);
  const settled = useDebouncedValue({ marker, pt }, 300);
  const settledPercent = Math.round(settled.pt * 100);

  return (
    <div className="nb-readout">
      <h3 className="nb-readout__title">Net benefit at {percent}%</h3>
      <ul className="nb-readout__stats">
        <li className="nb-stat series--model">
          <span className="nb-stat__label">Model</span>
          <span className="nb-stat__value" data-testid="nb-model">
            {fmt(marker.model)}
          </span>
        </li>
        <li className="nb-stat series--treat-all">
          <span className="nb-stat__label">Treat all</span>
          <span className="nb-stat__value" data-testid="nb-treat-all">
            {fmt(marker.treatAll)}
          </span>
        </li>
        <li className="nb-stat series--treat-none">
          <span className="nb-stat__label">Treat none</span>
          <span className="nb-stat__value" data-testid="nb-treat-none">
            {fmt(marker.treatNone)}
          </span>
        </li>
      </ul>
      <p className="nb-readout__best">
        Highest line here: <strong>{bestStrategy(marker)}</strong>. Net benefit is
        in units of <em>net true positives per patient</em>.
      </p>
      <p className="visually-hidden" aria-live="polite">
        At {settledPercent} percent threshold: model net benefit{" "}
        {fmt(settled.marker.model)}, treat all {fmt(settled.marker.treatAll)},
        treat none 0. Highest line: {bestStrategy(settled.marker)}.
      </p>
    </div>
  );
}
