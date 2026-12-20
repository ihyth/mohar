import { loopRound } from "@/lib/kolam";
import css from "./Steps.module.css";
import { Tumbler } from "./Tumbler";

const LOOP = loopRound(0, 0, () => false);

const PICTURES = [
  <g key="show">
    <rect x="22" y="6" width="56" height="88" rx="12" className={css.line} />
    <path d="M34 26h13v13H34zM53 26h13v13H53zM34 45h13v13H34z" className={css.finder} />
    <path d="M53 45h6v6h-6zM61 53h6v6h-6z" className={css.solid} />
    <path d="M44 80h12" className={css.line} />
  </g>,
  <g key="stamp">
    <path d={LOOP} className={css.line} />
    <circle cx="50" cy="50" r="22" className={css.powder} />
  </g>,
  <Tumbler key="free" x={14} y={12} width={72} height={72} />,
];

/** Three pictures that explain the whole thing. `now` marks the step you are on. */
export function Steps({ words, now }: { words: [string, string, string]; now?: 0 | 1 | 2 }) {
  return (
    <ol className={css.steps}>
      {words.map((text, i) => (
        <li key={text} aria-current={now === i ? "step" : undefined}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {PICTURES[i]}
          </svg>
          <span>
            {i + 1}. {text}
          </span>
        </li>
      ))}
    </ol>
  );
}
