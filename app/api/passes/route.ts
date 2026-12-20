import type { NextRequest } from "next/server";
import { getDb } from "@/lib/db/client";
import { cardCookie, cardCookieName, seeOther } from "@/lib/http";
import { claimPass } from "@/lib/pass/service";

/** "Get my card". A plain form post, so it works before any script loads. */
export async function POST(request: NextRequest) {
  const slug = String((await request.formData()).get("slug") ?? "");
  const existing = request.cookies.get(cardCookieName(slug))?.value;
  const serial = await claimPass(await getDb(), slug, existing);
  if (!serial) return new Response("Card not found", { status: 404 });
  return seeOther(`/p/${serial}`, cardCookie(slug, serial));
}
