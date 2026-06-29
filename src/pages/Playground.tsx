import { useMemo } from "react";
import "../styles/playground.css";
import Lesson from "../components/Lesson";
import ThresholdSlider from "../components/ThresholdSlider";
import ConfusionMatrix from "../components/ConfusionMatrix";
import NetBenefitReadout from "../components/NetBenefitReadout";
import MatchesThePaper from "../components/MatchesThePaper";
import DecisionCurveChart from "../charts/DecisionCurveChart";
import { usePlaygroundState } from "../hooks/usePlaygroundState";
import { SVI_COHORT } from "../data/cohort";
import {
  confusionAt,
  decisionCurve,
  netBenefit,
  prevalence,
  treatAll,
} from "../engine";
import type { CurvePoint } from "../engine/types";

const X_MAX = 0.5;
const Y_DOMAIN: [number, number] = [-0.05, 0.1];
const CLINICAL_BAND: [number, number] = [0.01, 0.2];
// Dense grid across the visible domain for the static curves (raw, stepwise).
const GRID: number[] = Array.from({ length: 101 }, (_, i) => (i / 100) * X_MAX);

export default function Playground() {
  const { pt, setPt } = usePlaygroundState();
  const prev = useMemo(() => prevalence(SVI_COHORT), []);
  const staticCurve = useMemo(() => decisionCurve(SVI_COHORT, GRID), []);
  const conf = useMemo(() => confusionAt(SVI_COHORT, pt), [pt]);
  const marker: CurvePoint = useMemo(
    () => ({
      pt,
      model: netBenefit(conf.tp, conf.fp, conf.n, pt),
      treatAll: treatAll(prev, pt),
      treatNone: 0,
    }),
    [pt, conf, prev],
  );

  return (
    <Lesson path="/playground">
      <h1>Decision-curve playground</h1>
      <p className="lede">
        This recreates Vickers &amp; Elkin's Figure&nbsp;2 as a raw, pointwise
        decision curve from a calibrated, 902-patient SVI cohort. Move the one
        slider and watch the 2×2 table, the net-benefit readout, and the curve
        respond together.
      </p>

      <aside className="callout" aria-label="How to read this">
        <p className="callout__title">Read the curve vertically.</p>
        <p>
          At your chosen threshold (the vertical marker), the <strong>highest</strong>{" "}
          line is the best strategy. Comparing heights at <em>different</em>{" "}
          thresholds is not meaningful — only the vertical comparison is.
        </p>
      </aside>

      <div className="playground">
        <div className="playground__chart">
          <DecisionCurveChart
            points={staticCurve}
            pt={pt}
            marker={marker}
            xDomain={[0, X_MAX]}
            yDomain={Y_DOMAIN}
            band={CLINICAL_BAND}
            title="Net benefit versus threshold probability — model, treat-all, and treat-none. The shaded band marks the clinically sensible range for SVI."
          />
        </div>

        <div className="playground__controls">
          <ThresholdSlider pt={pt} onChange={setPt} />
          <NetBenefitReadout marker={marker} pt={pt} />
        </div>

        <div className="playground__matrix">
          <ConfusionMatrix conf={conf} pt={pt} />
        </div>

        <div className="playground__paper">
          <MatchesThePaper pt={pt} />
        </div>
      </div>

      <p className="muted footnote">
        We render the <strong>raw empirical</strong> curve (stepwise), not the
        paper's smoothed Figure&nbsp;2. Raw counts are what reproduce Table&nbsp;2
        exactly, so the tool is honest about where the steps fall.
      </p>
    </Lesson>
  );
}
