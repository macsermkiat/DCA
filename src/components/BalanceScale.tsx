// A recreated-from-scratch balance scale tied to the exact algebra: the threshold
// odds pt/(1-pt) fix how a false negative is weighed against a false positive.
// The beam tilts toward the heavier (more costly) error. Original styling and
// synthetic illustration — not a trace of any figure.
const MAX_TILT = 15; // degrees

export default function BalanceScale({ pt }: { pt: number }) {
  const ratio = (1 - pt) / pt; // a false negative is `ratio`x as costly as a FP
  // Tilt scales with log(ratio); ratio=1 (pt=0.5) is level, ratio=9 (pt=0.1) is full tilt.
  const tilt =
    Math.max(-1, Math.min(1, Math.log(ratio) / Math.log(9))) * MAX_TILT;
  const ratioText = ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(1);
  const fnWeight = Math.min(28, 12 + ratio * 1.6);

  return (
    <figure className="scale">
      <svg
        className="scale__svg"
        viewBox="0 0 340 230"
        role="img"
        aria-label={`Balance scale at a threshold of ${Math.round(
          pt * 100,
        )} percent: a false negative is weighed as ${ratioText} times as costly as a false positive.`}
      >
        {/* stand */}
        <polygon points="170,60 150,205 190,205" className="scale__post" />
        <rect x={130} y={205} width={80} height={8} rx={3} className="scale__base" />
        <circle cx={170} cy={60} r={5} className="scale__pivot" />

        {/* beam + pans tilt together toward the costlier error */}
        <g
          className="scale__beam-group"
          style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "170px 60px" }}
        >
          <line x1={50} y1={60} x2={290} y2={60} className="scale__beam" />

          {/* left pan: false positive (benchmark weight 1) */}
          <line x1={50} y1={60} x2={50} y2={92} className="scale__cord" />
          <circle cx={50} cy={104} r={12} className="scale__pan scale__pan--fp" />
          <text x={50} y={140} textAnchor="middle" className="scale__pan-label">
            False positive
          </text>
          <text x={50} y={156} textAnchor="middle" className="scale__pan-weight">
            harm = 1
          </text>

          {/* right pan: false negative (weight = ratio) */}
          <line x1={290} y1={60} x2={290} y2={92} className="scale__cord" />
          <circle
            cx={290}
            cy={104}
            r={fnWeight / 2 + 6}
            className="scale__pan scale__pan--fn"
          />
          <text x={290} y={140} textAnchor="middle" className="scale__pan-label">
            False negative
          </text>
          <text x={290} y={156} textAnchor="middle" className="scale__pan-weight">
            harm = {ratioText}
          </text>
        </g>
      </svg>
      <figcaption className="scale__caption">
        At p<sub>t</sub> = {Math.round(pt * 100)}%, choosing to treat at this risk
        says a missed case (false negative) is <strong>{ratioText}×</strong> as
        costly as an unnecessary treatment (false positive).
      </figcaption>
    </figure>
  );
}
