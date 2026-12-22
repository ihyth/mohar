import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { POST as deleteCard } from "@/app/api/card/[serial]/delete/route";
import { POST as keepCard } from "@/app/api/card/[serial]/keep/route";
import { GET as readCard } from "@/app/api/card/[serial]/route";
import { POST as getMyCard } from "@/app/api/passes/route";
import { setDb, type Db } from "@/lib/db/client";
import { openLocal } from "@/lib/db/local";
import { ensureTestCafe } from "@/lib/db/seed";
import * as s from "@/lib/db/schema";
import { NOTICE_VERSION } from "@/lib/pass/service";
import { saveCardLink } from "@/lib/whatsapp";
import { recordVisit, type StaffContext } from "@/lib/stamp/service";

let db: Db;
let staff: StaffContext;
const start = new Date("2026-12-01T06:00:00Z");
const day = (n: number) => new Date(start.getTime() + n * 86_400_000);

beforeAll(async () => {
  db = await openLocal("memory://");
  await ensureTestCafe(db);
  setDb(db);
  const [person] = await db.select().from(s.staff);
  const [place] = await db.select().from(s.outlet);
  staff = { staffId: person!.id, businessId: person!.businessId, outletId: place!.id };
});
beforeEach(() => db.delete(s.pass));

function claim(cookie?: string, slug = "test-cafe") {
  return getMyCard(
    new NextRequest("http://x/api/passes", {
      method: "POST",
      body: new URLSearchParams({ slug }),
      headers: cookie ? { cookie } : {},
    }),
  );
}
async function newCard() {
  const response = await claim();
  return response.headers.get("location")!.replace("/p/", "");
}
const post = (cookie = "", headers: Record<string, string> = {}) =>
  new NextRequest("http://x/api", { method: "POST", headers: { host: "x", cookie, ...headers } });
const params = (serial: string) => ({ params: Promise.resolve({ serial }) });
const read = async (serial: string) => (await readCard(new Request("http://x"), params(serial))).json();

describe("F6 getting a card", () => {
  it("creates a card with a 22-character serial and logs consent", async () => {
    const serial = await newCard();
    expect(serial).toMatch(/^[\w-]{22}$/);
    expect(await db.select({ v: s.consentLog.noticeVersion }).from(s.consentLog)).toEqual([{ v: NOTICE_VERSION }]);
  });
  it("gives the same card back on a second scan from the same phone", async () => {
    const first = await claim();
    const second = await claim(first.headers.get("set-cookie")!.split(";")[0]);
    expect(second.headers.get("location")).toBe(first.headers.get("location"));
    expect(await db.$count(s.pass)).toBe(1);
  });
  it("makes a new card if the remembered one is gone, and 404s for an unknown cafe", async () => {
    expect((await claim("card_test-cafe=aaaaaaaaaaaaaaaaaaaaaa")).status).toBe(303);
    expect(await db.$count(s.pass)).toBe(1);
    expect((await claim(undefined, "nowhere")).status).toBe(404);
  });
});

describe("F8 stamping a saved card", () => {
  it("adds one stamp when two arrive together, and logs who gave it", async () => {
    const serial = await newCard();
    const both = await Promise.all([1, 2].map(() => recordVisit(db, "stamp", serial, staff, { now: start })));
    expect(both.map((r) => r.kind).sort()).toEqual(["cooldown", "done"]);
    const visits = await db.select().from(s.visit);
    expect(visits).toHaveLength(1);
    expect(visits[0]).toMatchObject({ staffId: staff.staffId, outletId: staff.outletId, kind: "stamp" });
  });
  it("refuses another cafe's staff and unknown cards", async () => {
    const serial = await newCard();
    const other = { ...staff, businessId: crypto.randomUUID() };
    expect((await recordVisit(db, "stamp", serial, other)).kind).toBe("wrong-cafe");
    expect((await recordVisit(db, "stamp", "nope", staff)).kind).toBe("not-found");
    expect(await db.$count(s.visit)).toBe(0);
  });
});

describe("F11 and F15 the web card", () => {
  it("shows dated stamps, fills, redeems, and starts a clean card", async () => {
    const serial = await newCard();
    expect((await recordVisit(db, "redeem", serial, staff)).kind).toBe("not-full");
    for (let i = 0; i < 8; i++) await recordVisit(db, "stamp", serial, staff, { now: day(i) });
    expect(await read(serial)).toMatchObject({ full: true, cycles: 0, visits: { length: 8, 0: "1 Dec", 7: "8 Dec" } });
    expect((await recordVisit(db, "stamp", serial, staff, { now: day(9) })).kind).toBe("full");

    await recordVisit(db, "redeem", serial, staff, { now: day(9) });
    expect(await read(serial)).toMatchObject({ full: false, cycles: 1, visits: [] });
    await recordVisit(db, "stamp", serial, staff, { now: day(10) });
    expect((await read(serial)).visits).toEqual(["11 Dec"]);
  });
  it("uses the date in India, not the server's", async () => {
    const serial = await newCard();
    await recordVisit(db, "stamp", serial, staff, { now: new Date("2026-12-20T19:00:00Z") });
    expect((await read(serial)).visits).toEqual(["21 Dec"]);
  });
  it("answers 404 for an unknown card", async () => {
    expect((await readCard(new Request("http://x"), params("nope"))).status).toBe(404);
  });
});

describe("F6 finding a card again", () => {
  it("writes a WhatsApp message with the card's link and nobody's number", () => {
    const link = new URL(saveCardLink("Tea & Co", "https://x.in/p/abc"));
    expect(link.origin + link.pathname).toBe("https://wa.me/");
    expect(link.searchParams.get("text")).toBe(
      "My Tea & Co stamp card. Keep this link to yourself: anyone who has it can use the card. https://x.in/p/abc",
    );
  });
  it("keeps a card on another phone only when asked, and the poster then opens it", async () => {
    const serial = await newCard();
    expect((await readCard(new Request("http://x"), params(serial))).headers.get("set-cookie")).toBeNull();
    const kept = await keepCard(post(), params(serial));
    expect(kept.headers.get("location")).toBe(`/p/${serial}`);
    const again = await claim(kept.headers.get("set-cookie")!.split(";")[0]);
    expect(again.headers.get("location")).toBe(`/p/${serial}`);
    expect(await db.$count(s.pass)).toBe(1);
  });
  it("refuses unknown cards and other websites", async () => {
    const serial = await newCard();
    expect((await keepCard(post(), params("nope"))).status).toBe(404);
    const theirs: Record<string, string>[] = [{ "sec-fetch-site": "cross-site" }, { origin: "https://bad.example" }];
    for (const from of theirs) {
      const refused = await keepCard(post("", from), params(serial));
      expect(refused.status).toBe(403);
      expect(refused.headers.get("set-cookie")).toBeNull();
    }
    const ours: Record<string, string>[] = [
      { "sec-fetch-site": "same-origin", origin: "null" },
      { origin: "http://x" },
      { origin: "null" },
    ];
    for (const from of ours)
      expect((await keepCard(post("", from), params(serial))).status).toBe(303);
  });
});

describe("deleting a card", () => {
  it("leaves a phone's own card alone when a shared one is deleted", async () => {
    const [mine, shared] = [await newCard(), await newCard()];
    const response = await deleteCard(post(`card_test-cafe=${mine}`), params(shared));
    expect(response.headers.get("set-cookie")).toBeNull();
  });
  it("removes the card, visits and consent, and forgets the cookie", async () => {
    const serial = await newCard();
    await recordVisit(db, "stamp", serial, staff);
    const response = await deleteCard(post(`card_test-cafe=${serial}`), params(serial));
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(await db.select().from(s.pass).where(eq(s.pass.serial, serial))).toEqual([]);
    expect(await db.$count(s.visit)).toBe(0);
    expect(await db.$count(s.consentLog)).toBe(0);
  });
});
