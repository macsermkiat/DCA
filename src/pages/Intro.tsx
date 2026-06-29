import { Link } from "react-router-dom";
import Lesson from "../components/Lesson";

export default function Intro() {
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
          rebuilds the paper's Figure&nbsp;2 by hand.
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

      <section className="card" aria-labelledby="orient">
        <h2 id="orient">By the end, you'll read this chart</h2>
        <p>
          A decision curve plots <strong>net benefit</strong> (y) against the{" "}
          <strong>threshold probability</strong> (x) for three strategies: use the
          model, treat everyone, or treat no one. The skill is reading it{" "}
          <em>vertically</em>: at a fixed threshold, the highest line wins.
        </p>
        <p className="muted">
          The interactive figure lands once you've met the threshold probability and
          net benefit — that's the next two pages.
        </p>
      </section>
    </Lesson>
  );
}
