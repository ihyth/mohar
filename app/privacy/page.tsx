import type { Metadata } from "next";
import Link from "next/link";
import css from "@/components/guest.module.css";
import { getDb } from "@/lib/db/client";
import { getPass } from "@/lib/pass/service";

export const metadata: Metadata = { title: "What we keep", robots: { index: false }, referrer: "no-referrer" };

type Props = { searchParams: Promise<{ card?: string; deleted?: string }> };

/** Draft wording. Change NOTICE_VERSION in lib/pass/service.ts when this changes. */
export default async function Privacy({ searchParams }: Props) {
  const { card: serial, deleted } = await searchParams;
  const view = typeof serial === "string" ? await getPass(await getDb(), serial) : null;

  if (deleted) {
    return (
      <div className={`${css.ground} ${css.reading}`}><main className={css.page}>
        <h1>Your card is deleted</h1>
        <p>Your stamps and visit dates are gone. To start again, scan the cafe’s poster.</p>
      </main></div>
    );
  }

  return (
    <div className={`${css.ground} ${css.reading}`}><main className={css.page}>
      <h1>What we keep</h1>
      <p>
        A random card number, the date and place of each stamp, and which staff member gave it. We also note when you got
        the card and which version of this page you agreed to.
      </p>
      <h2>What we don’t ask for</h2>
      <p>Your name, phone number, email or location.</p>
      <h2>Who uses it</h2>
      <p>Only the cafe whose card it is, to count your stamps. The cafe runs this card system itself. Nobody sells the data.</p>
      <h2>On this phone</h2>
      <p>One cookie remembers your card, so scanning the poster again opens it.</p>
      <h2>Saving it to WhatsApp</h2>
      <p>The button opens WhatsApp with your card’s link ready to send. You choose who gets it. We don’t see your number or your chats.</p>
      <h2>Who can see your card</h2>
      <p>Anyone who has its link. They can see your stamps and visit dates, use the card and delete it, so send the link only to yourself.</p>
      <h2>Deleting it</h2>
      {view ? (
        <>
          <p>We keep your {view.card.cafe} card until you delete it here.</p>
          <details>
            <summary className={css.quiet}>Delete my card</summary>
            <form action={`/api/card/${view.serial}/delete`} method="post" style={{ marginTop: "var(--space-3)" }}>
              <p style={{ marginBottom: "var(--space-3)" }}>
                You’ll lose {view.visits.length === 1 ? "1 stamp" : `${view.visits.length} stamps`}. This can’t be undone.
              </p>
              <button className={css.outline}>Delete for good</button>
            </form>
          </details>
          <p>
            <Link href={`/p/${view.serial}`}>Back to my card</Link>
          </p>
        </>
      ) : (
        <p>We keep your card until you delete it. Open your card and follow the link at the bottom.</p>
      )}
    </main></div>
  );
}
