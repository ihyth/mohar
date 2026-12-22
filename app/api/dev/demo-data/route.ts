import { randomBytes } from "node:crypto";
import { and, eq, isNull, like } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { DEMO_SLUG, ensureTestCafe } from "@/lib/db/seed";
import { card, outlet, pass, staff, visit } from "@/lib/db/schema";
import { SAMPLE_STAFF, sampleCafe } from "@/lib/stats/sample";

const PREFIX = "demo-";

/** Fills the test cafe with 30 days of made-up guests. Does not exist in production. */
export async function POST() {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const db = await getDb();
  const businessId = await ensureTestCafe(db);
  const [cafe] = await db.select().from(card).where(eq(card.slug, DEMO_SLUG));
  const [place] = await db.select().from(outlet).where(eq(outlet.businessId, businessId));

  const crew: (typeof staff.$inferSelect)[] = [];
  for (const first of SAMPLE_STAFF) {
    const name = `Demo ${first}`;
    const [found] = await db
      .select()
      .from(staff)
      .where(and(eq(staff.businessId, businessId), eq(staff.name, name), isNull(staff.removedAt)));
    crew.push(found ?? (await db.insert(staff).values({ businessId, name, role: "staff" }).returning())[0]!);
  }

  // Earlier demo cards go; their visits go with them. Cards made by hand stay.
  await db.delete(pass).where(and(eq(pass.cardId, cafe!.id), like(pass.authToken, `${PREFIX}%`)));

  const { cards } = sampleCafe({ count: cafe!.stampCount, outlet: place!.name });
  for (const c of cards) {
    const lastStamp = c.visits.filter((v) => v.kind === "stamp").at(-1)?.at ?? null;
    const [made] = await db
      .insert(pass)
      .values({
        serial: randomBytes(16).toString("base64url"),
        cardId: cafe!.id,
        authToken: PREFIX + randomBytes(8).toString("hex"),
        state: c.stamps >= c.count ? "full" : "active",
        stamps: c.stamps,
        cycles: c.cycles,
        lastStampAt: lastStamp,
        createdAt: c.createdAt,
      })
      .returning({ id: pass.id });
    if (c.visits.length) {
      await db.insert(visit).values(
        c.visits.map((v) => ({ passId: made!.id, staffId: crew[v.who]!.id, outletId: place!.id, kind: v.kind, createdAt: v.at })),
      );
    }
  }
  const all = cards.flatMap((c) => c.visits);
  const stamps = all.filter((v) => v.kind === "stamp").length;
  return Response.json({
    ok: true,
    message: `Added ${cards.length} demo cards with ${stamps} stamps and ${all.length - stamps} free rewards over 30 days.`,
  });
}
