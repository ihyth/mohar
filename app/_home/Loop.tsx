import { Grain } from "@/components/Grain";
import css from "./home.module.css";

const POWDERS = ["var(--turmeric)", "var(--white)", "var(--red)"];
const SPILL = [[-42, 24, 2.4], [38, 32, 2], [44, -20, 3], [-34, -36, 1.8], [10, 46, 2.2], [-47, -6, 1.6]] as const;

/** One of three loops, stacked to make a single line down the page. */
export function Loop({ at }: { at: 0 | 1 | 2 }) {
  const top = at === 0 ? "C80 10 94 45 94 85" : "C72 22 94 45 94 85";
  const bottom = at === 2 ? "S80 160 50 160" : "S72 148 50 170";
  const start = at === 0 ? 10 : 0;
  const right = `M50 ${start}${top}${bottom}`;
  const flip = "translate(100 0) scale(-1 1)";
  return (
    <svg viewBox="0 0 100 170" role="presentation" aria-hidden="true">
      <Grain id={`loop${at}`} />
      <path className={css.chainShade} pathLength={1} d={right} />
      <g transform={flip}>
        <path className={css.chainShade} pathLength={1} d={right} />
      </g>
      <path className={css.chain} pathLength={1} d={right} />
      <g transform={flip}>
        <path className={css.chain} pathLength={1} d={right} />
      </g>
      <g transform="translate(50 85)" filter={`url(#loop${at})`} fill={POWDERS[at]}>
        <ellipse cy="5" rx="31" ry="29" fill="#000" opacity=".4" />
        <circle r="30" />
        {SPILL.map(([x, y, r]) => (
          <circle key={x} cx={x * 0.82} cy={y} r={r} />
        ))}
      </g>
    </svg>
  );
}
