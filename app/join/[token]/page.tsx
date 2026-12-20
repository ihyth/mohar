import type { Metadata } from "next";
import css from "@/components/guest.module.css";
import button from "@/components/Button.module.css";
import { readInvite } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";

export const metadata: Metadata = {
  title: "Start stamping",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Join({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await readInvite(await getDb(), token);

  if (!invite) {
    return (
      <main className={css.page}>
        <h1>This link doesn’t work any more</h1>
        <p>Each link works once, for 7 days. Ask for a new one.</p>
      </main>
    );
  }
  return (
    <main className={css.page}>
      <h1>
        {invite.role === "owner"
          ? `${invite.name}, see how ${invite.cafe} is doing`
          : `${invite.name}, you’re stamping cards at ${invite.cafe}`}
      </h1>
      <p>
        {invite.role === "owner"
          ? "You’ll stay signed in on this phone for 30 days. You’ll see numbers only, never guest names."
          : "You’ll stay signed in on this phone for 30 days. Every stamp is saved with your name."}
      </p>
      <form action="/api/staff/join" method="post">
        <input type="hidden" name="token" value={token} />
        <button className={button.button}>{invite.role === "owner" ? "Open my dashboard" : "Start stamping"}</button>
      </form>
    </main>
  );
}
