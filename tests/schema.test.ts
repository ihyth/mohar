import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as s from "../lib/db/schema";

const client = new PGlite();
const db = drizzle(client, { schema: s });
let businessId: string;

const cardValues = (over: Partial<typeof s.card.$inferInsert> = {}) => ({
  businessId,
  slug: crypto.randomUUID(),
  title: "Coffee card",
  brandColour: "#6B3F26",
  textColour: "#F6F0E4",
  rewardText: "Free filter coffee",
  ...over,
});

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "drizzle" });
  const [b] = await db.insert(s.business).values({ name: "Test Cafe" }).returning();
  businessId = b!.id;
});
afterAll(() => client.close());

describe("schema on a real Postgres engine", () => {
  it("rejects stamp counts and cooldowns the spec does not allow", async () => {
    await expect(db.insert(s.card).values(cardValues({ stampCount: 7 }))).rejects.toThrow();
    await expect(db.insert(s.card).values(cardValues({ cooldownHours: 25 }))).rejects.toThrow();
  });

  it("rejects a serial that is not 22 characters", async () => {
    const [c] = await db.insert(s.card).values(cardValues()).returning();
    await expect(db.insert(s.pass).values({ serial: "short", cardId: c!.id, authToken: "t" })).rejects.toThrow();
  });

  it("deleting a pass deletes its visits, consent and queued updates", async () => {
    const [c] = await db.insert(s.card).values(cardValues()).returning();
    const [o] = await db.insert(s.outlet).values({ businessId, name: "Adyar", lat: 13, lng: 80.25, address: "x" }).returning();
    const [st] = await db.insert(s.staff).values({ businessId, name: "Asha", role: "staff" }).returning();
    const [p] = await db.insert(s.pass).values({ serial: "a".repeat(22), cardId: c!.id, authToken: "t" }).returning();
    const passId = p!.id;
    await db.insert(s.visit).values({ passId, staffId: st!.id, outletId: o!.id, kind: "stamp" });
    await db.insert(s.consentLog).values({ passId, noticeVersion: "1" });
    await db.insert(s.walletUpdate).values({ passId, provider: "apple" });

    await db.delete(s.pass);

    expect(await db.$count(s.visit)).toBe(0);
    expect(await db.$count(s.consentLog)).toBe(0);
    expect(await db.$count(s.walletUpdate)).toBe(0);
  });
});
