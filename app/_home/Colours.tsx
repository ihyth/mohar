"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import { KolamCard, type StampCount } from "@/components/KolamCard";
import { cafeStyle, cafeTheme } from "@/lib/colour";
import css from "./home.module.css";

const PAINTS = [
  ["Leaf", "#087a4c"],
  ["Peacock", "#0b5f73"],
  ["Indigo", "#2446b8"],
  ["Plum", "#7a1f57"],
  ["Marigold", "#ffb71c"],
  ["Rose", "#f6afbc"],
] as const;
const DAYS = ["2 Nov", "9 Nov", "15 Nov", "22 Nov", "29 Nov", "4 Dec", "8 Dec"];

/** The whole section takes the colour you pick, spreading from your finger. */
export function Colours() {
  const [{ colour, before, x, y }, pick] = useState({ colour: "#087a4c", before: "#087a4c", x: 0, y: 0 });
  const [count, setCount] = useState<StampCount>(8);
  const [visits, setVisits] = useState(DAYS.slice(0, 5));

  function paint(event: MouseEvent<HTMLButtonElement>, next: string) {
    if (next === colour) return;
    const section = event.currentTarget.closest("section")!.getBoundingClientRect();
    const spot = event.currentTarget.getBoundingClientRect();
    pick({ colour: next, before: colour, x: spot.x + spot.width / 2 - section.x, y: spot.y + spot.height / 2 - section.y });
  }

  function resize(next: StampCount) {
    setCount(next);
    setVisits(DAYS.slice(0, next - 3));
  }

  return (
    <section className={css.colours} style={{ ...cafeStyle(colour), backgroundColor: before }}>
      <div key={colour} className={css.flood} style={{ "--from": `${x}px ${y}px` } as CSSProperties} />
      <div className={css.coloursText}>
        <h2>It’s your card, not ours</h2>
        <p>Your name, your colour, your reward. Pick a paint.</p>
        <div className={css.paints} role="group" aria-label="Card colour">
          {PAINTS.map(([name, hex]) => (
            <button
              key={hex}
              type="button"
              aria-pressed={hex === colour}
              style={{ background: hex, color: cafeTheme(hex).ink }}
              onClick={(event) => paint(event, hex)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={css.counts} role="group" aria-label="Stamps on a card">
          {([6, 8, 10] as const).map((n) => (
            <button key={n} type="button" aria-pressed={n === count} onClick={() => resize(n)}>
              {n} visits
            </button>
          ))}
        </div>
      </div>
      <div className={css.bigCard}>
        <KolamCard key={count} count={count} visits={visits} cafe="Your cafe" place="Your street" reward="Free filter coffee" />
      </div>
    </section>
  );
}
