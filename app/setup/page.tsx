import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import guest from "@/components/guest.module.css";
import { hasCafe } from "@/lib/cafe/service";
import { getDb } from "@/lib/db/client";

export const metadata: Metadata = { title: "Set up your stamp card", robots: { index: false } };

/** A new install without its setup link. Only the person at the computer has that link. */
export default async function SetupLink() {
  // Read the cookies first: it tells Next.js to build this page per request.
  await cookies();
  if (await hasCafe(await getDb())) redirect("/");
  return (
    <div data-theme="owner" className={guest.ground}>
      <main className={guest.page}>
        <h1>Mohar isn’t set up yet</h1>
        <p>
          On the computer running Mohar, open the setup link from the window where you started it. It begins with
          http://localhost.
        </p>
        <p>The link has a secret in it, so nobody else on your Wi-Fi can set up your cafe.</p>
      </main>
    </div>
  );
}
