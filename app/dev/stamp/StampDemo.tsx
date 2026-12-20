"use client";

import { useState } from "react";
import { StampGrid, type StampCount } from "@/components/StampGrid";
import { STAMP_ICONS, type StampIconName } from "@/components/StampIcon";
import css from "./demo.module.css";

export function StampDemo() {
  const [count, setCount] = useState<StampCount>(8);
  const [filled, setFilled] = useState(4);
  const [icon, setIcon] = useState<StampIconName>("cup");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [plays, setPlays] = useState(0);
  const [justFilled, setJustFilled] = useState(false);

  const full = filled >= count;
  const left = count - filled;

  function show(next: number) {
    setFilled(next);
    setJustFilled(false);
  }

  function stamp() {
    if (full) return show(0);
    setFilled(filled + 1);
    setJustFilled(true);
    setPlays(plays + 1);
    navigator.vibrate?.(30); // Android only; iPhone browsers ignore it
  }

  return (
    <div data-theme={theme} className={css.page}>
      <main className={css.column}>
        <h1>{full ? "Free filter coffee" : `${left} more for your free coffee`}</h1>
        <p className={css.count}>
          {filled} of {count}
        </p>
        <StampGrid key={plays} count={count} filled={filled} icon={icon} justFilled={justFilled} />
        <button type="button" className={css.primary} onClick={stamp}>
          {full ? "Redeem reward" : "Add stamp"}
        </button>

        <section className={css.controls} aria-label="Test controls">
          <Choice label="Slots" options={[6, 8, 10] as const} value={count} onChange={(c) => { setCount(c); show(Math.min(filled, c)); }} />
          <Choice label="Icon" options={STAMP_ICONS} value={icon} onChange={(i) => { setIcon(i); setJustFilled(false); }} />
          <Choice label="Theme" options={["light", "dark"] as const} value={theme} onChange={setTheme} />
          <div className={css.row}>
            <button type="button" onClick={() => show(0)}>Empty</button>
            <button type="button" onClick={() => show(count - 1)}>One left</button>
            <button type="button" onClick={() => show(count)}>Full</button>
          </div>
        </section>
      </main>
    </div>
  );
}

function Choice<T extends string | number>(props: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className={css.row}>
      <legend>{props.label}</legend>
      {props.options.map((option) => (
        <button key={option} type="button" aria-pressed={option === props.value} onClick={() => props.onChange(option)}>
          {option}
        </button>
      ))}
    </fieldset>
  );
}
