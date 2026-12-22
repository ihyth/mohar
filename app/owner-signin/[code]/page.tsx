import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import button from "@/components/Button.module.css";
import guest from "@/components/guest.module.css";
import { hasCafe, owners } from "@/lib/cafe/service";
import { getDb } from "@/lib/db/client";
import { rightSignInCode } from "@/lib/local";
import { signInAs } from "./actions";

export const metadata: Metadata = { title: "Owner sign-in", robots: { index: false }, referrer: "no-referrer" };

/**
 * The way back in for an owner on this computer: `pnpm local` prints this link with a fresh code
 * each time it starts. Without the right code, the page doesn't exist.
 */
export default async function OwnerSignIn({ params }: { params: Promise<{ code: string }> }) {
  await cookies();
  const { code } = await params;
  if (!rightSignInCode(code)) notFound();
  const db = await getDb();
  if (!(await hasCafe(db))) redirect(`/setup/${code}`);
  const people = await owners(db);

  return (
    <div data-theme="owner" className={guest.ground}>
      <main className={guest.page}>
        <h1>Sign in on this browser</h1>
        <p>Pick who you are. You’ll stay signed in for 30 days.</p>
        {people.map((p) => (
          <form key={p.id} action={signInAs}>
            <input type="hidden" name="code" value={code} />
            <input type="hidden" name="id" value={p.id} />
            <button className={button.button}>{p.name}</button>
          </form>
        ))}
      </main>
    </div>
  );
}
