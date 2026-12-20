import { randomBytes } from "node:crypto";
import { and, eq, isNull, like } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { DEMO_SLUG } from "@/lib/db/seed";
import { card, outlet, pass, staff, visit } from "@/lib/db/schema";

const PREFIX = "demo-";
const NAMES = ["Demo Asha", "Demo Ravi", "Demo Meena"];
const DAY = 86_400_000;

/** The same numbers every time, so a screenshot today matches one tomorrow. */
function random(seed: number) {
  let s = seed;
  return () => ((s = (s * 1_664_525 + 1_013_904_223) >>> 0) / 2 ** 32);
}

// Hours of the day (Indian time) people come in: a morning rush and an evening one.
const WEIGHT = [0, 0, 0, 0, 0, 0, 1, 4, 10, 12, 8, 4, 5, 6, 3, 4, 8, 11, 9, 4, 2, 1, 0, 0];

/** Fills the test cafe with 30 days of made-up guests. Does not exist in production. */
export async function POST() {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const db = await getDb();
  const [cafe] = await db.select().from(card).where(eq(card.slug, DEMO_SLUG));
  if (!cafe) return Response.json({ ok: false, message: "There is no test cafe to fill." });
  const [place] = await db.select().from(outlet).where(eq(outlet.businessId, cafe.businessId));

  const rand = random(7);
  const pick = (weights: number[]) => {
    let r = rand() * weights.reduce((a, b) => a + b, 0);
    return weights.findIndex((w) => (r -= w) < 0);
  };

  const crew: (typeof staff.$inferSelect)[] = [];
  for (const name of NAMES) {
    const [found] = await db
      .select()
      .from(staff)
      .where(and(eq(staff.businessId, cafe.businessId), eq(staff.name, name), isNull(staff.removedAt)));
    crew.push(found ?? (await db.insert(staff).values({ businessId: cafe.businessId, name, role: "staff" }).returning())[0]!);
  }

  // Earlier demo cards go; their visits go with them.
  await db.delete(pass).where(and(eq(pass.cardId, cafe.id), like(pass.authToken, `${PREFIX}%`)));

  const now = Date.now();
  const midnight = new Date(`${new Date(now + 19_800_000).toISOString().slice(0, 10)}T00:00:00+05:30`).getTime();
  const need = cafe.stampCount;
  let stamps = 0;
  let rewards = 0;
  const guests = 42;

  for (let g = 0; g < guests; g++) {
    const startDay = Math.floor(rand() * rand() * 30); // more recent guests than old ones
    let at = midnight - startDay * DAY + (pick(WEIGHT) * 3600 + rand() * 3000) * 1000;
    const trips = rand() < 0.15 ? 0 : 1 + Math.floor(rand() * 11);
    let have = 0;
    let cycles = 0;
    const rows: { at: number; kind: "stamp" | "redeem"; who: number }[] = [];
    for (let t = 0; t < trips && at < now; t++) {
      const kind = have >= need ? "redeem" : "stamp";
      rows.push({ at, kind, who: Math.floor(rand() * crew.length) });
      if (kind === "redeem") {
        have = 0;
        cycles++;
      } else have++;
      const nextDay = 1 + Math.floor(rand() * 3);
      const dayStart = midnight + Math.floor((at - midnight) / DAY) * DAY;
      at = dayStart + nextDay * DAY + pick(WEIGHT) * 3600_000 + rand() * 3_000_000;
    }
    const [made] = await db
      .insert(pass)
      .values({
        serial: randomBytes(16).toString("base64url"),
        cardId: cafe.id,
        authToken: PREFIX + randomBytes(8).toString("hex"),
        stamps: have,
        cycles,
        createdAt: new Date(Math.min(rows[0]?.at ?? midnight - startDay * DAY, now) - 60_000),
      })
      .returning();
    if (rows.length) {
      await db.insert(visit).values(
        rows.map((r) => ({ passId: made!.id, staffId: crew[r.who]!.id, outletId: place!.id, kind: r.kind, createdAt: new Date(r.at) })),
      );
    }
    stamps += rows.filter((r) => r.kind === "stamp").length;
    rewards += rows.filter((r) => r.kind === "redeem").length;
  }
  return Response.json({ ok: true, message: `Added ${guests} demo cards with ${stamps} stamps and ${rewards} free rewards over 30 days.` });
}
