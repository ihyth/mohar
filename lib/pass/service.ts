import { randomBytes } from "node:crypto";
import { and, asc, desc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { business, card, consentLog, outlet, pass, visit } from "../db/schema";
import type { StampCount } from "@/components/KolamCard";

/** Change this whenever the wording on the guest page or /privacy changes. */
export const NOTICE_VERSION = "2026-12-20.2";

export type CardInfo = {
  id: string;
  slug: string;
  title: string;
  cafe: string;
  place: string;
  reward: string;
  colour: string;
  count: StampCount;
};

export type PassView = {
  serial: string;
  card: CardInfo;
  full: boolean;
  inGoogle: boolean;
  cycles: number;
  /** Visit dates on the current card, oldest first, such as "20 Dec". */
  visits: string[];
};

const dateLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** 16 random bytes: always 22 URL-safe characters. */
const randomId = () => randomBytes(16).toString("base64url");

async function cardInfo(db: Db, where: ReturnType<typeof eq>): Promise<CardInfo | null> {
  const [row] = await db
    .select({ card, cafe: business.name })
    .from(card)
    .innerJoin(business, eq(card.businessId, business.id))
    .where(where);
  if (!row) return null;
  const [first] = await db
    .select({ name: outlet.name })
    .from(outlet)
    .where(eq(outlet.businessId, row.card.businessId))
    .orderBy(asc(outlet.name))
    .limit(1);
  return {
    id: row.card.id,
    slug: row.card.slug,
    title: row.card.title,
    cafe: row.cafe,
    place: first?.name ?? "",
    reward: row.card.rewardText,
    colour: row.card.brandColour,
    count: row.card.stampCount as StampCount, // the database allows only 6, 8 or 10
  };
}

export const getCard = (db: Db, slug: string) => cardInfo(db, eq(card.slug, slug));

export async function getPass(db: Db, serial: string): Promise<PassView | null> {
  const [row] = await db.select().from(pass).where(eq(pass.serial, serial));
  if (!row || row.state === "removed") return null;
  const info = await cardInfo(db, eq(card.id, row.cardId));
  if (!info) return null;
  // Redeeming sets stamps to 0, so the newest N stamps are the current card.
  const stamps = row.stamps
    ? await db
        .select({ at: visit.createdAt })
        .from(visit)
        .where(and(eq(visit.passId, row.id), eq(visit.kind, "stamp")))
        .orderBy(desc(visit.createdAt))
        .limit(row.stamps)
    : [];
  return {
    serial: row.serial,
    card: info,
    full: row.state === "full",
    inGoogle: row.googleObjectId !== null,
    cycles: row.cycles,
    visits: stamps.reverse().map((s) => dateLabel.format(s.at)),
  };
}

/** Returns the serial of the guest's card: the one they already have, or a new one. */
export async function claimPass(db: Db, slug: string, existing?: string): Promise<string | null> {
  if (existing && (await getPass(db, existing))?.card.slug === slug) return existing;
  const info = await getCard(db, slug);
  if (!info) return null;
  const serial = randomId();
  await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(pass)
      .values({ serial, cardId: info.id, authToken: randomId() })
      .returning({ id: pass.id });
    await tx.insert(consentLog).values({ passId: created!.id, noticeVersion: NOTICE_VERSION });
  });
  return serial;
}

/** Deletes the card with its visits, consent record and queued updates. */
export async function deletePass(db: Db, serial: string) {
  await db.delete(pass).where(eq(pass.serial, serial));
}
