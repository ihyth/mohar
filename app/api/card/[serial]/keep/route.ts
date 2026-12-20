import type { NextRequest } from "next/server";
import { getDb } from "@/lib/db/client";
import { cardCookie, fromOurPage, seeOther } from "@/lib/http";
import { getPass } from "@/lib/pass/service";

/** "Keep it on this phone", after opening a saved link. Opening the link alone never changes which card a phone has. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ serial: string }> }) {
  if (!fromOurPage(request)) return new Response("Open the card and try again", { status: 403 });
  const view = await getPass(await getDb(), (await params).serial);
  if (!view) return new Response("Card not found", { status: 404 });
  return seeOther(`/p/${view.serial}`, cardCookie(view.card.slug, view.serial));
}
