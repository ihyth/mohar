import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Frame } from "@/components/owner/Frame";
import { Poster } from "@/components/owner/Poster";
import { publicBase } from "@/lib/address";
import { requireOwner } from "@/lib/auth/owner";
import { getCafe } from "@/lib/cafe/service";

export const metadata: Metadata = { title: "Your poster", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function PosterPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { db, me } = await requireOwner();
  const cafe = await getCafe(db, me.businessId);
  if (!cafe) notFound();
  const fresh = (await searchParams).new === "1";
  const base = await publicBase();
  return (
    <Frame cafe={me.cafe} title={fresh ? "Your card is ready" : "Your poster"} tab="poster" wide>
      <Poster cafe={cafe} url={`${base.url}/c/${cafe.slug}`} fresh={fresh} wifiOnly={base.wifiOnly} reachable={base.reachable} />
    </Frame>
  );
}
