"use client";

import { useRef, useState } from "react";
import button from "@/components/Button.module.css";
import { KolamCard } from "@/components/KolamCard";
import { useDemoCard } from "@/components/useDemoCard";
import { cafeStyle } from "@/lib/colour";
import css from "./home.module.css";

const FLIGHT = 460;

/** Two phones side by side: press the staff one, and the guest's card changes. */
export function TryIt() {
  const card = useDemoCard(8, 5);
  const [sending, setSending] = useState(false);
  const phones = useRef<HTMLDivElement>(null);
  const staff = useRef<HTMLDivElement>(null);
  const guest = useRef<HTMLDivElement>(null);
  const pinch = useRef<HTMLDivElement>(null);

  async function press() {
    if (sending) return;
    const home = phones.current?.getBoundingClientRect();
    const from = staff.current?.getBoundingClientRect();
    const to = guest.current?.querySelector("[data-dot]")?.getBoundingClientRect();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (home && from && to && pinch.current && !still && !card.full) {
      setSending(true);
      // Measured from the row of phones, which isn't tilted as each phone is.
      const x = from.x + from.width / 2 - home.x;
      const y = from.y + from.height / 2 - home.y;
      const dx = to.x + to.width / 2 - home.x - x;
      const dy = to.y + to.height / 2 - home.y - y;
      const at = (byX: number, byY: number, s: number) =>
        `translate(-50%, -50%) translate(${x + byX}px, ${y + byY}px) scale(${s})`;
      await pinch.current
        .animate(
          [
            { transform: at(0, 0, 0.7), opacity: 1 },
            { transform: at(dx * 0.5, Math.min(0, dy) - 70, 1.25), opacity: 1, offset: 0.55 },
            { transform: at(dx, dy, 0.8), opacity: 1 },
          ],
          { duration: FLIGHT, easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
        )
        .finished.catch(() => {});
      setSending(false);
    }
    card.press();
  }

  return (
    <section id="try" className={css.try}>
      <div className={css.tryText}>
        <h2>Go on, stamp one</h2>
        <p>The small phone is your staff’s. The big one is your guest’s, standing across the counter.</p>
      </div>

      <div ref={phones} className={css.phones}>
        <div className={css.staffPhone}>
          <div data-theme="dark" className={css.staffScreen}>
            <div className={css.staffTop}>
              <span>Your street</span>
              <span>Asha</span>
            </div>
            <p>{card.full ? "Card full" : `${card.visits.length} of ${card.count}`}</p>
            <div ref={staff}>
              <button type="button" className={button.button} onClick={() => void press()}>
                {card.full ? "Redeem reward" : "Add stamp"}
              </button>
            </div>
          </div>
        </div>

        <div className={css.guestPhone} style={cafeStyle("#0b5f73")}>
          <div ref={guest} className={css.guestScreen}>
            <KolamCard
              count={card.count}
              visits={card.visits}
              justFilled={card.justFilled}
              cafe="Your cafe"
              place="Your street"
              reward="Free filter coffee"
            />
            <p className={css.state} aria-live="polite">
              {card.full ? "All joined. This coffee is free" : `${card.left} more for a free filter coffee`}
            </p>
          </div>
        </div>
        <div ref={pinch} className={css.pinch} aria-hidden="true" />
      </div>
    </section>
  );
}
