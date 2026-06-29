import { TABLE2, nearestPaperRow } from "../data/paperFixtures";
import { SVI_COHORT } from "../data/cohort";
import { confusionAt, netBenefit } from "../engine";

function liveModelNB(ptPercent: number): number {
  const pt = ptPercent / 100;
  const c = confusionAt(SVI_COHORT, pt);
  return netBenefit(c.tp, c.fp, c.n, pt);
}

// Shows the live engine's model net benefit beside Vickers & Elkin Table 2, so
// the student can see the tool reproduces the published source.
export default function MatchesThePaper({ pt }: { pt: number }) {
  const row = nearestPaperRow(pt);
  const live = liveModelNB(row.ptPercent);
  const diff = Math.abs(live - row.model);
  const ok = diff <= 0.005;

  return (
    <div className="paper-check">
      <h3 className="paper-check__title">Matches the paper?</h3>
      <p className="paper-check__lede">
        At p<sub>t</sub> = {row.ptPercent}%, Vickers &amp; Elkin report a model net
        benefit of <strong>{row.model.toFixed(3)}</strong>; this tool computes{" "}
        <strong>{live.toFixed(3)}</strong>.{" "}
        <span className={ok ? "paper-check__ok" : "paper-check__bad"}>
          {ok ? "✓ within ±0.005" : "✗ out of tolerance"}
        </span>
      </p>
      <details className="paper-check__details">
        <summary>Full Table 2 comparison</summary>
        <table className="paper-check__table">
          <caption className="visually-hidden">
            Published versus live-computed model net benefit at thresholds 1% to
            10%.
          </caption>
          <thead>
            <tr>
              <th scope="col">
                p<sub>t</sub>
              </th>
              <th scope="col">Paper (model)</th>
              <th scope="col">This tool</th>
              <th scope="col">Δ</th>
            </tr>
          </thead>
          <tbody>
            {TABLE2.map((r) => {
              const v = liveModelNB(r.ptPercent);
              return (
                <tr key={r.ptPercent}>
                  <th scope="row">{r.ptPercent}%</th>
                  <td>{r.model.toFixed(3)}</td>
                  <td>{v.toFixed(3)}</td>
                  <td>{Math.abs(v - r.model).toFixed(3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </div>
  );
}
