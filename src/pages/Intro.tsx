import { useMemo } from "react";
import { Link } from "react-router-dom";
import Lesson from "../components/Lesson";
import DecisionCurveChart from "../charts/DecisionCurveChart";
import "../styles/playground.css";
import { SVI_COHORT } from "../data/cohort";
import {
  confusionAt,
  decisionCurve,
  netBenefit,
  prevalence,
  treatAll,
} from "../engine";
import type { CurvePoint } from "../engine/types";

const GRID = Array.from({ length: 101 }, (_, i) => (i / 100) * 0.5);

export default function Intro() {
  const prev = useMemo(() => prevalence(SVI_COHORT), []);
  const curve = useMemo(() => decisionCurve(SVI_COHORT, GRID), []);
  const marker: CurvePoint = useMemo(() => {
    const c = confusionAt(SVI_COHORT, 0.1);
    return {
      pt: 0.1,
      model: netBenefit(c.tp, c.fp, c.n, 0.1),
      treatAll: treatAll(prev, 0.1),
      treatNone: 0,
    };
  }, [prev]);

  return (
    <Lesson path="/">
      <header className="hero">
        <p className="eyebrow">Decision Curve Analysis · Vickers &amp; Elkin, 2006</p>
        <h1 className="hero__title">
          Is your model <em>accurate</em>, or is it <strong>useful</strong>?
        </h1>
        <p className="lede">
          A model can post a high AUC and still do <em>no good</em> — or net harm —
          at the threshold probabilities where real treatment decisions are made.
          This explainer builds the intuition for <strong>net benefit</strong> and
          the <strong>decision curve</strong>, then hands you a live playground that
          recreates the paper's Figure&nbsp;2 as a raw, pointwise decision curve.
        </p>
        <p className="hero__cta">
          <Link className="button button--primary" to="/threshold">
            Start with the threshold probability →
          </Link>
          <Link className="button button--ghost" to="/playground">
            Jump to the playground
          </Link>
        </p>
      </header>

      <section className="intro-figure" aria-labelledby="orient">
        <h2 id="orient">By the end, you'll read this chart</h2>
        <p>
          A decision curve plots <strong>net benefit</strong> (vertical) against the{" "}
          <strong>threshold probability</strong> (horizontal) for three strategies:
          use the model, treat everyone, or treat no one. The whole skill is reading
          it <em>vertically</em> — at a fixed threshold, the highest line wins. Here
          is the real SVI example you'll build:
        </p>
        <DecisionCurveChart
          points={curve}
          pt={0.1}
          marker={marker}
          xDomain={[0, 0.5]}
          yDomain={[-0.05, 0.1]}
          band={[0.01, 0.2]}
          title="Decision curve for the 902-patient SVI example. At low thresholds the model beats treat-all and treat-none; the shaded band is the clinically sensible range."
        />
        <p className="muted">
          Don't worry if the three lines don't mean anything yet — that's exactly
          what the next two pages fix.
        </p>
      </section>
    </Lesson>
  );
}
