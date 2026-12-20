import { and, desc, eq, gte, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { card, outlet, pass, staff, visit } from "../db/schema";
import { busiestHour, dayKey, dayKeys, fillHours, funnel, IST, windowStart } from "./shape";

export const RANGES = [7, 30] as const;
export type OwnerStats = Awaited<ReturnType<typeof ownerStats>>;

const dayOf = (column: Parameters<typeof sql>[0] | object) => sql<string>`to_char(${column} at time zone ${sql.raw(`'${IST}'`)}, 'YYYY-MM-DD')`;
const hourOf = (column: object) => sql<number>`extract(hour from ${column} at time zone ${sql.raw(`'${IST}'`)})::int`;
const count = sql<number>`count(*)::int`;

/**
 * Everything the owner dashboard draws. The cafe comes from the owner's sign-in and every
 * query is limited to it. Nothing here says who a guest is.
 */
export async function ownerStats(db: Db, businessId: string, days: number, now = new Date()) {
  const since = windowStart(now, days);
  const mine = and(eq(outlet.businessId, businessId), gte(visit.createdAt, since));

  const byDay = await db
    .select({ day: dayOf(visit.createdAt), kind: visit.kind, n: count })
    .from(visit)
    .innerJoin(outlet, eq(visit.outletId, outlet.id))
    .where(mine)
    .groupBy(dayOf(visit.createdAt), visit.kind);

  const byHour = await db
    .select({ hour: hourOf(visit.createdAt), n: count })
    .from(visit)
    .innerJoin(outlet, eq(visit.outletId, outlet.id))
    .where(and(mine, eq(visit.kind, "stamp")))
    .groupBy(hourOf(visit.createdAt));

  const byStaff = await db
    .select({ name: staff.name, n: count })
    .from(visit)
    .innerJoin(outlet, eq(visit.outletId, outlet.id))
    .innerJoin(staff, eq(visit.staffId, staff.id))
    .where(and(mine, eq(visit.kind, "stamp")))
    .groupBy(staff.id, staff.name)
    .orderBy(desc(count));

  const byOutlet = await db
    .select({ name: outlet.name, n: count })
    .from(visit)
    .innerJoin(outlet, eq(visit.outletId, outlet.id))
    .where(and(mine, eq(visit.kind, "stamp")))
    .groupBy(outlet.id, outlet.name)
    .orderBy(desc(count));

  const started = await db
    .select({ day: dayOf(pass.createdAt), stamps: pass.stamps, cycles: pass.cycles, count: card.stampCount })
    .from(pass)
    .innerJoin(card, eq(pass.cardId, card.id))
    .where(and(eq(card.businessId, businessId), gte(pass.createdAt, since)));

  const latest = await db
    .select({ at: visit.createdAt, kind: visit.kind, staff: staff.name, outlet: outlet.name })
    .from(visit)
    .innerJoin(outlet, eq(visit.outletId, outlet.id))
    .innerJoin(staff, eq(visit.staffId, staff.id))
    .where(eq(outlet.businessId, businessId))
    .orderBy(desc(visit.createdAt))
    .limit(10);

  const tally = (kind: "stamp" | "redeem") => new Map(byDay.filter((r) => r.kind === kind).map((r) => [r.day, r.n]));
  const stamps = tally("stamp");
  const rewards = tally("redeem");
  const keys = dayKeys(now, days);
  const today = dayKey(now);
  const perHour = fillHours(byHour);

  return {
    days,
    perDay: keys.map((day) => ({ day, stamps: stamps.get(day) ?? 0, rewards: rewards.get(day) ?? 0 })),
    perHour,
    busiest: busiestHour(perHour),
    funnel: funnel(started),
    staff: byStaff,
    outlets: byOutlet,
    latest,
    today: {
      newCards: started.filter((c) => c.day === today).length,
      stamps: stamps.get(today) ?? 0,
      rewards: rewards.get(today) ?? 0,
    },
    total: {
      stamps: [...stamps.values()].reduce((a, b) => a + b, 0),
      rewards: [...rewards.values()].reduce((a, b) => a + b, 0),
      newCards: started.length,
    },
  };
}
