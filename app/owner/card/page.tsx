import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { CardForm } from "@/components/owner/CardForm";
import { Frame } from "@/components/owner/Frame";
import { requireOwner } from "@/lib/auth/owner";
import { getCafe } from "@/lib/cafe/service";
import { saveCard } from "../actions";

export const metadata: Metadata = { title: "Your stamp card", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function CardPage() {
  const { db, me } = await requireOwner();
  const cafe = await getCafe(db, me.businessId);
  if (!cafe) notFound();
  return (
    <Frame cafe={me.cafe} title="Your stamp card" tab="card" wide>
      <CardForm card={cafe} save={saveCard} />
    </Frame>
  );
}
