import { randomBytes } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { POST as joinRoute } from "@/app/api/staff/join/route";
import { createInvite, getSession, join, removeStaff } from "@/lib/auth/session";
import { setDb, type Db } from "@/lib/db/client";
import { openLocal } from "@/lib/db/local";
import * as s from "@/lib/db/schema";
import { addDays, busiestHour, dayKey, dayKeys, funnel, hourLabel, windowStart } from "@/lib/stats/shape";
import { ownerStats } from "@/lib/stats/service";

const now = new Date("2026-12-21T10:00:00Z"); // 3:30 pm in India, Monday 21 Dec

describe("F14 dashboard helpers", () => {
  it("counts the day in India, so a visit just after midnight there belongs to the new day", () => {
    expect(dayKey(new Date("2026-12-20T19:00:00Z"))).toBe("2026-12-21");
    expect(dayKey(new Date("2026-12-20T18:29:00Z"))).toBe("2026-12-20");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("lists every day in the window, oldest first", () => {
    expect(dayKeys(now, 7)).toEqual(["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"]);
    expect(windowStart(now, 7).toISOString()).toBe("2026-12-14T18:30:00.000Z");
    expect(dayKeys(now, 30)).toHaveLength(30);
  });
  it("picks the busiest hour, the earliest on a tie, and none when quiet", () => {
    const hours = (n: Record<number, number>) => Array.from({ length: 24 }, (_, hour) => ({ hour, n: n[hour] ?? 0 }));
    expect(busiestHour(hours({ 9: 3, 17: 7, 18: 7 }))).toBe(17);
    expect(busiestHour(hours({}))).toBeNull();
    expect([hourLabel(0), hourLabel(9), hourLabel(12), hourLabel(17)]).toEqual(["12 am", "9 am", "12 pm", "5 pm"]);
  });
  it("counts each card once per step and never grows from one step to the next", () => {
    const steps = funnel([
      { stamps: 0, cycles: 0, count: 8 },
      { stamps: 1, cycles: 0, count: 8 },
      { stamps: 4, cycles: 0, count: 8 },
      { stamps: 8, cycles: 0, count: 8 },
      { stamps: 0, cycles: 1, count: 8 }, // redeemed, so it was full once
      { stamps: 3, cycles: 2, count: 8 },
    ]);
    expect(steps.map((x) => x.n)).toEqual([6, 5, 4, 3, 2]);
  });
});

let db: Db;
let cafe: { businessId: string; outletId: string; cardId: string };
let other: typeof cafe;
const staffIds: Record<string, string> = {};
const serial = () => randomBytes(16).toString("base64url");

async function makeCafe(name: string, slug: string) {
  const [b] = await db.insert(s.business).values({ name }).returning();
  const [o] = await db.insert(s.outlet).values({ businessId: b!.id, name: `${name} outlet`, lat: 0, lng: 0, address: "x" }).returning();
  const [c] = await db
    .insert(s.card)
    .values({ businessId: b!.id, slug, title: name, brandColour: "#d21f3c", textColour: "#ffffff", rewardText: "Free coffee" })
    .returning();
  return { businessId: b!.id, outletId: o!.id, cardId: c!.id };
}
const person = async (businessId: string, name: string, role: "owner" | "staff" = "staff") =>
  (await db.insert(s.staff).values({ businessId, name, role }).returning())[0]!;
async function card(c: typeof cafe, createdAt: string, stamps: number, cycles: number) {
  const [p] = await db
    .insert(s.pass)
    .values({ serial: serial(), cardId: c.cardId, authToken: "t", stamps, cycles, createdAt: new Date(createdAt) })
    .returning();
  return p!.id;
}
const stamp = (passId: string, c: typeof cafe, who: string, at: string, kind: "stamp" | "redeem" = "stamp") =>
  db.insert(s.visit).values({ passId, staffId: staffIds[who]!, outletId: c.outletId, kind, createdAt: new Date(at) });

beforeAll(async () => {
  db = await openLocal("memory://");
  setDb(db);
  cafe = await makeCafe("Cafe A", "cafe-a");
  other = await makeCafe("Cafe B", "cafe-b");
  staffIds.asha = (await person(cafe.businessId, "Asha")).id;
  staffIds.ravi = (await person(cafe.businessId, "Ravi")).id;
  staffIds.bina = (await person(other.businessId, "Bina")).id;

  const p1 = await card(cafe, "2026-12-21T04:00:00Z", 4, 0);
  const p2 = await card(cafe, "2026-12-19T04:00:00Z", 0, 1);
  const p3 = await card(cafe, "2026-12-01T04:00:00Z", 0, 0); // only in the 30 day view
  await stamp(p1, cafe, "asha", "2026-12-20T19:00:00Z"); // 12:30 am on the 21st in India
  await stamp(p1, cafe, "asha", "2026-12-21T05:00:00Z"); // 10:30 am
  await stamp(p1, cafe, "asha", "2026-12-21T05:30:00Z"); // 11:00 am
  await stamp(p1, cafe, "ravi", "2026-12-21T06:00:00Z"); // 11:30 am
  await stamp(p2, cafe, "asha", "2026-12-19T05:00:00Z"); // 10:30 am on the 19th
  await stamp(p2, cafe, "ravi", "2026-12-21T07:00:00Z", "redeem");
  await stamp(p3, cafe, "ravi", "2026-12-10T05:00:00Z"); // before the 7 day window

  const q = await card(other, "2026-12-21T04:00:00Z", 1, 0);
  for (const at of ["2026-12-21T05:00:00Z", "2026-12-20T05:00:00Z", "2026-12-18T05:00:00Z"]) await stamp(q, other, "bina", at);
});

describe("F14 owner numbers", () => {
  it("adds up each day in India, with the quiet days at zero", async () => {
    const stats = await ownerStats(db, cafe.businessId, 7, now);
    expect(stats.perDay).toHaveLength(7);
    const day = (key: string) => stats.perDay.find((d) => d.day === key);
    expect(day("2026-12-21")).toMatchObject({ stamps: 4, rewards: 1 });
    expect(day("2026-12-20")).toMatchObject({ stamps: 0, rewards: 0 });
    expect(day("2026-12-19")).toMatchObject({ stamps: 1, rewards: 0 });
    expect(stats.today).toEqual({ newCards: 1, stamps: 4, rewards: 1 });
    expect(stats.total).toEqual({ stamps: 5, rewards: 1, newCards: 2 });
  });
  it("finds the busy hours and who stamped", async () => {
    const stats = await ownerStats(db, cafe.businessId, 7, now);
    expect(stats.perHour.map((h) => h.n).reduce((a, b) => a + b)).toBe(5);
    expect(stats.perHour[0]!.n).toBe(1);
    expect(stats.perHour[10]!.n).toBe(2);
    expect(stats.perHour[11]!.n).toBe(2);
    expect(stats.busiest).toBe(10);
    expect(stats.staff).toEqual([{ name: "Asha", n: 4 }, { name: "Ravi", n: 1 }]);
    expect(stats.outlets).toEqual([{ name: "Cafe A outlet", n: 5 }]);
  });
  it("follows cards through the funnel, and the longer view includes older cards", async () => {
    expect((await ownerStats(db, cafe.businessId, 7, now)).funnel.map((x) => x.n)).toEqual([2, 2, 2, 1, 1]);
    const month = await ownerStats(db, cafe.businessId, 30, now);
    expect(month.funnel.map((x) => x.n)).toEqual([3, 2, 2, 1, 1]);
    expect(month.total.stamps).toBe(6);
  });
  it("lists the latest visits, newest first, with no guest details", async () => {
    const { latest } = await ownerStats(db, cafe.businessId, 7, now);
    expect(latest).toHaveLength(7);
    expect(latest[0]).toEqual({ at: new Date("2026-12-21T07:00:00Z"), kind: "redeem", staff: "Ravi", outlet: "Cafe A outlet" });
    expect(Object.keys(latest[0]!).sort()).toEqual(["at", "kind", "outlet", "staff"]);
  });
  it("never shows another cafe's numbers", async () => {
    const a = JSON.stringify(await ownerStats(db, cafe.businessId, 30, now));
    const b = await ownerStats(db, other.businessId, 30, now);
    expect(a).not.toContain("Bina");
    expect(a).not.toContain("Cafe B");
    expect(b.total).toEqual({ stamps: 3, rewards: 0, newCards: 1 });
    expect(b.staff).toEqual([{ name: "Bina", n: 3 }]);
  });
  it("shows zeros, not errors, for a cafe with no visits", async () => {
    const empty = await makeCafe("Cafe C", "cafe-c");
    const stats = await ownerStats(db, empty.businessId, 7, now);
    expect(stats.total).toEqual({ stamps: 0, rewards: 0, newCards: 0 });
    expect(stats.busiest).toBeNull();
    expect(stats.funnel.map((x) => x.n)).toEqual([0, 0, 0, 0, 0]);
    expect(stats.latest).toEqual([]);
  });
});

describe("F14 who opens the dashboard", () => {
  const open = (token: string) =>
    joinRoute(new Request("http://x/api/staff/join", { method: "POST", body: new URLSearchParams({ token }) }));

  it("takes an owner to the dashboard and staff to the scanner", async () => {
    const owner = await person(cafe.businessId, "Olive", "owner");
    const worker = await person(cafe.businessId, "Wes");
    expect((await open(await createInvite(db, owner.id))).headers.get("location")).toBe("/dashboard");
    expect((await open(await createInvite(db, worker.id))).headers.get("location")).toBe("/scan");
  });
  it("tells the page who is signed in, and signs a removed owner out", async () => {
    const owner = await person(cafe.businessId, "Gone", "owner");
    const { token } = (await join(db, await createInvite(db, owner.id)))!;
    expect(await getSession(db, token)).toMatchObject({ role: "owner", businessId: cafe.businessId });
    await removeStaff(db, owner.id);
    expect(await getSession(db, token)).toBeNull();
  });
});

describe("F14 the Pages demo draws the same numbers", () => {
  it("gives the same numbers from plain visits as the database gives", async () => {
    const { statsFromVisits } = await import("@/lib/stats/fromVisits");
    const { sampleCafe } = await import("@/lib/stats/sample");
    const fresh = await openLocal("memory://");
    const demo = await makeCafeOn(fresh, "Demo", "demo-cafe");
    const crew = new Map<string, string>();
    for (const name of ["Asha", "Ravi", "Meena"]) {
      crew.set(name, (await fresh.insert(s.staff).values({ businessId: demo.businessId, name, role: "staff" }).returning())[0]!.id);
    }
    const sample = sampleCafe({ now, outlet: "Demo outlet" });
    for (const c of sample.cards) {
      const [p] = await fresh
        .insert(s.pass)
        .values({ serial: serial(), cardId: demo.cardId, authToken: "t", stamps: c.stamps, cycles: c.cycles, createdAt: c.createdAt })
        .returning();
      for (const v of c.visits) {
        await fresh.insert(s.visit).values({ passId: p!.id, staffId: crew.get(v.staff)!, outletId: demo.outletId, kind: v.kind, createdAt: v.at });
      }
    }
    for (const days of [7, 30]) {
      expect(statsFromVisits(sample.visits, sample.cards, days, now)).toEqual(await ownerStats(fresh, demo.businessId, days, now));
    }
    expect(sample.visits.length).toBeGreaterThan(150);
  });
});

async function makeCafeOn(on: Db, name: string, slug: string) {
  const [b] = await on.insert(s.business).values({ name }).returning();
  const [o] = await on.insert(s.outlet).values({ businessId: b!.id, name: `${name} outlet`, lat: 0, lng: 0, address: "x" }).returning();
  const [c] = await on
    .insert(s.card)
    .values({ businessId: b!.id, slug, title: name, brandColour: "#d21f3c", textColour: "#ffffff", rewardText: "Free coffee" })
    .returning();
  return { businessId: b!.id, outletId: o!.id, cardId: c!.id };
}
