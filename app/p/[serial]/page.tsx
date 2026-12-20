import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import css from "@/components/guest.module.css";
import { QrCode } from "@/components/QrCode";
import { cafeStyle } from "@/lib/colour";
import { getDb } from "@/lib/db/client";
import { googleConfig } from "@/lib/google/wallet";
import { getPass } from "@/lib/pass/service";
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
  const view = await getPass(await getDb(), serial);
  if (!view) notFound();
  const isApple = /iPhone|iPad|Macintosh/.test((await headers()).get("user-agent") ?? "");
  const walletFailed = (await searchParams).wallet === "failed";

  return (
    <div className={css.ground} style={cafeStyle(view.card.colour)}>
    <main className={css.page}>
      <LiveCard initial={view} />
      <div className={css.code}>
        <QrCode value={serial} label="QR code for staff to scan" />
        <p>Show this to the staff. They’ll add your stamp.</p>
      </div>
      {googleConfig() && !isApple && (
        <form action={`/api/card/${serial}/google`} method="post">
          <button className={css.outline}>Add to Google Wallet</button>
        </form>
      )}
      {walletFailed && <p role="alert">Google Wallet didn’t answer. Your card still works here. Try again later.</p>}
      <p className={css.small}>
        To find this card again, scan the cafe’s poster with this phone, or add this page to your home screen.{" "}
        <Link href={`/privacy?card=${serial}`}>What we keep, and how to delete it</Link>
      </p>
    </main>
    </div>
  );
}
