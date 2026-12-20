import { eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { card, pass, visit, walletUpdate } from "../db/schema";
import { getPass, type PassView } from "../pass/service";
import { addStamp, checkScan, redeem, type ScanResult } from "./rules";

export type StaffContext = { staffId: string; businessId: string; outletId: string };

export type StampResult =
  | { kind: "done"; stamps: number; count: number; full: boolean }
  | { kind: "not-found" }
  | { kind: "not-full"; stamps: number; count: number }
  | Exclude<ScanResult, { kind: "ok" }>;

type Options = { now?: Date; /** Development only. */ skipCooldown?: boolean };

/** The only place that writes stamps. */
export function recordVisit(
  db: Db,
  action: "stamp" | "redeem",
  serial: string,
  staff: StaffContext,
  { now = new Date(), skipCooldown = false }: Options = {},
): Promise<StampResult> {
  return db.transaction(async (tx) => {
    // Lock the pass, so a second tap waits here and then sees the new stamp time.
    const [row] = await tx
      .select({ pass, card })
      .from(pass)
      .innerJoin(card, eq(pass.cardId, card.id))
      .where(eq(pass.serial, serial))
      .for("update", { of: pass });
    if (!row) return { kind: "not-found" };

    const before = { ...row.pass, businessId: row.card.businessId };
    const count = row.card.stampCount;
    const check = checkScan(before, row.card, staff.businessId, now);

    if (check.kind === "wrong-cafe" || check.kind === "removed") return check;
    if (action === "redeem" && check.kind !== "full") return { kind: "not-full", stamps: before.stamps, count };
    if (action === "stamp" && check.kind === "full") return check;
    if (action === "stamp" && check.kind === "cooldown" && !skipCooldown) return check;

    const after = action === "redeem" ? redeem(before) : addStamp(before, row.card, now);
    await tx
      .update(pass)
      .set({
        state: after.state,
        stamps: after.stamps,
        cycles: after.cycles,
        lastStampAt: after.lastStampAt,
        updatedAt: now,
      })
      .where(eq(pass.id, row.pass.id));
    await tx
      .insert(visit)
      .values({ passId: row.pass.id, staffId: staff.staffId, outletId: staff.outletId, kind: action, createdAt: now });
    if (row.pass.googleObjectId) {
      await tx.insert(walletUpdate).values({ passId: row.pass.id, provider: "google", nextAttemptAt: now });
    }
    return { kind: "done", stamps: after.stamps, count, full: after.state === "full" };
  });
}

export type LookUp =
  | { kind: "not-found" | "wrong-cafe" | "removed" }
  | { kind: "ok" | "full" | "cooldown"; check: ScanResult; view: PassView; lastStampAt: Date | null };

/** What staff see after a scan. Another cafe's card gives away nothing but that. */
export async function lookUp(db: Db, serial: string, businessId: string, now = new Date()): Promise<LookUp> {
  const [row] = await db.select({ pass, card }).from(pass).innerJoin(card, eq(pass.cardId, card.id)).where(eq(pass.serial, serial));
  if (!row) return { kind: "not-found" };
  const check = checkScan({ ...row.pass, businessId: row.card.businessId }, row.card, businessId, now);
  if (check.kind === "wrong-cafe" || check.kind === "removed") return { kind: check.kind };
  const view = await getPass(db, serial);
  return view ? { kind: check.kind, check, view, lastStampAt: row.pass.lastStampAt } : { kind: "not-found" };
}
