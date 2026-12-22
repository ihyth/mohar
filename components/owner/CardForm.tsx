"use client";

import { useActionState, useState } from "react";
import button from "@/components/Button.module.css";
import type { StampCount } from "@/components/KolamCard";
import { CardPreview, ColourField, CountField, TextField } from "./fields";
import type { FormAction, Saved } from "./types";
import css from "./owner.module.css";

export type CardValues = { cafe: string; place: string; places: number; colour: string; reward: string; count: StampCount; guests: number };

/** Change the card's name, colour and reward, and see it as guests will. */
export function CardForm({ card, save }: { card: CardValues; save: FormAction<Saved> }) {
  const [draft, setDraft] = useState(card);
  const [state, action, pending] = useActionState(save, null);
  const set = <K extends keyof CardValues>(key: K) => (value: CardValues[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const errorFor = (field: string) => (state && !state.ok && state.problem.field === field ? state.problem.message : undefined);
  const changed = (Object.keys(card) as (keyof CardValues)[]).some((k) => card[k] !== draft[k]);

  return (
    <div className={css.split}>
      <aside className={css.side} aria-label="How guests see it">
        <CardPreview cafe={draft.cafe} place={draft.place} reward={draft.reward} count={draft.count} colour={draft.colour} slab />
      </aside>
      <form action={action} className={css.form} noValidate>
        <section className={css.group}>
          <TextField name="cafe" label="Cafe name" value={draft.cafe} onChange={set("cafe")} error={errorFor("cafe")} />
          {card.places === 1 ? (
            <TextField name="place" label="Area" hint="Guests see this under the name." value={draft.place} onChange={set("place")} error={errorFor("place")} />
          ) : (
            <input type="hidden" name="place" value={draft.place} />
          )}
        </section>
        <section className={css.group}>
          <ColourField value={draft.colour} onChange={set("colour")} error={errorFor("colour")} />
        </section>
        <section className={css.group}>
          <TextField name="reward" label="Free reward" value={draft.reward} onChange={set("reward")} error={errorFor("reward")} />
          <CountField
            value={draft.count}
            onChange={set("count")}
            error={errorFor("count")}
            locked={card.guests > 0 ? `Guests already have cards with ${card.count} stamps, so this stays at ${card.count}.` : undefined}
          />
        </section>
        <div className={css.save}>
          <button className={button.button} disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </button>
          <p className={css.status} role="status">
            {state?.ok && !changed ? state.message : changed ? "You have changes to save." : ""}
          </p>
        </div>
      </form>
    </div>
  );
}
