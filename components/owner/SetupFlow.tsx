"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import button from "@/components/Button.module.css";
import type { StampCount } from "@/components/KolamCard";
import { readCafe, readName, type Field, type Problem as Issue } from "@/lib/cafe/form";
import { cafeStyle } from "@/lib/colour";
import { CardPreview, ColourField, CountField, Problem, TextField } from "./fields";
import type { FormAction, Saved } from "./types";
import css from "./setup.module.css";

export type Draft = { cafe: string; place: string; colour: string; reward: string; count: StampCount; owner: string };

const START: Draft = { cafe: "", place: "", colour: "#d21f3c", reward: "Free filter coffee", count: 8, owner: "" };

// Which answers each screen asks for, in the order readCafe checks them.
const STEPS: Field[][] = [["cafe", "place"], ["colour"], ["reward", "count"], ["owner"]];

const asForm = (d: Draft) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(d)) form.set(key, String(value));
  return form;
};

/** The problem with this screen's answers, if any. Later screens aren't checked yet. */
function check(step: number, draft: Draft): Issue | null {
  if (step === 3) {
    const owner = readName(asForm(draft), "owner", "Write your name.");
    return owner.ok ? null : owner.problem;
  }
  const read = readCafe(asForm(draft));
  return !read.ok && STEPS[step]!.includes(read.problem.field) ? read.problem : null;
}

/**
 * First run: four short screens, one question each, with the real card drawn as you go.
 * The page itself turns the cafe's colour, as the guests' pages will be.
 */
export function SetupFlow({
  finish,
  code,
  start,
  aside,
}: {
  finish: FormAction<Saved>;
  /** The secret from the setup link, sent back so the server knows this is the person at the computer. */
  code?: string;
  start?: Partial<Draft>;
  /** Something extra in the top bar, such as the demo's way past setup. */
  aside?: ReactNode;
}) {
  const [draft, setDraft] = useState<Draft>({ ...START, ...start });
  const [step, setStep] = useState(0);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [state, action, pending] = useActionState(finish, null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // The server can still refuse an answer: go back to the screen that asked it.
  useEffect(() => {
    if (state && !state.ok) {
      setStep(Math.max(0, STEPS.findIndex((fields) => fields.includes(state.problem.field))));
      setIssue(state.problem);
    }
  }, [state]);

  // New screen: take screen readers and keyboards to its question. Not on first load.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step]);

  const set = <K extends keyof Draft>(key: K) => (value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (issue?.field === key) setIssue(null);
  };
  const errorFor = (field: Field) => (issue?.field === field ? issue.message : undefined);

  function next(e: FormEvent<HTMLFormElement>) {
    const problem = check(step, draft);
    setIssue(problem);
    if (problem || step < 3) e.preventDefault();
    if (!problem && step < 3) setStep(step + 1);
  }

  const last = step === 3;
  return (
    <div className={css.ground} style={cafeStyle(draft.colour)}>
      <div className={css.layout}>
        <header className={css.top}>
          <span className={css.brand}>Mohar</span>
          {aside}
          <ol className={css.dots} aria-label={`Step ${step + 1} of 4`}>
            {STEPS.map((_, i) => (
              <li key={i} data-done={i < step || undefined} data-now={i === step || undefined} />
            ))}
          </ol>
        </header>

        <form className={css.step} key={step} action={last ? action : undefined} onSubmit={next} noValidate>
          {step === 0 ? (
            <>
              <p className={css.lead}>Let’s make your cafe’s stamp card. It takes about a minute.</p>
              <h1 ref={heading} tabIndex={-1}>
                What’s your cafe called?
              </h1>
              <TextField name="cafe" label="Cafe name" placeholder="Anna’s Coffee" value={draft.cafe} onChange={set("cafe")} error={errorFor("cafe")} autoComplete="organization" />
              <TextField name="place" label="Area" hint="Guests see this under the name." placeholder="Adyar" value={draft.place} onChange={set("place")} error={errorFor("place")} />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <h1 ref={heading} tabIndex={-1}>
                Pick your colour
              </h1>
              <p className={css.lead}>Your guests’ card and pages will be this colour.</p>
              <ColourField value={draft.colour} onChange={set("colour")} error={errorFor("colour")} />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <h1 ref={heading} tabIndex={-1}>
                What do guests get?
              </h1>
              <TextField name="reward" label="Free reward" placeholder="Free filter coffee" value={draft.reward} onChange={set("reward")} error={errorFor("reward")} />
              <CountField value={draft.count} onChange={set("count")} error={errorFor("count")} />
            </>
          ) : null}
          {last ? (
            <>
              <h1 ref={heading} tabIndex={-1}>
                Last one: your name
              </h1>
              <p className={css.lead}>You’ll be the owner. Your staff see this name.</p>
              <TextField name="owner" label="Your name" value={draft.owner} onChange={set("owner")} error={errorFor("owner")} autoComplete="name" />
              {(["cafe", "place", "colour", "reward", "count"] as const).map((key) => (
                <input key={key} type="hidden" name={key} value={draft[key]} />
              ))}
              {code ? <input type="hidden" name="code" value={code} /> : null}
            </>
          ) : null}

          {issue && !STEPS[step]!.includes(issue.field) ? <Problem>{issue.message}</Problem> : null}

          <div className={css.actions}>
            <button className={button.button} disabled={pending}>
              {last ? (pending ? "Making your card…" : "Make my card") : "Next"}
            </button>
            {step > 0 ? (
              <button type="button" className={css.back} onClick={() => (setIssue(null), setStep(step - 1))} disabled={pending}>
                Back
              </button>
            ) : null}
          </div>
        </form>

        <aside className={css.preview} aria-label="Your card so far">
          <CardPreview cafe={draft.cafe} place={draft.place} reward={draft.reward} count={draft.count} colour={draft.colour} />
        </aside>
      </div>
    </div>
  );
}
