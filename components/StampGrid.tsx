import type { CSSProperties } from "react";
import { RubberStamp } from "./RubberStamp";
import css from "./StampGrid.module.css";
import { Tumbler } from "./Tumbler";

export type StampCount = 6 | 8 | 10;

// How each stamp landed: turn (degrees), sideways and up/down slip (% of stamp).
// Fixed per box, so server and browser agree and stamps stay put between visits.
const LANDINGS = [
  [-11, -3, 2], [7, 4, -4], [-4, -2, 5], [14, 3, 1], [-8, 2, -3],
  [5, -5, 3], [-15, 3, -2], [9, -3, -4], [-6, 4, 3], [11, -2, 2],
] as const;

type Props = {
  count: StampCount;
  /** One entry per stamp, oldest first: the visit date, such as "20 Dec". */
  visits: string[];
  cafe: string;
  place: string;
  reward: string;
  /** Plays the slam on the newest stamp. Change `key` to replay it. */
  justFilled?: boolean;
};

export function StampGrid({ count, visits, cafe, place, reward, justFilled = false }: Props) {
  const stamps = Math.min(visits.length, count);
  const full = stamps === count;

  return (
    <div
      role="img"
      aria-label={`${cafe}, ${place}. ${stamps} of ${count} stamps${full ? ", card full" : ""}. Reward: ${reward}`}
      className={css.coupon}
      data-new={(justFilled && stamps > 0) || undefined}
      style={{ "--columns": count / 2 } as CSSProperties}
    >
      <div className={css.head}>
        <span className={css.cafe}>{cafe}</span>
        <span>{place}</span>
      </div>
      <div className={css.boxes}>
        {Array.from({ length: count }, (_, i) => {
          const [turn, x, y] = LANDINGS[i]!;
          const landing = { "--turn": `${turn}deg`, "--x": `${x}%`, "--y": `${y}%`, "--wear": `${i * 37}px ${i * 53}px` };
          const isReward = i === count - 1;
          return (
            <div key={i} className={css.box} data-reward={isReward || undefined}>
              {isReward ? (
                <>
                  <Tumbler className={css.tumbler} />
                  <span className={css.free}>Free</span>
                </>
              ) : (
                <span className={css.number}>{i + 1}</span>
              )}
              {i < stamps && (
                <span
                  className={css.stamp}
                  data-new={(justFilled && i === stamps - 1) || undefined}
                  style={landing as CSSProperties}
                >
                  <RubberStamp cafe={cafe} place={place} date={visits[i]} />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
