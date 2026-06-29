import Lesson from "../components/Lesson";

export default function Threshold() {
  return (
    <Lesson path="/threshold">
      <h1>Threshold probability</h1>
      <p className="lede">
        The threshold probability <em>p</em><sub>t</sub> is the risk at which you
        would switch from "don't treat" to "treat". Choosing it is the same as
        declaring how you weigh a false negative against a false positive.
      </p>
      <p className="muted">Full lesson content lands in build-order step 4.</p>
    </Lesson>
  );
}
