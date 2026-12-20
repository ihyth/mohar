import { desc } from "drizzle-orm";
import { after } from "next/server";
import { getDb } from "@/lib/db/client";
import { outlet, pass, staff } from "@/lib/db/schema";
import { flushGoogleUpdates } from "@/lib/google/updates";
import { seeOther } from "@/lib/http";
import { recordVisit } from "@/lib/stamp/service";
import { describe } from "@/lib/stamp/words";

/** Stamps from this machine, without the scanner. Does not exist in production. */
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
