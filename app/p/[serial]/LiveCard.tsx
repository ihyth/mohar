"use client";

import { useEffect, useState } from "react";
import { StampGrid } from "@/components/StampGrid";
import type { PassView } from "@/lib/pass/service";
import { midSentence } from "@/lib/words";

const CHECK_EVERY = 3000;
const total = (v: PassView) => v.cycles * v.card.count + v.visits.length;

/** The coupon. Asks for changes while the page is on screen, and slams new stamps. */
export function LiveCard({ initial }: { initial: PassView }) {
  const [{ view, event, plays }, setState] = useState({
    view: initial,
    event: "none" as "none" | "stamped" | "redeemed",
    plays: 0,
  });

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function check() {
      clearTimeout(timer);
      if (stopped || document.hidden) return;
      try {
        const response = await fetch(`/api/card/${initial.serial}`, { cache: "no-store" });
        if (response.status === 404) return location.reload(); // deleted elsewhere
        if (response.ok) {
          const next: PassView = await response.json();
          if (!stopped) {
            setState((old) => {
              if (next.cycles > old.view.cycles && next.visits.length === 0) {
                return { view: next, event: "redeemed", plays: old.plays };
              }
              if (total(next) <= total(old.view)) return old;
              navigator.vibrate?.(30);
              return { view: next, event: "stamped", plays: old.plays + 1 };
            });
          }
        }
      } catch {
        // Offline or on a weak signal. The card on screen still works; try again.
      }
      if (!stopped) timer = setTimeout(check, CHECK_EVERY);
    }

    document.addEventListener("visibilitychange", check);
    check();
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [initial.serial]);

  const { card, visits, full } = view;
  const reward = midSentence(card.reward);
  return (
    <>
      <StampGrid
        key={plays}
        count={card.count}
        visits={visits}
        justFilled={event === "stamped"}
        cafe={card.cafe}
        place={card.place}
        reward={card.reward}
      />
      <h1 aria-live="polite">
        {full
          ? `Card full. Ask for your ${reward}`
          : event === "redeemed"
            ? "Reward used. Here’s your new card"
            : `${card.count - visits.length} more for a ${reward}`}
      </h1>
    </>
  );
}
