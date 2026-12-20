import { headers } from "next/headers";
import { notFound } from "next/navigation";
import css from "@/components/guest.module.css";
import { QrCode } from "@/components/QrCode";
import button from "@/components/StampButton.module.css";
import { DEMO_SLUG } from "@/lib/db/seed";
import { lanAddresses } from "@/lib/dev/lan";

export const metadata = { title: "Test poster" };

export default async function Poster({ searchParams }: { searchParams: Promise<{ message?: string; join?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { message, join } = await searchParams;
  const host = (await headers()).get("host") ?? "localhost:3000";
  const port = host.split(":")[1] ?? "80";
  const url = `http://${lanAddresses()[0] ?? "localhost"}:${port}/c/${DEMO_SLUG}`;

  return (
    <main className={css.page}>
      <h1>Scan to get your card</h1>
      <div className={css.counterfoil}>
        <QrCode value={url} label={`QR code for ${url}`} />
        <p>{url}</p>
      </div>
      <p className={css.small}>Your phone must be on the same Wi-Fi as this Mac.</p>

      <h2>Play the staff member</h2>
      <p>These act on the newest card. Keep it open on your phone and watch.</p>
      {message && <p role="status"><strong>{message}</strong></p>}
      <form action="/api/dev/stamp" method="post" className={css.page} style={{ padding: 0, margin: 0 }}>
        <input type="hidden" name="from" value="poster" />
        <input type="hidden" name="skip-cooldown" value="1" />
        <button className={button.button} name="action" value="stamp">Add stamp</button>
        <button className={css.outline} name="action" value="redeem">Redeem reward</button>
      </form>

      <h2>Try the staff scanner</h2>
      <p>Open a join link on this Mac, then hold the card on your phone up to the Mac’s camera.</p>
      {join?.startsWith("/join/") ? (
        <p><a href={join}>Open the join link</a></p>
      ) : (
        <form action="/api/dev/staff" method="post">
          <input type="hidden" name="from" value="poster" />
          <button className={css.outline} name="action" value="link">Make a join link</button>
        </form>
      )}
    </main>
  );
}
