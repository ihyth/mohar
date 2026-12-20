"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import button from "@/components/Button.module.css";
import guest from "@/components/guest.module.css";
import { KolamCard } from "@/components/KolamCard";
import { Steps } from "@/components/Steps";
import type { PassView } from "@/lib/pass/service";
import { midSentence } from "@/lib/words";
import css from "./play.module.css";

type Last = "nothing" | "stamped" | "given";

/** Walks one person through the whole thing: scan, stamp, free coffee. One thing to do at a time. */
export function Play({ code }: { code: ReactNode }) {
  const [card, setCard] = useState<PassView | null>(null);
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<Last>("nothing");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const current = useRef("");

  const look = useCallback(async () => {
    const seen: PassView | null = await fetch("/api/dev/open", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null), () => null);
    setOpen(!!seen);
    if (!seen) return;
    // A different phone, so its own story starts.
    if (seen.serial !== current.current) setLast("nothing");
    current.current = seen.serial;
    setCard((old) => (JSON.stringify(old) === JSON.stringify(seen) ? old : seen));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => void look(), 1000);
    return () => clearInterval(timer);
  }, [look]);

  async function press() {
    if (!card || busy) return;
    setBusy(true);
    setProblem("");
    const form = new FormData();
    form.set("action", card.full ? "redeem" : "stamp");
    form.set("serial", card.serial);
    form.set("skip-cooldown", "1");
    try {
      const reply = await fetch("/api/dev/stamp", { method: "POST", body: form }).then((r) => r.json());
      if (reply.ok) setLast(card.full ? "given" : "stamped");
      else setProblem(reply.message);
      await look();
    } catch {
      setProblem("That didn’t work. Press the button again.");
    } finally {
      setBusy(false);
    }
  }

  const reward = card ? midSentence(card.card.reward) : "free coffee";
  const left = card ? card.card.count - card.visits.length : 0;

  return (
    <main className={css.play}>
      <Steps words={["Scan", "Get stamps", "Free coffee"]} now={!card ? 0 : card.full || last === "given" ? 2 : 1} />

      {!card ? (
        <div className={css.stage}>
          <div className={css.say}>
            <h1>Point your phone’s camera at this square</h1>
            <p>A link pops up on your phone. Tap it, then tap “Get my card”. This page will know when you’re done.</p>
            <p className={css.hint}>Nothing happening? Put your phone on the same Wi-Fi as this computer.</p>
          </div>
          <div className={css.code}>{code}</div>
        </div>
      ) : (
        <div className={css.stage}>
          <div className={css.say}>
            <h1 aria-live="polite">
              {card.full
                ? "The card is full!"
                : last === "stamped"
                  ? "Look at your phone!"
                  : last === "given"
                    ? "Enjoy your coffee!"
                    : "Now you’re the cafe"}
            </h1>
            <p>
              {card.full
                ? `Every dot is joined, so the guest gets a ${reward}. Press the button to give it.`
                : last === "stamped"
                  ? `The stamp landed on it. ${left} more for a ${reward}.`
                  : last === "given"
                    ? "The card is empty again, ready for the next visit. That’s all there is to it."
                    : "Your phone is the guest’s. Press the button to give it a stamp."}
            </p>
            <button type="button" className={button.button} aria-busy={busy} onClick={() => void press()}>
              {card.full ? "Give the free coffee" : last === "stamped" ? "Give another stamp" : last === "given" ? "Play again" : "Give a stamp"}
            </button>
            {problem && <p role="alert">{problem}</p>}
            {last === "given" && (
              <form action="/api/dev/staff" method="post">
                <button className={guest.quiet} name="from" value="poster">
                  Now see what the staff use
                </button>
              </form>
            )}
            {!open && <p className={css.hint}>Your phone went to sleep or left the card. Open it again to watch.</p>}
          </div>
          <KolamCard
            count={card.card.count}
            visits={card.visits}
            justFilled={last === "stamped"}
            cafe={card.card.cafe}
            place={card.card.place}
            reward={card.card.reward}
          />
        </div>
      )}
    </main>
  );
}
