import Lesson from "../components/Lesson";
import Formula from "../components/Formula";
import ConfusionMatrix from "../components/ConfusionMatrix";
import { SVI_COHORT } from "../data/cohort";
import { confusionAt } from "../engine";

export default function NetBenefit() {
  const conf = confusionAt(SVI_COHORT, 0.1);

  return (
    <Lesson path="/net-benefit">
      <h1>Net benefit</h1>
      <p className="lede">
        Net benefit puts true positives and false positives on a single scale —
        "net true positives per patient" — by spending the threshold odds as the
        exchange rate. We will earn the formula with a worked example first, then
        write it down.
      </p>

      <h2>First, by hand</h2>
      <p>
        Apply the SVI model to all 902 men and call a prediction positive when the
        risk is at least 10%. The 2×2 table is the paper's Table&nbsp;1:
      </p>
      <ConfusionMatrix conf={conf} pt={0.1} />
      <p>
        We caught <strong>65</strong> true positives but also flagged{" "}
        <strong>225</strong> false positives. From the previous page, at p
        <sub>t</sub> = 10% each false positive is worth{" "}
        <sup>1</sup>&frasl;<sub>9</sub> of a true positive. So convert the false
        positives onto the true-positive scale and subtract:
      </p>
      <Formula name="worked" />
      <p>
        That is <strong>4.4 net true positives per 100 patients</strong>. The
        false positives did not vanish — they were charged at the exchange rate
        the threshold set, and what survives is the model's net benefit.
      </p>

      <h2>The formula</h2>
      <p>Generalising the worked example gives the net-benefit formula:</p>
      <Formula name="netBenefit" />
      <p>
        The units are <em>net true positives per patient</em>. A net benefit of
        0.044 is directly comparable to "treat 4.4 more true positives per 100,
        with no extra unnecessary treatments" — it is already on a clinically
        meaningful scale, which accuracy metrics never are.
      </p>

      <h2>Two reference strategies</h2>
      <p>
        A model's net benefit is only interesting next to the two strategies that
        need no model at all. <strong>Treat none</strong> never treats: it has no
        true and no false positives, so its net benefit is exactly 0 at every
        threshold. <strong>Treat all</strong> treats everyone, catching every
        event — the true-positive rate becomes the <em>prevalence</em> (the share
        of men who truly have SVI, 87/902 ≈ 9.6%) — at the cost of a false
        positive for every non-event:
      </p>
      <Formula name="treatAll" />
      <p>
        This is why the treat-all line <em>starts</em> at the prevalence and{" "}
        <strong>slides negative</strong> as p<sub>t</sub> rises: at higher
        thresholds you are declaring false positives expensive, and treating
        everyone racks them up. Treat-all and treat-none cross exactly at the
        prevalence.
      </p>

      <aside className="callout" aria-label="A rule for reading the chart">
        <p className="callout__title">Read net benefit vertically.</p>
        <p>
          At a fixed threshold, the highest of the three lines is the best
          strategy. Heights at <em>different</em> thresholds are in different
          "currencies" (the exchange rate changed), so comparing across p
          <sub>t</sub> is meaningless.
        </p>
      </aside>

      <p>
        With these three lines defined, the playground's decision curve is finally
        readable. That is the next page.
      </p>
    </Lesson>
  );
}
