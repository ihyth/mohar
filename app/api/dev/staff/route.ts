import { and, eq, isNull } from "drizzle-orm";
import { createInvite, removeStaff } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { DEMO_SLUG } from "@/lib/db/seed";
import { card, staff } from "@/lib/db/schema";
import { seeOther } from "@/lib/http";

/** Makes join links and removes people at the test cafe. Does not exist in production. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const form = await request.formData();
  const role = form.get("role") === "owner" ? "owner" : "staff";
  const name = String(form.get("name") ?? "").trim() || (role === "owner" ? "Test owner" : "Test scanner");
  const db = await getDb();
  const [cafe] = await db.select({ id: card.businessId }).from(card).where(eq(card.slug, DEMO_SLUG));
  const businessId = cafe!.id;
  let [person] = await db
    .select()
    .from(staff)
    .where(and(eq(staff.businessId, businessId), eq(staff.name, name), eq(staff.role, role), isNull(staff.removedAt)));

  if (form.get("action") === "remove") {
    if (!person) return Response.json({ ok: false, message: `Nobody called ${name} at the test cafe.` });
    await removeStaff(db, person.id);
    return Response.json({ ok: true, message: `${name} is removed and signed out everywhere.` });
  }

  person ??= (await db.insert(staff).values({ businessId, name, role }).returning())[0];
  const path = `/join/${await createInvite(db, person!.id)}`;
  if (form.get("from") === "poster") return seeOther(path);
  return Response.json({ ok: true, message: `${role === "owner" ? "Dashboard link" : "Join link"} for ${name}. Works once, for 7 days:`, path });
}
