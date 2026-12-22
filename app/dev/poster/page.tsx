import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { QrCode } from "@/components/QrCode";
import { getDb } from "@/lib/db/client";
import { DEMO_SLUG, ensureTestCafe } from "@/lib/db/seed";
import { lanAddresses } from "@/lib/dev/lan";
import { Play } from "./Play";

export const metadata = { title: "Try Mohar" };

export default async function Poster() {
  if (process.env.NODE_ENV === "production") notFound();
  const host = (await headers()).get("host") ?? "localhost:3000";
  const port = host.split(":")[1] ?? "80";
  const url = `http://${lanAddresses()[0] ?? "localhost"}:${port}/c/${DEMO_SLUG}`;
  await ensureTestCafe(await getDb());

  return (
    <Play code={<QrCode value={url} label={`QR code for ${url}`} />} />
  );
}
