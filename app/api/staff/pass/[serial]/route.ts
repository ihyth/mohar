import type { NextRequest } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { noWait } from "@/lib/dev/no-wait";
import { STAFF_COOKIE } from "@/lib/http";
import type { PassView } from "@/lib/pass/service";
import { lookUp } from "@/lib/stamp/service";
import { describe, lastVisitWords } from "@/lib/stamp/words";

export type ScanReply =
  | { kind: "ok" | "full"; view: PassView; lastVisit: string }
  | { kind: "blocked"; message: string; view: PassView | null };

/** After a scan: the card's state, and whether it can be stamped. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ serial: string }> }) {
  const db = await getDb();
  const staff = await getSession(db, request.cookies.get(STAFF_COOKIE)?.value);
  if (!staff) return new Response("Sign in first", { status: 401 });
  const now = new Date();
  const found = await lookUp(db, (await params).serial, staff.businessId, now);

  let reply: ScanReply;
  if (found.kind === "ok" || found.kind === "full" || (found.kind === "cooldown" && noWait())) {
    reply = { kind: found.kind === "full" ? "full" : "ok", view: found.view, lastVisit: lastVisitWords(found.lastStampAt, now) };
  } else if (found.kind === "cooldown" && found.check.kind === "cooldown") {
    reply = { kind: "blocked", message: describe(found.check, "stamp"), view: found.view };
  } else {
    const kind = found.kind === "wrong-cafe" ? "wrong-cafe" : "not-found";
    reply = { kind: "blocked", message: describe({ kind }, "stamp"), view: null };
  }
  return Response.json(reply, { headers: { "Cache-Control": "no-store" } });
}
