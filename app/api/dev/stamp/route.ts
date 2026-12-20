import { desc } from "drizzle-orm";
import { after } from "next/server";
import { getDb } from "@/lib/db/client";
import { outlet, pass, staff } from "@/lib/db/schema";
import { flushGoogleUpdates } from "@/lib/google/updates";
import { seeOther } from "@/lib/http";
import { recordVisit, type StampResult } from "@/lib/stamp/service";

/** Stands in for the staff scanner until Milestone 3. Does not exist in production. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const form = await request.formData();
  const db = await getDb();
  const [newest] = await db.select({ serial: pass.serial }).from(pass).orderBy(desc(pass.createdAt)).limit(1);
  const [person] = await db.select().from(staff).limit(1);
  const [place] = await db.select().from(outlet).limit(1);
  const serial = String(form.get("serial") || newest?.serial || "");
  const action = form.get("action") === "redeem" ? "redeem" : "stamp";

  const result = await recordVisit(
    db,
    action,
    serial,
    { staffId: person!.id, businessId: person!.businessId, outletId: place!.id },
    { skipCooldown: form.get("skip-cooldown") === "1" },
  );
  after(() => flushGoogleUpdates().catch((e) => console.error("Google Wallet update failed", e)));

  const message = describe(result, action);
  if (form.get("from") === "poster") return seeOther(`/dev/poster?message=${encodeURIComponent(message)}`);
  return Response.json({ ok: result.kind === "done", message });
}

function describe(result: StampResult, action: "stamp" | "redeem"): string {
  switch (result.kind) {
    case "done":
      if (action === "redeem") return "Reward redeemed. The card starts again at 0.";
      return `Stamped. ${result.stamps} of ${result.count}${result.full ? ". Card full, ready to redeem." : "."}`;
    case "cooldown":
      return result.minutesSince < 1 ? "Already stamped just now." : `Already stamped ${result.minutesSince} min ago.`;
    case "full":
      return "This card is full. Redeem the reward first.";
    case "not-full":
      return `Only ${result.stamps} of ${result.count} stamps so far.`;
    case "wrong-cafe":
      return "Card from another cafe.";
    case "removed":
      return "Card removed.";
    case "not-found":
      return "No card found. Scan the poster and get a card first.";
  }
}
