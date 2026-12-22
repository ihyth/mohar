import { createHash, randomBytes } from "node:crypto";
import { and, asc, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "../db/client";
import { business, outlet, session, staff, staffInvite } from "../db/schema";

const DAY = 86_400_000;
export const INVITE_DAYS = 7;
export const SESSION_DAYS = 30;

const newToken = () => randomBytes(32).toString("base64url");
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export type StaffSession = {
  sessionId: string;
  staffId: string;
  businessId: string;
  name: string;
  role: "owner" | "staff";
  cafe: string;
  /** Null until they pick one, when the cafe has several. */
  outletId: string | null;
  outlets: { id: string; name: string }[];
};

/** Returns the token for a one-time join link. Only its hash is stored. */
export async function createInvite(db: Db, staffId: string, now = new Date()) {
  const token = newToken();
  await db
    .insert(staffInvite)
    .values({ staffId, tokenHash: hash(token), expiresAt: new Date(now.getTime() + INVITE_DAYS * DAY) });
  return token;
}

const usable = (token: string, now: Date) =>
  and(eq(staffInvite.tokenHash, hash(token)), isNull(staffInvite.usedAt), gt(staffInvite.expiresAt, now));

/** Reads a join link without using it up. */
export async function readInvite(db: Db, token: string, now = new Date()) {
  const [row] = await db
    .select({ name: staff.name, role: staff.role, cafe: business.name })
    .from(staffInvite)
    .innerJoin(staff, eq(staffInvite.staffId, staff.id))
    .innerJoin(business, eq(staff.businessId, business.id))
    .where(and(usable(token, now), isNull(staff.removedAt)));
  return row ?? null;
}

export type SignedIn = { token: string; expiresAt: Date; role: "owner" | "staff" };

/** Uses up a join link and signs the person in on this phone. */
export function join(db: Db, token: string, now = new Date()): Promise<SignedIn | null> {
  return db.transaction(async (tx) => {
    // One statement, so two taps can't both use the link.
    const [invite] = await tx
      .update(staffInvite)
      .set({ usedAt: now })
      .where(usable(token, now))
      .returning({ staffId: staffInvite.staffId });
    if (!invite) return null;
    return openSession(tx, invite.staffId, now);
  });
}

/** Signs someone in on this browser without a link: the owner who just set up the cafe. */
export function signIn(db: Db, staffId: string, now = new Date()): Promise<SignedIn | null> {
  return openSession(db, staffId, now);
}

async function openSession(db: Db, staffId: string, now: Date): Promise<SignedIn | null> {
  const [person] = await db
    .select()
    .from(staff)
    .where(and(eq(staff.id, staffId), isNull(staff.removedAt)));
  if (!person) return null;
  const outlets = await db.select({ id: outlet.id }).from(outlet).where(eq(outlet.businessId, person.businessId)).limit(2);
  const sessionToken = newToken();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * DAY);
  await db.insert(session).values({
    tokenHash: hash(sessionToken),
    staffId: person.id,
    outletId: outlets.length === 1 ? outlets[0]!.id : null,
    expiresAt,
  });
  return { token: sessionToken, expiresAt, role: person.role };
}

export async function getSession(db: Db, token: string | undefined, now = new Date()): Promise<StaffSession | null> {
  if (!token) return null;
  const [row] = await db
    .select({
      sessionId: session.id,
      staffId: staff.id,
      businessId: staff.businessId,
      name: staff.name,
      role: staff.role,
      cafe: business.name,
      outletId: session.outletId,
    })
    .from(session)
    .innerJoin(staff, eq(session.staffId, staff.id))
    .innerJoin(business, eq(staff.businessId, business.id))
    .where(and(eq(session.tokenHash, hash(token)), gt(session.expiresAt, now), isNull(staff.removedAt)));
  if (!row) return null;
  const outlets = await db
    .select({ id: outlet.id, name: outlet.name })
    .from(outlet)
    .where(eq(outlet.businessId, row.businessId))
    .orderBy(asc(outlet.name));
  return { ...row, outlets };
}

/** False if the outlet isn't one of this cafe's. */
export async function chooseOutlet(db: Db, current: StaffSession, outletId: string) {
  if (!current.outlets.some((o) => o.id === outletId)) return false;
  await db.update(session).set({ outletId }).where(eq(session.id, current.sessionId));
  return true;
}

/** Signs the person out everywhere and cancels their links. Their past stamps stay in the log. */
export async function removeStaff(db: Db, staffId: string, now = new Date()) {
  await db.transaction(async (tx) => {
    await tx.update(staff).set({ removedAt: now }).where(eq(staff.id, staffId));
    await tx.delete(session).where(eq(session.staffId, staffId));
    await tx.delete(staffInvite).where(eq(staffInvite.staffId, staffId));
  });
}
