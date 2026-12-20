import type { NextRequest } from "next/server";
import { getDb } from "@/lib/db/client";
import { googleApi, googleConfig, objectId } from "@/lib/google/wallet";
import { cardCookie, cardCookieName, seeOther } from "@/lib/http";
import { deletePass, getPass } from "@/lib/pass/service";

export async function POST(request: NextRequest, { params }: { params: Promise<{ serial: string }> }) {
  const { serial } = await params;
  const db = await getDb();
  const view = await getPass(db, serial);
  if (!view) return seeOther("/privacy?deleted=1");

  const config = googleConfig();
  if (config && view.inGoogle) {
    // Our copy goes even if Google can't be reached.
    await googleApi(config)("PATCH", `loyaltyObject/${objectId(config, serial)}`, { state: "EXPIRED" }).catch((e) =>
      console.error("Could not expire the Google Wallet card", e),
    );
  }
  await deletePass(db, serial);
  // Opened from a shared link, this phone may hold a different card. Leave that one alone.
  const mine = request.cookies.get(cardCookieName(view.card.slug))?.value === serial;
  return seeOther("/privacy?deleted=1", mine ? cardCookie(view.card.slug, "") : undefined);
}
