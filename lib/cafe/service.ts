import { and, asc, eq, isNull, like, sql } from "drizzle-orm";
import { createInvite, removeStaff } from "../auth/session";
import { cafeTheme } from "../colour";
import type { Db } from "../db/client";
import { business, card, outlet, pass, staff } from "../db/schema";
import type { StampCount } from "@/components/KolamCard";
import { slugFor, type CafeInput, type Problem } from "./form";

export const hasCafe = async (db: Db) => (await db.$count(business)) > 0;

/** The cafe on this install, for the front door. One install runs one cafe. */
export async function firstCafe(db: Db) {
  const [row] = await db
    .select({ name: business.name, slug: card.slug, colour: card.brandColour })
    .from(business)
    .innerJoin(card, eq(card.businessId, business.id))
    .orderBy(asc(business.createdAt))
    .limit(1);
  return row ?? null;
}

/**
 * First run: makes the cafe, its one place, its card and its owner, all or nothing.
 * Returns null if a cafe already exists, so nobody else can set up over it later.
 */
export function setupCafe(db: Db, input: CafeInput & { owner: string }) {
  return db.transaction(async (tx) => {
    // Two people pressing "Make my card" at once must not make two cafes.
    await tx.execute(sql`lock table ${business} in share row exclusive mode`);
    if ((await tx.$count(business)) > 0) return null;
    const [made] = await tx.insert(business).values({ name: input.cafe }).returning({ id: business.id });
    const businessId = made!.id;
    await tx.insert(outlet).values({ businessId, name: input.place, lat: 0, lng: 0, address: input.place });
    const base = slugFor(input.cafe);
    const taken = new Set(
      (await tx.select({ slug: card.slug }).from(card).where(like(card.slug, `${base}%`))).map((r) => r.slug),
    );
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    await tx.insert(card).values({ businessId, slug, ...cardColumns(input), stampCount: input.count });
    const [owner] = await tx
      .insert(staff)
      .values({ businessId, name: input.owner, role: "owner" })
      .returning({ id: staff.id });
    return { businessId, ownerId: owner!.id, slug };
  });
}

const cardColumns = (input: CafeInput) => ({
  title: `${input.cafe} stamp card`,
  brandColour: input.colour,
  textColour: cafeTheme(input.colour).ink,
  rewardText: input.reward,
});

/** What the owner screens show about their own cafe. */
export async function getCafe(db: Db, businessId: string) {
  const [row] = await db
    .select({ cafe: business.name, card })
    .from(business)
    .innerJoin(card, eq(card.businessId, business.id))
    .where(eq(business.id, businessId))
    .orderBy(asc(card.slug))
    .limit(1);
  if (!row) return null;
  const places = await db
    .select({ name: outlet.name })
    .from(outlet)
    .where(eq(outlet.businessId, businessId))
    .orderBy(asc(outlet.name));
  const guests = await db.$count(pass, eq(pass.cardId, row.card.id));
  return {
    cafe: row.cafe,
    place: places[0]?.name ?? "",
    places: places.length,
    slug: row.card.slug,
    colour: row.card.brandColour,
    reward: row.card.rewardText,
    count: row.card.stampCount as StampCount,
    guests,
  };
}

export type Cafe = NonNullable<Awaited<ReturnType<typeof getCafe>>>;

/** Saves the card form. The stamp count is fixed once a guest has a card, or their stamps would stop adding up. */
export async function updateCafe(db: Db, businessId: string, input: CafeInput): Promise<Problem | null> {
  return db.transaction(async (tx) => {
    const now = await getCafe(tx, businessId);
    if (!now) return { field: "cafe", message: "This cafe isn’t set up." };
    if (input.count !== now.count && now.guests > 0) {
      return {
        field: "count",
        message: `Guests already have cards with ${now.count} stamps, so the number of stamps can’t change.`,
      };
    }
    await tx.update(business).set({ name: input.cafe }).where(eq(business.id, businessId));
    if (now.places === 1) {
      await tx.update(outlet).set({ name: input.place, address: input.place }).where(eq(outlet.businessId, businessId));
    }
    await tx
      .update(card)
      .set({ ...cardColumns(input), stampCount: input.count })
      .where(and(eq(card.businessId, businessId), eq(card.slug, now.slug)));
    return null;
  });
}

export type Person = { id: string; name: string; role: "owner" | "staff" };

/** Everyone who can still sign in, owners first. */
export function listPeople(db: Db, businessId: string): Promise<Person[]> {
  return db
    .select({ id: staff.id, name: staff.name, role: staff.role })
    .from(staff)
    .where(and(eq(staff.businessId, businessId), isNull(staff.removedAt)))
    .orderBy(asc(staff.role), asc(staff.name));
}

/** Adds someone and returns the token for their one-time join link. */
export async function addPerson(db: Db, businessId: string, name: string, role: "owner" | "staff") {
  const [person] = await db.insert(staff).values({ businessId, name, role }).returning({ id: staff.id });
  return { id: person!.id, token: await createInvite(db, person!.id) };
}

async function ofThisCafe(db: Db, businessId: string, staffId: string) {
  const [person] = await db
    .select({ id: staff.id, name: staff.name, role: staff.role })
    .from(staff)
    .where(and(eq(staff.id, staffId), eq(staff.businessId, businessId), isNull(staff.removedAt)));
  return person ?? null;
}

/** A fresh join link, for someone with a new phone. Null if they aren't at this cafe. */
export async function newLink(db: Db, businessId: string, staffId: string) {
  const person = await ofThisCafe(db, businessId, staffId);
  return person ? { ...person, token: await createInvite(db, person.id) } : null;
}

/** Signs someone out everywhere. You can't remove yourself, so a cafe always keeps an owner. */
export async function removePerson(db: Db, businessId: string, staffId: string, me: string) {
  if (staffId === me) return false;
  const person = await ofThisCafe(db, businessId, staffId);
  if (!person) return false;
  await removeStaff(db, person.id);
  return true;
}

/** Every owner on this install, for the sign-in page that `pnpm local` prints. */
export function owners(db: Db) {
  return db
    .select({ id: staff.id, name: staff.name })
    .from(staff)
    .where(and(eq(staff.role, "owner"), isNull(staff.removedAt)))
    .orderBy(asc(staff.name));
}

export async function isOwner(db: Db, staffId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(staffId)) return false;
  const [row] = await db
    .select({ id: staff.id })
    .from(staff)
    .where(and(eq(staff.id, staffId), eq(staff.role, "owner"), isNull(staff.removedAt)));
  return Boolean(row);
}
