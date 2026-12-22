import type { Metadata, Viewport } from "next";
import { Frame } from "@/components/owner/Frame";
import { StaffBoard } from "@/components/owner/StaffBoard";
import { publicBase } from "@/lib/address";
import { requireOwner } from "@/lib/auth/owner";
import { listPeople } from "@/lib/cafe/service";
import { makeLink, removeSomeone } from "../actions";

export const metadata: Metadata = { title: "Who can stamp", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function StaffPage() {
  const { db, me } = await requireOwner();
  const people = await listPeople(db, me.businessId);
  const base = await publicBase();
  return (
    <Frame cafe={me.cafe} title="Who can stamp" tab="staff">
      <StaffBoard people={people} me={me.staffId} makeLink={makeLink} remove={removeSomeone} wifiOnly={base.wifiOnly} />
    </Frame>
  );
}
