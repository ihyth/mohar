"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import css from "./dashboard.module.css";

export type Column = { key: string; label: string; short: string; n: number; tick?: string };

/** Bars you can tap, hover, or step through with the arrow keys. One number shows above them. */
export function Columns({
  title,
  unit,
  columns,
  mark,
  empty,
}: {
  title: string;
  unit: string;
  columns: Column[];
  /** Index of the one bar to colour in. The rest stay quiet. Without it every bar is the same colour. */
  mark?: number | null;
  empty: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const id = useId();
  const max = Math.max(1, ...columns.map((c) => c.n));
  const total = columns.reduce((sum, c) => sum + c.n, 0);
  const shown = at ?? mark ?? null;
  const read = shown === null ? null : columns[shown];

  const fromPointer = (e: PointerEvent) => {
    const box = plot.current!.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * columns.length);
    setAt(Math.min(columns.length - 1, Math.max(0, i)));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === "Home") setAt(0);
    else if (e.key === "End") setAt(columns.length - 1);
    else if (step) setAt(Math.min(columns.length - 1, Math.max(0, (at ?? shown ?? 0) + step)));
    else return;
    e.preventDefault();
  };

  return (
    <figure className={css.chart}>
      <figcaption className={css.chartTitle}>{title}</figcaption>
      {total === 0 ? (
        <p className={css.empty}>{empty}</p>
      ) : (
        <>
          <p className={css.readout} id={`${id}-read`} aria-live="polite">
            {read ? (
              <>
                <strong>{read.n}</strong> {read.n === 1 ? unit : `${unit}s`} <span>{read.label}</span>
              </>
            ) : (
              <span>Tap a bar to see its number</span>
            )}
          </p>
          <div className={css.plotWrap}>
            <span className={css.top}>{max}</span>
            <div
              ref={plot}
              className={css.plot}
              style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}
              tabIndex={0}
              role="group"
              aria-label={`${title}. Use the left and right arrow keys to move along the bars.`}
              aria-describedby={`${id}-read`}
              onPointerDown={fromPointer}
              onPointerMove={(e) => e.pointerType === "mouse" && fromPointer(e)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
              onBlur={() => setAt(null)}
              onKeyDown={onKey}
            >
              {columns.map((c, i) => (
                <span key={c.key} className={css.cell} data-on={shown === i ? "" : undefined}>
                  <span
                    className={css.bar}
                    data-hot={mark === undefined || mark === i ? "" : undefined}
                    style={{ height: `${c.n ? Math.max(3, (c.n / max) * 100) : 0}%`, animationDelay: `${i * 12}ms` }}
                  />
                </span>
              ))}
            </div>
          </div>
          <div className={css.ticks} style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }} aria-hidden="true">
            {columns.map((c) => (
              <span key={c.key} className={css.tick} data-show={c.tick ? "" : undefined}>
                {c.tick}
              </span>
            ))}
          </div>
          <details className={css.numbers}>
            <summary>Show as numbers</summary>
            <table>
              <tbody>
                {columns.map((c) => (
                  <tr key={c.key}>
                    <th scope="row">{c.label}</th>
                    <td>{c.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </figure>
  );
}
