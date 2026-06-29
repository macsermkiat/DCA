import Lesson from "../components/Lesson";

export default function Playground() {
  return (
    <Lesson path="/playground">
      <h1>Decision-curve playground</h1>
      <p className="lede">
        Drag one slider; watch the 2×2 table, the net-benefit readout, and the
        decision curve move together. This is the hero — it lands at the MVP gate
        (build-order step 3).
      </p>
      <p className="muted">Engine and interactive chart are under construction.</p>
    </Lesson>
  );
}
