import type { CSSProperties } from "react";
import { StampIcon, type StampIconName } from "./StampIcon";
import css from "./StampGrid.module.css";

export type StampCount = 6 | 8 | 10;

// Looks hand-stamped, but fixed per slot: server and browser must agree, and a
// stamp should not change angle between visits. All within -6 to 6 degrees.
const TILTS = [-4, 3, -2, 5, -5, 2, 6, -3, 4, -6];

type Props = {
  count: StampCount;
  filled: number;
  icon?: StampIconName;
  /** Plays the stamp-slam on the newest stamp. Change `key` to replay it. */
  justFilled?: boolean;
};

export function StampGrid({ count, filled, icon = "cup", justFilled = false }: Props) {
  const stamps = Math.max(0, Math.min(filled, count));
  const full = stamps === count;

  return (
    <div
      role="img"
      aria-label={`${stamps} of ${count} stamps${full ? ", card full" : ""}`}
      className={css.grid}
      data-full={full || undefined}
      style={{ "--columns": count / 2 } as CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => {
        const isFilled = i < stamps;
        const isNew = justFilled && i === stamps - 1;
        return (
          <span key={i} className={css.slot} data-filled={isFilled || undefined} data-new={isNew || undefined}>
            {isFilled && (
              <span className={css.mark} style={{ "--tilt": `${TILTS[i]}deg` } as CSSProperties}>
                <StampIcon name={icon} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
