import { PT_MIN, PT_MAX } from "../hooks/usePlaygroundState";

// A native range input is the primary, fully keyboard-operable control
// (arrows / Home / End / PageUp / PageDown) and exposes role="slider" with
// aria-value* for free. Pointer drag is the browser's built-in enhancement, not
// the only path. We add aria-valuetext so it reads "10 percent", not "0.1".
export default function ThresholdSlider({
  pt,
  onChange,
}: {
  pt: number;
  onChange: (pt: number) => void;
}) {
  const percent = Math.round(pt * 100);
  return (
    <div className="slider">
      <div className="slider__head">
        <label className="slider__label" htmlFor="pt-slider">
          Threshold probability <span className="slider__sub">(p<sub>t</sub>)</span>
        </label>
        <output className="slider__value" htmlFor="pt-slider">
          {percent}%
        </output>
      </div>
      <input
        id="pt-slider"
        className="slider__input"
        type="range"
        min={Math.round(PT_MIN * 100)}
        max={Math.round(PT_MAX * 100)}
        step={1}
        value={percent}
        aria-valuetext={`${percent} percent`}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
      <p className="slider__hint muted">
        Coupled by default: this single value is both the treatment cutoff and the
        rate at which you trade a false positive against a false negative.
      </p>
    </div>
  );
}
