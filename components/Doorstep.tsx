"use client";

import { useId, useMemo, useRef, type CSSProperties, type PointerEvent } from "react";
import { loopRound, UNIT } from "@/lib/kolam";
import css from "./Doorstep.module.css";
import { Grain } from "./Grain";

// Root names, so a guest page uses the powders that suit its cafe's colour.
const POWDERS = ["var(--powder-0)", "var(--powder-2)", "var(--powder-1)"];
// Loose powder that missed the heap: sideways, down, size.
const SPILL = [[-39, 17, 2.6], [34, 25, 2], [41, -14, 2.8], [-29, -31, 1.8]] as const;

type Shape = { cols: number; rows: number; slope: number; reach: number; cut: (mx: number, my: number) => boolean };

/** Where the line turns back instead of crossing. These cuts leave one unbroken line through every dot. */
export const SHAPES = {
  wide: { cols: 15, rows: 9, slope: 0.64, reach: 4.55, cut: (mx, my) => [1, 5].includes((mx * 2 + my * 3) % 6) },
  small: { cols: 9, rows: 5, slope: 0.4, reach: 3.01, cut: (mx, my) => (mx + my * 2) % 5 === 4 },
} satisfies Record<string, Shape>;

export function kolamDots({ cols, rows, slope, reach, cut }: Shape) {
  const midX = (cols - 1) / 2;
  const midY = (rows - 1) / 2;
  const inside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < cols && y < rows && Math.abs(x - midX) * slope + Math.abs(y - midY) <= reach;
  return Array.from({ length: cols * rows }, (_, i) => ({ x: i % cols, y: Math.floor(i / cols) }))
    .filter(({ x, y }) => inside(x, y))
    .map(({ x, y }) => {
      const joined = (dx: number, dy: number) =>
        inside(x + dx, y + dy) && !cut(Math.abs(x + dx / 2 - midX) * 2, Math.abs(y + dy / 2 - midY) * 2);
      const away = Math.abs(x - midX) + Math.abs(y - midY);
      return { x, y, away, joined, path: loopRound(x, y, joined), filled: away % 2 === 0 };
    });
}

/** A kolam that draws itself once. A touch drops powder. */
export function Doorstep({ shape, className = "" }: { shape: keyof typeof SHAPES; className?: string }) {
  const id = useId();
  const { cols, rows } = SHAPES[shape];
  const dots = useMemo(() => kolamDots(SHAPES[shape]), [shape]);
  const last = useRef("");

  function pour(event: PointerEvent<SVGSVGElement>) {
    const spot = (event.target as Element).closest<SVGElement>("[data-dot]");
    const key = spot?.dataset.dot ?? "";
    if (!spot || (key === last.current && event.type !== "pointerdown")) {
      if (!spot) last.current = "";
      return;
    }
    last.current = key;
    const heap = spot.querySelector<SVGElement>("[data-heap]")!;
    const next = (Number(heap.dataset.heap) + 1) % POWDERS.length;
    heap.dataset.heap = String(next);
    heap.style.fill = POWDERS[next]!;
    heap.style.opacity = "1";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    heap.animate(
      [{ transform: "translateY(-34px) scale(.7)", opacity: 0 }, { transform: "scale(1.16, 1.08)", opacity: 1, offset: 0.55 }, { transform: "none", opacity: 1 }],
      { duration: 340, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }

  return (
    <svg
      className={`${css.doorstep} ${className}`}
      viewBox={`0 0 ${cols * UNIT} ${rows * UNIT}`}
      aria-hidden="true"
      onPointerMove={pour}
      onPointerDown={pour}
    >
      <Grain id={`${id}grain`} />
      {dots.map(({ x, y, away, path, filled }) => {
        const colour = away % 3;
        return (
          <g key={`${x}-${y}`} data-dot={`${x}-${y}`} style={{ "--wait": `${Math.round(away * 95)}ms` } as CSSProperties}>
            <rect x={x * UNIT} y={y * UNIT} width={UNIT} height={UNIT} fill="transparent" />
            <path className={css.shade} pathLength={1} d={path} />
            <path className={css.line} pathLength={1} d={path} />
            <g transform={`translate(${(x + 0.5) * UNIT} ${(y + 0.5) * UNIT})`}>
              <circle r="6" className={css.dot} />
              <g className={css.heap}>
                <g data-heap={colour} filter={`url(#${id}grain)`} style={{ fill: POWDERS[colour], opacity: filled ? 1 : 0 }}>
                  <ellipse cy="5" rx="29" ry="27" fill="#000" opacity=".25" />
                  <circle r="28" />
                  {SPILL.map(([sx, sy, r]) => (
                    <circle key={sx} cx={sx} cy={sy} r={r} />
                  ))}
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
