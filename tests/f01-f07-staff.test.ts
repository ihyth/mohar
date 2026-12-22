import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { beforeAll, describe, expect, it } from "vitest";
import { POST as redeemRoute } from "@/app/api/redeem/route";
import { GET as scanRoute } from "@/app/api/staff/pass/[serial]/route";
import { POST as stampRoute } from "@/app/api/stamp/route";
import { chooseOutlet, createInvite, getSession, join, readInvite, removeStaff } from "@/lib/auth/session";
import { setDb, type Db } from "@/lib/db/client";
import { openLocal } from "@/lib/db/local";
import { ensureTestCafe } from "@/lib/db/seed";
import * as s from "@/lib/db/schema";
import { claimPass } from "@/lib/pass/service";
import { describe as words, lastVisitWords } from "@/lib/stamp/words";

let db: Db;
let cafeId: string;
const now = new Date("2026-12-20T06:00:00Z");
const later = (days: number) => new Date(now.getTime() + days * 86_400_000);

beforeAll(async () => {
  db = await openLocal("memory://");
  await ensureTestCafe(db);
  setDb(db);
  cafeId = (await db.select().from(s.business))[0]!.id;
});

async function person(name: string, businessId = cafeId) {
  return (await db.insert(s.staff).values({ businessId, name, role: "staff" }).returning())[0]!;
}
async function signedIn(name: string, businessId = cafeId) {
  const who = await person(name, businessId);
  return { who, token: (await join(db, await createInvite(db, who.id)))!.token };
}
const params = (serial: string) => ({ params: Promise.resolve({ serial }) });
const scan = (serial: string, token?: string) =>
  scanRoute(new NextRequest("http://x", { headers: token ? { cookie: `staff=${token}` } : {} }), params(serial));
const post = (route: typeof stampRoute, body: object, token?: string) =>
  route(new NextRequest("http://x", { method: "POST", body: JSON.stringify(body), headers: token ? { cookie: `staff=${token}` } : {} }));

describe("F1 staff sign-in", () => {
  it("a join link works once, even with two taps at the same moment", async () => {
    const link = await createInvite(db, (await person("Once")).id, now);
    expect(await readInvite(db, link, now)).toEqual({ name: "Once", role: "staff", cafe: "Test Cafe" });
    expect(await readInvite(db, link, now)).not.toBeNull(); // looking doesn't use it up
    const both = await Promise.all([join(db, link, now), join(db, link, now)]);
    expect(both.filter(Boolean)).toHaveLength(1);
    expect(await readInvite(db, link, now)).toBeNull();
  });
  it("a join link ends after 7 days and a session after 30", async () => {
    const who = await person("Expiry");
    expect(await join(db, await createInvite(db, who.id, now), later(7))).toBeNull();
    const { token } = (await join(db, await createInvite(db, who.id, now), now))!;
    expect(await getSession(db, token, later(29.9))).toMatchObject({ name: "Expiry", outlets: [{ name: "Adyar" }] });
    expect(await getSession(db, token, later(30))).toBeNull();
  });
  it("removing someone ends their session and links but keeps them in the log", async () => {
    const { who, token } = await signedIn("Leaver");
    const unused = await createInvite(db, who.id);
    await removeStaff(db, who.id);
    expect(await getSession(db, token)).toBeNull();
    expect(await join(db, unused)).toBeNull();
    expect(await db.$count(s.staff, eq(s.staff.id, who.id))).toBe(1);
  });
  it("stores only hashes", async () => {
    const who = await person("Hash");
    const link = await createInvite(db, who.id);
    const { token } = (await join(db, link))!;
    const stored = JSON.stringify([await db.select().from(s.staffInvite), await db.select().from(s.session)]);
    expect(stored).not.toContain(link);
    expect(stored).not.toContain(token);
  });
});

describe("F7 and F8 scanning and stamping", () => {
  it("refuses everyone who isn't signed in", async () => {
    const serial = (await claimPass(db, "test-cafe"))!;
    expect((await scan(serial)).status).toBe(401);
    expect((await scan(serial, "made-up")).status).toBe(401);
    expect((await post(stampRoute, { serial })).status).toBe(401);
    expect((await post(redeemRoute, { serial })).status).toBe(401);
    expect(await db.$count(s.visit)).toBe(0);
  });

  it("stamps with the signed-in person and outlet, ignoring anything else sent", async () => {
    const serial = (await claimPass(db, "test-cafe"))!;
    const { who, token } = await signedIn("Asha");
    expect(await (await scan(serial, token)).json()).toMatchObject({ kind: "ok", lastVisit: "first visit" });
    const reply = await (await post(stampRoute, { serial, staffId: cafeId, skipCooldown: true }, token)).json();
    expect(reply).toMatchObject({ kind: "done", message: "Stamped. 1 of 8.", view: { visits: { length: 1 } } });
    expect((await db.select().from(s.visit).where(eq(s.visit.staffId, who.id)))[0]).toMatchObject({ kind: "stamp" });

    const again = await (await post(stampRoute, { serial, skipCooldown: true }, token)).json();
    expect(again).toMatchObject({ kind: "cooldown", message: "Already stamped just now." });
    expect(await (await scan(serial, token)).json()).toMatchObject({ kind: "blocked", message: "Already stamped just now." });
    expect((await (await post(redeemRoute, { serial }, token)).json()).kind).toBe("not-full");
    expect((await post(stampRoute, {}, token)).status).toBe(400);
  });

  it("tells another cafe's staff nothing about the card", async () => {
    const [other] = await db.insert(s.business).values({ name: "Other Cafe" }).returning();
    await db.insert(s.outlet).values(
      ["One", "Two"].map((name) => ({ businessId: other!.id, name, lat: 0, lng: 0, address: "x" })),
    );
    const serial = (await claimPass(db, "test-cafe"))!;
    const { token } = await signedIn("Ravi", other!.id);
    expect(await (await scan(serial, token)).json()).toEqual({ kind: "blocked", message: "Card from another cafe.", view: null });

    // Two outlets: no stamping until one is picked, and only their own.
    expect((await post(stampRoute, { serial }, token)).status).toBe(401);
    const session = (await getSession(db, token))!;
    const [notMine] = await db.select().from(s.outlet).where(eq(s.outlet.businessId, cafeId));
    expect(await chooseOutlet(db, session, notMine!.id)).toBe(false);
    expect(await chooseOutlet(db, session, session.outlets[0]!.id)).toBe(true);
    expect(await (await post(stampRoute, { serial }, token)).json()).toEqual({
      kind: "wrong-cafe", message: "Card from another cafe.", view: null,
    });
  });
});

describe("what staff read", () => {
  it("counts visits in Indian calendar days", () => {
    const morning = new Date("2026-12-20T03:30:00Z"); // 9 am in India
    expect(lastVisitWords(null, morning)).toBe("first visit");
    expect(lastVisitWords(new Date("2026-12-19T17:00:00Z"), morning)).toBe("last visit yesterday"); // 10:30 pm
    expect(lastVisitWords(new Date("2026-12-19T19:00:00Z"), morning)).toBe("last visit today"); // 12:30 am
    expect(lastVisitWords(new Date("2026-12-14T06:00:00Z"), morning)).toBe("last visit 6 days ago");
  });
  it("gives the wait in minutes, then hours", () => {
    const at = (minutesSince: number) => words({ kind: "cooldown", minutesSince, nextStampAt: now }, "stamp");
    expect([at(40), at(60), at(150)]).toEqual([
      "Already stamped 40 min ago.", "Already stamped 1 hour ago.", "Already stamped 2 hours ago.",
    ]);
  });
});
