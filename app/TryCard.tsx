"use client";

import button from "@/components/StampButton.module.css";
import { StampGrid } from "@/components/StampGrid";
import { useDemoCard } from "@/components/useDemoCard";
import css from "./home.module.css";

export function TryCard() {
  const card = useDemoCard(8, 5);
  return (
    <div className={css.try}>
      <StampGrid
        key={card.playKey}
        count={card.count}
        visits={card.visits}
        justFilled={card.justFilled}
        cafe="Your cafe"
        place="Your street"
        reward="Free filter coffee"
      />
      <button type="button" className={button.button} onClick={card.press}>
        {card.full ? "Redeem the free coffee" : "Stamp this card"}
      </button>
    </div>
  );
}
