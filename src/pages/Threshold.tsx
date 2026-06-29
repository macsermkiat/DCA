import { useState } from "react";
import Lesson from "../components/Lesson";
import BalanceScale from "../components/BalanceScale";
import ThresholdSlider from "../components/ThresholdSlider";
import Formula from "../components/Formula";

export default function Threshold() {
  const [pt, setPt] = useState(0.1);

  return (
    <Lesson path="/threshold">
      <h1>Threshold probability</h1>
      <p className="lede">
        The threshold probability <em>p</em>
        <sub>t</sub> is the predicted risk at which you would switch from
        "don't treat" to "treat". It is not a property of the model — it is a
        statement of preference, and it secretly fixes how you trade one kind of
        error against the other.
      </p>

      <h2>Choosing p<sub>t</sub> is choosing an exchange rate</h2>
      <p>
        Start with the paper's surgeon. They would dissect the seminal-vesicle tip
        once the predicted risk of invasion reaches <strong>10%</strong>. Whether
        they say so or not, that choice declares a missed invasion to be{" "}
        <strong>nine times</strong> worse than an unnecessary dissection. Where does
        "nine" come from?
      </p>
      <p>
        Set the decision tree for "treat" versus "don't treat" equal at the
        indifference point and the algebra collapses to a single ratio (Vickers
        &amp; Elkin, 2006, Eq. 1): the <strong>odds</strong> of the threshold
        equal the harm of a false positive relative to the benefit of a true
        positive.
      </p>
      <Formula name="thresholdOdds" />
      <p>
        Read the other way round, the same equation gives how many times worse a
        false negative is than a false positive. At p<sub>t</sub> = 10% that is
        (1 − 0.1)/0.1 = 9 — exactly the surgeon's figure:
      </p>
      <Formula name="fnTimesWorse" />

      <h2>Feel the trade-off</h2>
      <p className="muted">
        Move the threshold and watch the balance tip. A low p<sub>t</sub> loads
        the false-negative pan: you would rather over-treat than miss a case.
      </p>
      <div className="figure-demo">
        <BalanceScale pt={pt} />
        <ThresholdSlider pt={pt} onChange={setPt} />
      </div>

      <p>
        This is why the threshold probability does <em>double duty</em> in the
        next steps: it is simultaneously the cutoff that turns a continuous risk
        into a yes/no decision, and the exchange rate that prices false positives
        against true positives. Hold onto that — it is the single most-missed idea
        in decision curve analysis.
      </p>
    </Lesson>
  );
}
