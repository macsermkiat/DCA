import type { Confusion } from "../engine/types";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

// Semantic 2x2 as a real <table> with row and column headers, so the structure
// is announced to screen readers. Cells are distinguished by label, not colour.
export default function ConfusionMatrix({
  conf,
  pt,
}: {
  conf: Confusion;
  pt: number;
}) {
  const percent = Math.round(pt * 100);
  // Announce the SETTLED counts (debounced) so screen-reader users hear the 2x2
  // update alongside the net-benefit readout, not a flood while dragging.
  const settled = useDebouncedValue({ conf, percent }, 300);
  return (
    <>
      <p className="visually-hidden" aria-live="polite">
        At threshold {settled.percent} percent: {settled.conf.tp} true positives,{" "}
        {settled.conf.fp} false positives, {settled.conf.fn} false negatives,{" "}
        {settled.conf.tn} true negatives.
      </p>
      <table className="cm">
      <caption className="cm__caption">
        Classification at p<sub>t</sub> = {percent}% — predict positive when the
        model's risk is at least {percent}%.
      </caption>
      <thead>
        <tr>
          <td className="cm__corner" />
          <th scope="col">SVI present</th>
          <th scope="col">No SVI</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">
            Predicted risk &ge; {percent}%
          </th>
          <td className="cm__cell cm__cell--tp">
            <span className="cm__n" data-testid="cm-tp">
              {conf.tp}
            </span>
            <span className="cm__tag">true positives</span>
          </td>
          <td className="cm__cell cm__cell--fp">
            <span className="cm__n" data-testid="cm-fp">
              {conf.fp}
            </span>
            <span className="cm__tag">false positives</span>
          </td>
        </tr>
        <tr>
          <th scope="row">Predicted risk &lt; {percent}%</th>
          <td className="cm__cell cm__cell--fn">
            <span className="cm__n" data-testid="cm-fn">
              {conf.fn}
            </span>
            <span className="cm__tag">false negatives</span>
          </td>
          <td className="cm__cell cm__cell--tn">
            <span className="cm__n" data-testid="cm-tn">
              {conf.tn}
            </span>
            <span className="cm__tag">true negatives</span>
          </td>
        </tr>
      </tbody>
    </table>
    </>
  );
}
