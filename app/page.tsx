import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Doorstep } from "@/components/Doorstep";
import guest from "@/components/guest.module.css";
import { getSession } from "@/lib/auth/session";
import { firstCafe } from "@/lib/cafe/service";
import { cafeStyle } from "@/lib/colour";
import { getDb } from "@/lib/db/client";
import { STAFF_COOKIE } from "@/lib/http";

export const metadata: Metadata = { robots: { index: false } };

/** The front door of this install: setup the first time, then the right page for whoever comes. */
export default async function FrontDoor() {
  // Read the cookie first: it tells Next.js to build this page per request.
  const token = (await cookies()).get(STAFF_COOKIE)?.value;
  const db = await getDb();
  const cafe = await firstCafe(db);
  if (!cafe) redirect("/setup");
  const me = await getSession(db, token);
  if (me) redirect(me.role === "owner" ? "/dashboard" : "/scan");

  return (
    <div className={guest.ground} style={cafeStyle(cafe.colour)}>
      <header className={guest.welcome}>
        <div className={guest.sign}>
          <strong>{cafe.name}</strong>
          <span>Stamp cards</span>
        </div>
        <Doorstep shape="small" />
      </header>
      <main className={guest.page}>
        <h1>Here for a stamp card?</h1>
        <p>Scan the poster at the counter with your phone camera. Your card opens straight away.</p>
        <h2>Work here?</h2>
        <p>Open the link you were sent, on this phone. The owner can make you a new one.</p>
      </main>
    </div>
  );
}
