import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import button from "@/components/Button.module.css";
import css from "@/components/guest.module.css";
import { QrCode } from "@/components/QrCode";
import { cafeStyle } from "@/lib/colour";
import { getDb } from "@/lib/db/client";
import { googleConfig } from "@/lib/google/wallet";
import { cardCookieName } from "@/lib/http";
import { getPass } from "@/lib/pass/service";
import { saveCardLink } from "@/lib/whatsapp";
import { LiveCard } from "./LiveCard";

// The link is the key to the card, so keep it out of search and out of referrers.
export const metadata: Metadata = {
  title: "My stamp card",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = { params: Promise<{ serial: string }>; searchParams: Promise<{ wallet?: string }> };

export default async function WebCard({ params, searchParams }: Props) {
  const { serial } = await params;
  const jar = await cookies();
  const db = await getDb();
  const view = await getPass(db, serial);
  if (!view) notFound();
  const { cafe, slug } = view.card;

  // A saved or shared link can be opened on any phone, so ask before this one switches cards.
  const held = jar.get(cardCookieName(slug))?.value;
  const other = held && held !== serial ? await getPass(db, held) : null;
  const otherCard = other?.card.slug === slug ? other : null;

  const asked = await headers();
  const isApple = /iPhone|iPad|Macintosh/.test(asked.get("user-agent") ?? "");
  const scheme = process.env.NODE_ENV === "production" ? "https" : "http";
  const url = `${scheme}://${asked.get("host")}/p/${serial}`;
  const walletFailed = (await searchParams).wallet === "failed";

  return (
    <div className={css.ground} style={cafeStyle(view.card.colour)}>
    <main className={css.page}>
      <LiveCard initial={view} />
      {held !== serial && (
        <form action={`/api/card/${serial}/keep`} method="post" className={css.ask}>
          <h2>Is this your card?</h2>
          {otherCard ? (
            <>
              <p>This phone already has a different {cafe} card.</p>
              <Link className={button.button} href={`/p/${otherCard.serial}`}>
                Open my other card
              </Link>
              <button className={css.quiet}>Use this card instead</button>
            </>
          ) : (
            <button className={button.button}>Keep it on this phone</button>
          )}
        </form>
      )}
      <div className={css.code}>
        <QrCode value={serial} label="QR code for staff to scan" />
        <p>Show this to the staff. They’ll add your stamp.</p>
      </div>
      {held === serial && (
        <a className={css.outline} href={saveCardLink(cafe, url)}>
          Save to my WhatsApp
        </a>
      )}
      {googleConfig() && !isApple && (
        <form action={`/api/card/${serial}/google`} method="post">
          <button className={css.outline}>Add to Google Wallet</button>
        </form>
      )}
      {walletFailed && <p role="alert">Google Wallet didn’t answer. Your card still works here. Try again later.</p>}
      <p className={css.small}>
        {held === serial && "Send it to yourself, and you can open this card on any phone. "}
        <Link href={`/privacy?card=${serial}`}>What we keep, and how to delete it</Link>
      </p>
    </main>
    </div>
  );
}
