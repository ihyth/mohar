"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import button from "@/components/Button.module.css";
import { KolamCard } from "@/components/KolamCard";
import type { VisitReply } from "@/lib/auth/handle";
import type { PassView } from "@/lib/pass/service";
import { cafeStyle } from "@/lib/colour";
import { midSentence } from "@/lib/words";
import type { ScanReply } from "../api/staff/pass/[serial]/route";
import { createReader, hasTorch, openCamera, setTorch } from "./camera";
import css from "./scan.module.css";

const LOOK_EVERY = 120;
const BACK_AFTER = 1500;
/** The same card must be out of sight this long before it is read again. */
const FORGET_AFTER = 2500;

type Sheet =
  | { step: "loading" }
  | { step: "ready"; view: PassView; note: string }
  | { step: "done"; view: PassView; message: string; stamped: boolean }
  | { step: "blocked"; message: string; view: PassView | null };
type Camera = "starting" | "on" | "refused" | "missing";

const OFFLINE = "No internet. Scan the card again to check it.";

export function Scanner({ staffName, place }: { staffName: string; place: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const lastSeen = useRef({ serial: "", at: 0 });
  const [camera, setCamera] = useState<Camera>("starting");
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [serial, setSerial] = useState("");
  const [busy, setBusy] = useState(false);
  const [torch, setTorchState] = useState<"none" | "off" | "on">("none");

  const start = useCallback(async () => {
    if (stream.current) return;
    if (!navigator.mediaDevices) return setCamera("missing");
    setCamera("starting");
    try {
      const opened = await openCamera();
      // Two starts can overlap when the page is hidden and shown quickly.
      if (stream.current || document.hidden || !video.current) return opened.getTracks().forEach((t) => t.stop());
      stream.current = opened;
      video.current.srcObject = opened;
      await video.current.play();
      setTorchState(hasTorch(opened) ? "off" : "none");
      setCamera("on");
    } catch (error) {
      const refused = error instanceof DOMException && error.name === "NotAllowedError";
      setCamera(refused ? "refused" : "missing");
    }
  }, []);

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  // Off while the phone is locked or another app is open.
  useEffect(() => {
    const onChange = () => (document.hidden ? stop() : void start());
    onChange();
    document.addEventListener("visibilitychange", onChange);
    return () => {
      document.removeEventListener("visibilitychange", onChange);
      stop();
    };
  }, [start, stop]);

  const open = useCallback(async (code: string) => {
    if (!/^[\w-]{22}$/.test(code)) {
      setSheet({ step: "blocked", view: null, message: "That isn’t a stamp card. Ask the guest to open their card." });
      return;
    }
    setSerial(code);
    setSheet({ step: "loading" });
    try {
      const response = await fetch(`/api/staff/pass/${code}`, { cache: "no-store" });
      if (response.status === 401) return location.reload();
      if (!response.ok) throw new Error(String(response.status));
      const reply: ScanReply = await response.json();
      setSheet(
        reply.kind === "blocked"
          ? { step: "blocked", message: reply.message, view: reply.view }
          : { step: "ready", view: reply.view, note: reply.lastVisit },
      );
    } catch {
      lastSeen.current = { serial: "", at: 0 };
      setSheet({ step: "blocked", view: null, message: navigator.onLine ? "Something went wrong. Scan the card again." : OFFLINE });
    }
  }, []);

  // Look for a code whenever the sheet is closed.
  const looking = camera === "on" && !sheet;
  useEffect(() => {
    if (!looking) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    void video.current?.play().catch(() => {});
    createReader().then((read) => {
      async function look() {
        if (stopped) return;
        const code = video.current ? await read(video.current).catch(() => null) : null;
        if (stopped) return;
        if (code) {
          const seen = lastSeen.current;
          const same = seen.serial === code && Date.now() - seen.at < FORGET_AFTER;
          lastSeen.current = { serial: code, at: Date.now() };
          if (!same) {
            video.current?.pause();
            return void open(code);
          }
        }
        timer = setTimeout(look, LOOK_EVERY);
      }
      void look();
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [looking, open]);

  const close = useCallback(() => {
    if (lastSeen.current.serial) lastSeen.current.at = Date.now();
    setSheet(null);
  }, []);

  // After a stamp: back to the camera, or on to the reward if the card is now full.
  useEffect(() => {
    if (sheet?.step !== "done") return;
    const timer = setTimeout(() => {
      if (sheet.view.full) setSheet({ step: "ready", view: sheet.view, note: "last visit today" });
      else close();
    }, BACK_AFTER);
    return () => clearTimeout(timer);
  }, [sheet, close]);

  async function act(action: "stamp" | "redeem") {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serial }),
      });
      if (response.status === 401) return location.reload();
      if (!response.ok) throw new Error(String(response.status));
      const reply: VisitReply = await response.json();
      if (reply.kind === "done" && reply.view) {
        navigator.vibrate?.(30);
        setSheet({ step: "done", view: reply.view, message: reply.message, stamped: action === "stamp" });
      } else {
        setSheet({ step: "blocked", message: reply.message, view: reply.view });
      }
    } catch {
      // The stamp may have been saved before the signal dropped, so don't claim either way.
      lastSeen.current = { serial: "", at: 0 };
      setSheet({ step: "blocked", view: null, message: OFFLINE });
    } finally {
      setBusy(false);
    }
  }

  async function toggleTorch() {
    if (!stream.current) return;
    const on = torch !== "on";
    await setTorch(stream.current, on).then(() => setTorchState(on ? "on" : "off"), () => setTorchState("none"));
  }

  return (
    <div data-theme="dark" className={css.screen}>
      <video ref={video} className={css.video} playsInline muted />
      <header className={css.top}>
        <strong>{place}</strong>
        <span>{staffName}</span>
      </header>

      {(camera === "refused" || camera === "missing") && (
        <main className={css.trouble}>
          <h1>{camera === "refused" ? "Let this page use the camera" : "We can’t open a camera here"}</h1>
          <p>
            {camera === "refused"
              ? "Open this site’s settings in your browser, allow the camera, then try again."
              : "Close other apps that use the camera, then try again. The page must also have a secure (https) address."}
          </p>
          <button type="button" className={button.button} onClick={() => void start()}>
            Try again
          </button>
        </main>
      )}

      {camera !== "refused" && camera !== "missing" && !sheet && (
        <main className={css.aim}>
          <div className={css.frame}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d="M50 10H90C110 10 90 -10 90 10V90C90 110 110 90 90 90H10C-10 90 10 110 10 90V10C10 -10 -10 10 10 10Z" />
            </svg>
          </div>
          <p>{camera === "on" ? "Point at the code on the guest’s phone" : "Starting the camera"}</p>
        </main>
      )}

      {torch !== "none" && !sheet && (
        <button type="button" className={css.torch} aria-pressed={torch === "on"} onClick={() => void toggleTorch()}>
          Light {torch === "on" ? "off" : "on"}
        </button>
      )}

      {sheet && <ResultSheet sheet={sheet} busy={busy} onAct={act} onClose={close} />}
    </div>
  );
}

function ResultSheet(props: {
  sheet: Sheet;
  busy: boolean;
  onAct: (action: "stamp" | "redeem") => void;
  onClose: () => void;
}) {
  const { sheet, busy, onAct, onClose } = props;
  const view = "view" in sheet ? sheet.view : null;

  return (
    <section className={css.sheet} data-step={sheet.step} aria-live="polite">
      {view && (
        <div className={css.card} style={cafeStyle(view.card.colour)}>
        <KolamCard
          slab
          count={view.card.count}
          visits={view.visits}
          justFilled={sheet.step === "done" && sheet.stamped}
          cafe={view.card.cafe}
          place={view.card.place}
          reward={view.card.reward}
        />
        </div>
      )}

      {sheet.step === "loading" && <p className={css.note}>Finding the card</p>}

      {sheet.step === "ready" && (
        <>
          <p className={css.note}>
            {sheet.view.full
              ? `Card full. Give them a ${midSentence(sheet.view.card.reward)}.`
              : `${sheet.view.visits.length} of ${sheet.view.card.count}, ${sheet.note}`}
          </p>
          <button type="button" className={button.button} disabled={busy} onClick={() => onAct(sheet.view.full ? "redeem" : "stamp")}>
            {busy ? "Saving" : sheet.view.full ? "Give the reward" : "Add stamp"}
          </button>
          <button type="button" className={css.cancel} disabled={busy} onClick={onClose}>
            Cancel
          </button>
        </>
      )}

      {sheet.step === "done" && <p className={css.done}>{sheet.message}</p>}

      {sheet.step === "blocked" && (
        <>
          <p role="alert" className={css.blocked}>{sheet.message}</p>
          <button type="button" className={button.button} onClick={onClose}>
            Scan next card
          </button>
        </>
      )}
    </section>
  );
}
