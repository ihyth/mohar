import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import guest from "@/components/guest.module.css";
import button from "@/components/StampButton.module.css";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { STAFF_COOKIE } from "@/lib/http";
import css from "./scan.module.css";
import { Scanner } from "./Scanner";

// The manifest is linked only here. On guest pages it would make
// "add to home screen" save the scanner instead of the guest's card.
export const metadata: Metadata = {
  title: "Scan cards",
  manifest: "/scan.webmanifest",
  icons: { apple: "/scan-180.png" },
  appleWebApp: { capable: true, title: "Mohar scan", statusBarStyle: "black-translucent" },
  robots: { index: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function Scan() {
  // Read the cookie first: it tells Next.js to build this page per request.
  const token = (await cookies()).get(STAFF_COOKIE)?.value;
  const staff = await getSession(await getDb(), token);
  const outlet = staff?.outlets.find((o) => o.id === staff.outletId);

  if (staff && outlet) return <Scanner staffName={staff.name} place={outlet.name} />;

  return (
    <div data-theme="dark" className={css.plain}>
      <main className={guest.page}>
        {staff ? (
          <>
            <h1>Where are you today?</h1>
            {staff.outlets.map((o) => (
              <form key={o.id} action="/api/staff/outlet" method="post">
                <button className={button.button} name="outlet" value={o.id}>
                  {o.name}
                </button>
              </form>
            ))}
          </>
        ) : (
          <>
            <h1>You’re not signed in on this phone</h1>
            <p>Ask the person who runs your stamp cards for a new join link, then open it here.</p>
          </>
        )}
      </main>
    </div>
  );
}
