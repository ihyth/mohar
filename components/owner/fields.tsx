"use client";

import { useId, type ChangeEvent } from "react";
import { KolamCard, type StampCount } from "@/components/KolamCard";
import { CAFE_COLOURS, cafeStyle, cafeTheme } from "@/lib/colour";
import css from "./fields.module.css";

export function TextField({
  name,
  label,
  hint,
  value,
  onChange,
  error,
  autoFocus,
  autoComplete = "off",
  placeholder,
}: {
  name: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoFocus?: boolean;
  autoComplete?: string;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div className={css.field}>
      <label className={css.label} htmlFor={id}>
        {label}
      </label>
      {hint ? (
        <p className={css.hint} id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      <input
        id={id}
        className={css.input}
        name={name}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        required
        maxLength={40}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        placeholder={placeholder}
        enterKeyHint="next"
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint ? `${id}-hint` : "", error ? `${id}-error` : ""].join(" ").trim() || undefined}
      />
      {error ? <Problem id={`${id}-error`}>{error}</Problem> : null}
    </div>
  );
}

export function Problem({ id, children }: { id?: string; children: string }) {
  return (
    <p className={css.error} id={id} role="alert">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path d="M12 7v6" stroke="var(--error-on, var(--white))" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="12" cy="16.8" r="1.4" fill="var(--error-on, var(--white))" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

/** Eight colours to tap, or any colour from the phone's own picker. */
export function ColourField({ value, onChange, error }: { value: string; onChange: (hex: string) => void; error?: string }) {
  const name = useId();
  const own = !CAFE_COLOURS.some((c) => c.hex === value);
  return (
    <fieldset className={css.field}>
      <legend className={css.label}>Colour</legend>
      <input type="hidden" name="colour" value={value} />
      <div className={css.swatches}>
        {CAFE_COLOURS.map((c) => (
          <label key={c.hex} className={css.swatch} title={c.name}>
            <input
              type="radio"
              name={name}
              value={c.hex}
              checked={value === c.hex}
              onChange={() => onChange(c.hex)}
              aria-label={c.name}
            />
            <span style={{ background: c.hex, color: cafeTheme(c.hex).ink }}>
              <Tick />
            </span>
          </label>
        ))}
        <label className={`${css.swatch} ${css.own}`} title="Pick any colour">
          <input
            type="color"
            value={own ? value : "#d21f3c"}
            onChange={(e) => onChange(e.target.value.toLowerCase())}
            aria-label="Pick any colour"
          />
          <span style={own ? { background: value, color: cafeTheme(value).ink } : undefined} data-own={own || undefined}>
            {own ? <Tick /> : <Plus />}
          </span>
        </label>
      </div>
      {error ? <Problem>{error}</Problem> : null}
    </fieldset>
  );
}

const Tick = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M12 6v12M6 12h12" />
  </svg>
);

export function CountField({
  value,
  onChange,
  locked,
  error,
}: {
  value: StampCount;
  onChange: (n: StampCount) => void;
  /** Why the count can't change, when guests already have cards. */
  locked?: string;
  error?: string;
}) {
  const name = useId();
  return (
    <fieldset className={css.field} disabled={Boolean(locked)}>
      <legend className={css.label}>Stamps to fill the card</legend>
      {locked ? <p className={css.hint}>{locked}</p> : null}
      <div className={css.counts}>
        {([6, 8, 10] as const).map((n) => (
          <label key={n} className={css.count}>
            <input type="radio" name={locked ? name : "count"} value={n} checked={value === n} onChange={() => onChange(n)} />
            <span>{n}</span>
          </label>
        ))}
      </div>
      {/* A disabled fieldset sends nothing, so the fixed count still goes with the form. */}
      {locked ? <input type="hidden" name="count" value={value} /> : null}
      {error ? <Problem>{error}</Problem> : null}
    </fieldset>
  );
}

// Fixed, so the preview never jumps about while someone types.
const SAMPLE_VISITS = ["2 Dec", "9 Dec", "16 Dec"];

/** The real card, drawn in the cafe's colour, with three stamps on it. */
export function CardPreview({
  cafe,
  place,
  reward,
  count,
  colour,
  slab = false,
}: {
  cafe: string;
  place: string;
  reward: string;
  count: StampCount;
  colour: string;
  slab?: boolean;
}) {
  return (
    <figure className={css.preview} style={cafeStyle(colour)} data-slab={slab || undefined}>
      <KolamCard count={count} visits={SAMPLE_VISITS} cafe={cafe || "Your cafe"} place={place} reward={reward} slab={slab} />
      <figcaption>
        {count} stamps: {reward || "your reward"}
      </figcaption>
    </figure>
  );
}
