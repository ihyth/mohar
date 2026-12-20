"use client";

import { useState } from "react";
import button from "@/components/Button.module.css";
import { KolamCard } from "@/components/KolamCard";
import { cafeStyle } from "@/lib/colour";
import { useDemoCard } from "@/components/useDemoCard";
import css from "./demo.module.css";

const PAINTS = { red: "#d21f3c", marigold: "#ffb71c", rose: "#f6afbc", peacock: "#0b5f73" } as const;
type Paint = keyof typeof PAINTS;

export function StampDemo() {
  const card = useDemoCard(8, 4);
  const [paint, setPaint] = useState<Paint>("red");

  return (
    <div className={css.page} style={cafeStyle(PAINTS[paint])}>
      <main className={css.card}>
        <KolamCard
          count={card.count}
          visits={card.visits}
          justFilled={card.justFilled}
          cafe="Test Cafe"
          place="Adyar"
          reward="Free filter coffee"
        />
        <h1>{card.full ? "Card full. This coffee is free" : `${card.left} more for a free filter coffee`}</h1>
        <button type="button" className={button.button} onClick={card.press}>
          {card.full ? "Give the free coffee" : "Add stamp"}
        </button>
      </main>

      <aside className={css.controls} aria-label="Test controls">
        <Choice label="Dots" options={[6, 8, 10] as const} value={card.count} onChange={card.resize} />
        <Choice label="Paint" options={Object.keys(PAINTS) as Paint[]} value={paint} onChange={setPaint} />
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
