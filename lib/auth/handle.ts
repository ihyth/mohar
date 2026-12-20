import { after, type NextRequest } from "next/server";
import { getDb } from "../db/client";
import { noWait } from "../dev/no-wait";
import { STAFF_COOKIE } from "../http";
import { getPass, type PassView } from "../pass/service";
import { recordVisit, type StampResult } from "../stamp/service";
import { describe } from "../stamp/words";
import { getSession } from "./session";

export type VisitReply = { kind: StampResult["kind"]; message: string; view: PassView | null };

/** Shared by /api/stamp and /api/redeem. Cafe, person and outlet come only from the session. */
export async function handleVisit(request: NextRequest, action: "stamp" | "redeem") {
  const db = await getDb();
  const staff = await getSession(db, request.cookies.get(STAFF_COOKIE)?.value);
  if (!staff?.outletId) return new Response("Sign in first", { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  const serial = body && typeof body === "object" && "serial" in body ? body.serial : null;
  if (typeof serial !== "string") return new Response("Missing serial", { status: 400 });

  const result = await recordVisit(db, action, serial, { ...staff, outletId: staff.outletId }, { skipCooldown: noWait() });
  const mine = result.kind !== "wrong-cafe" && result.kind !== "not-found" && result.kind !== "removed";
  const reply: VisitReply = {
    kind: result.kind,
    message: describe(result, action),
    view: mine ? await getPass(db, serial) : null,
  };
  if (reply.view?.inGoogle && result.kind === "done") {
    after(async () => {
      const { flushGoogleUpdates } = await import("../google/updates");
      await flushGoogleUpdates().catch((e) => console.error("Google Wallet update failed", e));
    });
  }
  return Response.json(reply, { headers: { "Cache-Control": "no-store" } });
}
