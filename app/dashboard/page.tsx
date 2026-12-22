import type { Metadata, Viewport } from "next";
import { Dashboard } from "@/components/owner/Dashboard";
import { Frame } from "@/components/owner/Frame";
import { requireOwner } from "@/lib/auth/owner";
import { ownerStats } from "@/lib/stats/service";
import { RANGES } from "@/lib/stats/shape";

export const metadata: Metadata = { title: "How the cafe is doing", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function Numbers({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { db, me } = await requireOwner();
  const { days: asked } = await searchParams;
  const days = RANGES.find((d) => String(d) === asked) ?? RANGES[0];
  const stats = await ownerStats(db, me.businessId, days);

  return (
    <Frame cafe={me.cafe} title="How the cafe is doing" tab="numbers">
      <Dashboard stats={stats} rangeHref={(d) => `/dashboard?days=${d}`} />
    </Frame>
  );
}
