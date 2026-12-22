import { and, desc, eq, gte, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { card, outlet, pass, staff, visit } from "../db/schema";
import { assemble, IST, windowStart, type OwnerStats } from "./shape";

const dayOf = (column: object) => sql<string>`to_char(${column} at time zone ${sql.raw(`'${IST}'`)}, 'YYYY-MM-DD')`;
const hourOf = (column: object) => sql<number>`extract(hour from ${column} at time zone ${sql.raw(`'${IST}'`)})::int`;
const count = sql<number>`count(*)::int`;

/**
 * Everything the owner dashboard draws. The cafe comes from the owner's sign-in and every
 * query is limited to it. Nothing here says who a guest is.
 */
export async function ownerStats(db: Db, businessId: string, days: number, now = new Date()): Promise<OwnerStats> {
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
    .groupBy(staff.id, staff.name);

  const byOutlet = await db
    .select({ name: outlet.name, n: count })
    .from(visit)
    .innerJoin(outlet, eq(visit.outletId, outlet.id))
    .where(and(mine, eq(visit.kind, "stamp")))
    .groupBy(outlet.id, outlet.name);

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

  return assemble({ now, days, byDay, byHour, byStaff, byOutlet, started, latest });
}
