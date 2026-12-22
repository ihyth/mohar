"use client";

import { useLayoutEffect, useRef, useState } from "react";
import button from "@/components/Button.module.css";
import { QrCode } from "@/components/QrCode";
import { Steps } from "@/components/Steps";
import { cafeStyle } from "@/lib/colour";
import { midSentence } from "@/lib/words";
import { PrintIcon } from "./icons";
import css from "./owner.module.css";
import poster from "./poster.module.css";

export type PosterCafe = {
  cafe: string;
  place: string;
  colour: string;
  reward: string;
  count: number;
};

/** The counter poster: what guests scan. Printed on A5, the same as it looks here. */
export function Poster({
  cafe,
  url,
  fresh = false,
  wifiOnly,
  reachable,
}: {
  cafe: PosterCafe;
  /** Where the code takes a guest's phone. */
  url: string;
  /** Just set up: say what to do next. */
  fresh?: boolean;
  wifiOnly: boolean;
  reachable: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  // A long cafe name or reward takes more lines, so the QR shrinks until everything fits on the A5 page.
  // Every size is a share of the poster's width, so a fit on screen is a fit on paper.
  useLayoutEffect(() => {
    const inner = sheet.current;
    if (!inner) return;
    const fit = () => {
      let qr = 56;
      inner.style.setProperty("--qr", `${qr}cqi`);
      while (inner.scrollHeight > inner.clientHeight + 1 && qr > 34) {
        qr -= 2;
        inner.style.setProperty("--qr", `${qr}cqi`);
      }
    };
    fit();
    document.fonts?.ready.then(fit);
  }, [cafe.cafe, cafe.place, cafe.reward, cafe.count]);
  return (
    <div className={css.split}>
      <div className={poster.sheetWrap}>
        <article
          className={poster.poster}
          style={cafeStyle(cafe.colour)}
          aria-label="Poster preview"
        >
          <div className={poster.inner} ref={sheet}>
            <header className={poster.head}>
              <strong>{cafe.cafe}</strong>
              <span>{cafe.place}</span>
            </header>
            <p className={poster.offer}>
              Collect {cafe.count} stamps, get a {midSentence(cafe.reward)}
            </p>
            <div className={poster.code}>
              <QrCode value={url} label={`QR code that opens ${url}`} />
              <span>Scan with your phone camera</span>
            </div>
            <div className={poster.steps}>
              <Steps
                words={[
                  "Show your phone",
                  "Get a stamp",
                  `${cafe.count} stamps: it’s free`,
                ]}
              />
            </div>
            <p className={poster.foot}>
              No app. No sign-up. Your card stays on your phone.
            </p>
          </div>
        </article>
      </div>

      <div className={`${css.form} ${poster.controls}`}>
        <div className={css.group}>
          <p className={css.intro}>
            {fresh
              ? "Your card is ready. Print this poster and put it by your till. Guests scan it with their phone camera to get their card."
              : "Put this by your till. Guests scan it with their phone camera to get their card."}
          </p>
          <div className={poster.buttons}>
            <button
              type="button"
              className={button.button}
              onClick={() => window.print()}
            >
              <span className={poster.withIcon}>
                <PrintIcon />
                Print poster
              </span>
            </button>
            <div className={css.row}>
              <button
                type="button"
                className={css.ghost}
                onClick={async () => {
                  await navigator.clipboard
                    ?.writeText(url)
                    .catch(() => undefined);
                  setCopied(true);
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </button>
              <a
                className={css.ghost}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                Open it as a guest
              </a>
            </div>
          </div>
        </div>

        {!reachable ? (
          <div className={`${css.note} ${css.warn}`} role="alert">
            <strong>Phones can’t reach this computer yet</strong>
            <p>
              Connect this computer to your cafe’s Wi-Fi, then reload this page.
              The code will change to an address phones can open.
            </p>
          </div>
        ) : wifiOnly ? (
          <div className={css.note}>
            <strong>Guests need your Wi-Fi</strong>
            <p>
              The code opens <span className={poster.url}>{url}</span>. That
              address works while this computer is on and the guest’s phone is
              on the same Wi-Fi. At home, their card won’t open until Mohar is
              online.
            </p>
          </div>
        ) : (
          <p className={css.intro}>
            The code opens <span className={poster.url}>{url}</span>
          </p>
        )}
      </div>
    </div>
  );
}
