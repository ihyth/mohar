"use client";

import { useState, type CSSProperties } from "react";
import button from "@/components/StampButton.module.css";
import { StampGrid } from "@/components/StampGrid";
import { useDemoCard } from "@/components/useDemoCard";
import css from "./demo.module.css";

const PAPERS = { pink: "--coupon", yellow: "--coupon-yellow", blue: "--coupon-blue" } as const;
type Paper = keyof typeof PAPERS;

export function StampDemo() {
  const card = useDemoCard(8, 4);
  const [paper, setPaper] = useState<Paper>("pink");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const tint = paper === "pink" ? {} : { "--coupon": `var(${PAPERS[paper]})` };

  return (
    <div data-theme={theme} className={css.page}>
      <main className={css.card} style={tint as CSSProperties}>
        <StampGrid
          key={card.playKey}
          count={card.count}
          visits={card.visits}
          justFilled={card.justFilled}
          cafe="Test Cafe"
          place="Adyar"
          reward="Free filter coffee"
        />
        <h1>{card.full ? "Card full. This coffee is free" : `${card.left} more for a free filter coffee`}</h1>
        <button type="button" className={button.button} onClick={card.press}>
          {card.full ? "Redeem reward" : "Add stamp"}
        </button>
      </main>

      <aside className={css.controls} aria-label="Test controls">
        <Choice label="Boxes" options={[6, 8, 10] as const} value={card.count} onChange={card.resize} />
        <Choice label="Paper" options={Object.keys(PAPERS) as Paper[]} value={paper} onChange={setPaper} />
        <Choice label="Theme" options={["light", "dark"] as const} value={theme} onChange={setTheme} />
        <div className={css.row}>
          <span>Jump to</span>
          <button type="button" onClick={() => card.show(0)}>Empty</button>
          <button type="button" onClick={() => card.show(card.count - 1)}>One left</button>
          <button type="button" onClick={() => card.show(card.count)}>Full</button>
        </div>
      </aside>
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
    <div className={css.row} role="group" aria-label={props.label}>
      <span>{props.label}</span>
      {props.options.map((option) => (
        <button key={option} type="button" aria-pressed={option === props.value} onClick={() => props.onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}
