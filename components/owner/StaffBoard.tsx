"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import button from "@/components/Button.module.css";
import { QrCode } from "@/components/QrCode";
import { TextField } from "./fields";
import { PlusIcon } from "./icons";
import type { FormAction, Made } from "./types";
import css from "./owner.module.css";
import staff from "./staff.module.css";

export type PersonRow = { id: string; name: string; role: "owner" | "staff" };

/**
 * Who can stamp. Adding someone makes a one-time link to open on their phone; a lost phone gets a new link;
 * removing someone signs them out everywhere. Their past stamps stay in the numbers.
 */
export function StaffBoard({
  people,
  me,
  makeLink,
  remove,
  wifiOnly,
}: {
  people: PersonRow[];
  me: string;
  makeLink: FormAction<Made>;
  remove: (form: FormData) => void | Promise<void>;
  /** Running on plain http: phone cameras won't open, so say how to stamp meanwhile. */
  wifiOnly: boolean;
}) {
  const [made, action, pending] = useActionState(makeLink, null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [shown, setShown] = useState<Made>(null);
  const [asking, setAsking] = useState<string | null>(null);

  // A new link replaces the form; a problem keeps the form open.
  useEffect(() => {
    setShown(made);
    if (made?.ok) {
      setAdding(false);
      setName("");
    }
  }, [made]);

  return (
    <>
      <p className={css.intro}>Each person gets their own link. They open it once on their phone and stay signed in for 30 days.</p>

      {shown?.ok ? <LinkCard made={shown} onDone={() => setShown(null)} /> : null}

      {adding ? (
        <form action={action} className={staff.add} noValidate>
          <h2 className={css.title}>Add someone</h2>
          <TextField name="name" label="Their name" value={name} onChange={setName} autoFocus error={shown && !shown.ok ? shown.problem.message : undefined} />
          <fieldset className={staff.roles}>
            <legend>What can they do?</legend>
            <label>
              <input type="radio" name="role" value="staff" defaultChecked />
              <span>
                <strong>Stamp cards</strong>
                For your counter staff.
              </span>
            </label>
            <label>
              <input type="radio" name="role" value="owner" />
              <span>
                <strong>Stamp cards and see the numbers</strong>
                For a partner or manager. They can also add and remove people.
              </span>
            </label>
          </fieldset>
          <div className={staff.actions}>
            <button className={button.button} disabled={pending}>
              {pending ? "Making their link…" : "Make their link"}
            </button>
            <button type="button" className={css.ghost} onClick={() => (setAdding(false), setShown(null))}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className={`${css.ghost} ${staff.addButton}`} onClick={() => (setAdding(true), setShown(null))}>
          <PlusIcon />
          Add someone
        </button>
      )}

      <section className={staff.list} aria-labelledby="people">
        <h2 id="people" className={css.title}>
          People
        </h2>
        <ul>
          {people.map((p) => (
            <li key={p.id} className={staff.person}>
              <div className={staff.who}>
                <strong>{p.name}</strong>
                <span>{p.role === "owner" ? "Owner: stamps and sees the numbers" : "Staff: stamps cards"}</span>
              </div>
              {p.id === me ? (
                <span className={staff.you}>You</span>
              ) : asking === p.id ? (
                <form action={remove} className={staff.confirm}>
                  <input type="hidden" name="id" value={p.id} />
                  <p>
                    Remove {p.name}? They’re signed out on every phone. Their past stamps stay in your numbers.
                  </p>
                  <div className={css.row}>
                    <button className={staff.danger}>Remove {p.name}</button>
                    <button type="button" className={css.ghost} onClick={() => setAsking(null)}>
                      Keep
                    </button>
                  </div>
                </form>
              ) : (
                <div className={staff.tools}>
                  <form action={action}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className={staff.link} disabled={pending}>
                      New link
                    </button>
                  </form>
                  <button type="button" className={staff.link} onClick={() => setAsking(p.id)}>
                    Remove
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {wifiOnly ? (
        <div className={css.note}>
          <strong>Scanning with phones</strong>
          <p>
            Phone cameras only open on a secure (https) web address, and this computer’s address isn’t one. For now, use
            Scan cards on this computer: hold the guest’s card up to its camera. To scan with phones, put Mohar online.
          </p>
        </div>
      ) : null}
    </>
  );
}

function LinkCard({ made, onDone }: { made: Extract<Made, { ok: true }>; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => panel.current?.focus(), []);
  const text = `Hi ${made.name}, here’s your link to stamp cards${made.role === "owner" ? " and see the numbers" : ""}. Open it on your phone. It works once, for 7 days: ${made.link}`;

  return (
    <section ref={panel} tabIndex={-1} className={staff.ready} aria-labelledby="ready">
      <h2 id="ready" className={css.title}>
        {made.name}’s link is ready
      </h2>
      <p>Open it on {made.name}’s phone: scan this code with its camera, or send the link. It works once, for 7 days.</p>
      <div className={staff.code}>
        <QrCode value={made.link} label={`Join link for ${made.name}`} />
      </div>
      <div className={css.row}>
        <a className={css.ghost} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
          Send on WhatsApp
        </a>
        <button
          type="button"
          className={css.ghost}
          onClick={async () => {
            await navigator.clipboard?.writeText(made.link).catch(() => undefined);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy link"}
        </button>
        <button type="button" className={css.ghost} onClick={onDone}>
          Done
        </button>
      </div>
    </section>
  );
}
