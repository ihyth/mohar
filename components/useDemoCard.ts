"use client";

import { useState } from "react";
import type { StampCount } from "./StampGrid";

const PAST = ["2 Nov", "9 Nov", "15 Nov", "22 Nov", "29 Nov", "4 Dec", "8 Dec", "13 Dec", "16 Dec", "18 Dec"];
const today = () =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date());

/** A pretend card for demos. Real cards go through lib/stamp. */
export function useDemoCard(initialCount: StampCount, initialStamps: number) {
  const [count, setCount] = useState(initialCount);
  const [visits, setVisits] = useState(PAST.slice(0, initialStamps));
  const [plays, setPlays] = useState(0);
  const [justFilled, setJustFilled] = useState(false);
  const full = visits.length >= count;

  function show(stamps: number) {
    setVisits(PAST.slice(0, stamps));
    setJustFilled(false);
  }

  return {
    count,
    visits,
    full,
    left: count - visits.length,
    show,
    resize(next: StampCount) {
      setCount(next);
      show(Math.min(visits.length, next));
    },
    /** Adds a stamp, or redeems a full card. */
    press() {
      if (full) return show(0);
      setVisits([...visits, today()]);
      setJustFilled(true);
      setPlays(plays + 1);
      navigator.vibrate?.(30); // Android only; iPhone browsers ignore it
    },
    /** Pass as `key` so the slam replays on every stamp. */
    playKey: plays,
    justFilled,
  };
}
