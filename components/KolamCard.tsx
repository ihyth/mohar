"use client";

import { useId, useState, type CSSProperties } from "react";
import { cardLoop, UNIT } from "@/lib/kolam";
import { Grain } from "./Grain";
import css from "./KolamCard.module.css";
import { Tumbler } from "./Tumbler";

export type StampCount = 6 | 8 | 10;

type Props = {
  count: StampCount;
  /** One entry per stamp, oldest first: the visit date, such as "20 Dec". */
  visits: string[];
  cafe: string;
  place: string;
  reward: string;
  /** Throws powder on the newest stamp. The others stay still. */
  justFilled?: boolean;
  /** Draws the card on its own patch of ground, for screens that aren't in the cafe's colour. */
  slab?: boolean;
};

// Room round the drawing: petals need it above and below, but at the sides it only shrinks the dates.
const EDGE = 30;
const SIDE = 4;
const PETAL = "M0 0C-17 -8 -12 -24 0 -34C12 -24 17 -8 0 0Z";
// Where thrown grains land: angle, distance, size. Fixed, so server and browser agree.
const GRAINS = Array.from({ length: 16 }, (_, i) => [i * 137.5, 40 + ((i * 29) % 34), 1.6 + ((i * 7) % 5) * 0.6] as const);

/** The stamp card: a kolam that gains one loop of line and one heap of powder per visit. */
export function KolamCard({ count, visits, cafe, place, reward, justFilled = false, slab = false }: Props) {
  const id = useId();
  const cols = count / 2;
  const stamps = Math.min(visits.length, count);
  const full = stamps === count;

  // A redeemed card is swept away, as a kolam is each morning.
  const [shown, setShown] = useState(visits);
  const [swept, setSwept] = useState<string[] | null>(null);
  if (shown !== visits) {
    if (visits.length === 0 && shown.length > 0) setSwept(shown);
    setShown(visits);
  }

  const heap = (i: number, date: string | undefined) => {
    const [day, month] = date?.split(" ") ?? [];
    const x = ((i % cols) + 0.5) * UNIT;
    const y = (Math.floor(i / cols) + 0.5) * UNIT;
    const fresh = justFilled && i === stamps - 1;
    return (
      <g
        key={i}
        className={css.visit}
        data-new={fresh || undefined}
        style={
          {
            "--wait": fresh ? "0ms" : `${i * 70}ms`,
            "--powder": `var(--powder-${(i + Math.floor(i / cols)) % 3})`,
            "--on-powder": `var(--on-powder-${(i + Math.floor(i / cols)) % 3})`,
          } as CSSProperties
        }
      >
        <path className={css.shade} pathLength={1} d={cardLoop(i, count)} />
        <path className={css.line} pathLength={1} d={cardLoop(i, count)} />
        <g transform={`translate(${x} ${y})`}>
          <g className={css.heap}>
            <g filter={`url(#${id}grain)`}>
              <ellipse cy="5" rx="31" ry="29" className={css.heapShade} />
              <circle r="30" className={css.powder} />
            </g>
            <text className={css.date} y="4">{day}</text>
            <text className={css.month} y="20">{month}</text>
          </g>
          {fresh &&
            GRAINS.map(([turn, far, size]) => (
              <circle
                key={turn}
                className={css.grain}
                r={size}
                style={
                  {
                    "--x": `${Math.round(Math.cos((turn * Math.PI) / 180) * far)}px`,
                    "--y": `${Math.round(Math.sin((turn * Math.PI) / 180) * far)}px`,
                  } as CSSProperties
                }
              />
            ))}
        </g>
      </g>
    );
  };

  return (
    <div
      role="img"
      aria-label={`${cafe}, ${place}. ${stamps} of ${count} stamps${full ? ", card full" : ""}. Reward: ${reward}`}
      className={css.card}
      data-slab={slab || undefined}
      data-full={full || undefined}
    >
      <div className={css.head}>
        <span className={css.cafe}>{cafe}</span>
        <span className={css.place}>{place}</span>
      </div>
      <svg className={css.kolam} viewBox={`${-SIDE} ${-EDGE} ${cols * UNIT + SIDE * 2} ${2 * UNIT + EDGE * 2}`}>
        <defs>
          <Grain id={`${id}grain`} />
        </defs>

        {full && (
          <g className={css.petals}>
            {Array.from({ length: count }, (_, i) => {
              const x = ((i % cols) + 0.5) * UNIT;
              const top = i < cols;
              return (
                <g key={i} transform={`translate(${x} ${top ? 8 : 2 * UNIT - 8}) scale(1 ${top ? 1 : -1})`}>
                  <g className={css.petal} style={{ "--wait": `${420 + (i % cols) * 60}ms` } as CSSProperties}>
                    <g filter={`url(#${id}grain)`}>
                      <path d={PETAL} transform={`translate(0 ${top ? 4 : -4})`} opacity=".28" />
                      <path d={PETAL} style={{ fill: `var(--powder-${i % 3})` }} />
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {Array.from({ length: count }, (_, i) => (
          <path key={i} className={css.route} d={cardLoop(i, count)} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          if (i < stamps) return null;
          const x = ((i % cols) + 0.5) * UNIT;
          const y = (Math.floor(i / cols) + 0.5) * UNIT;
          return i === count - 1 ? (
            <g key={i} className={css.reward}>
              <circle data-dot cx={x} cy={y} r="30" />
              <Tumbler x={x - 18} y={y - 19} width={36} height={36} />
            </g>
          ) : (
            <circle key={i} data-dot className={css.dot} cx={x} cy={y} r="7" />
          );
        })}

        {visits.slice(0, count).map((date, i) => heap(i, date))}
        {swept && (
          <g className={css.swept} onAnimationEnd={(e) => e.target === e.currentTarget && setSwept(null)}>
            {swept.map((date, i) => heap(i, date))}
          </g>
        )}
      </svg>
    </div>
  );
}
