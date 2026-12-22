import { beforeAll, describe, expect, it } from "vitest";
import { getSession, join } from "@/lib/auth/session";
import { addPerson, isOwner, listPeople, newLink, owners, removePerson, setupCafe } from "@/lib/cafe/service";
import { setDb, type Db } from "@/lib/db/client";
import { openLocal } from "@/lib/db/local";
import { rightSignInCode } from "@/lib/local";

let db: Db;
let mine: { businessId: string; ownerId: string };
let theirs: { businessId: string; ownerId: string };

beforeAll(async () => {
  db = await openLocal("memory://");
  setDb(db);
  mine = (await setupCafe(db, { cafe: "Mine", place: "Adyar", colour: "#d21f3c", reward: "Free coffee", count: 8, owner: "Meena" }))!;
  // A second cafe on the same database, as a hosted install would have.
  const { business, outlet, staff } = await import("@/lib/db/schema");
  const [b] = await db.insert(business).values({ name: "Theirs" }).returning();
  await db.insert(outlet).values({ businessId: b!.id, name: "Mylapore", lat: 0, lng: 0, address: "x" });
  const [o] = await db.insert(staff).values({ businessId: b!.id, name: "Other owner", role: "owner" }).returning();
  theirs = { businessId: b!.id, ownerId: o!.id };
});

describe("F1 owners add and remove people", () => {
  it("adds someone with a link that signs them in once, as staff or owner", async () => {
    const asha = await addPerson(db, mine.businessId, "Asha", "staff");
    const ravi = await addPerson(db, mine.businessId, "Ravi", "owner");
    expect(await join(db, asha.token)).toMatchObject({ role: "staff" });
    expect(await join(db, asha.token)).toBeNull();
    expect(await join(db, ravi.token)).toMatchObject({ role: "owner" });
    expect((await listPeople(db, mine.businessId)).map((p) => [p.name, p.role])).toEqual([
      ["Meena", "owner"],
      ["Ravi", "owner"],
      ["Asha", "staff"],
    ]);
  });

  it("makes a new link for someone with a new phone, only at their own cafe", async () => {
    const devi = await addPerson(db, mine.businessId, "Devi", "staff");
    const again = (await newLink(db, mine.businessId, devi.id))!;
    expect(again).toMatchObject({ name: "Devi", role: "staff" });
    expect(await join(db, again.token)).toMatchObject({ role: "staff" });
    expect(await newLink(db, theirs.businessId, devi.id)).toBeNull();
  });

  it("removes someone and signs them out, but never yourself or someone at another cafe", async () => {
    const kumar = await addPerson(db, mine.businessId, "Kumar", "staff");
    const session = (await join(db, kumar.token))!;
    expect(await getSession(db, session.token)).not.toBeNull();

    expect(await removePerson(db, theirs.businessId, kumar.id, theirs.ownerId)).toBe(false);
    expect(await removePerson(db, mine.businessId, mine.ownerId, mine.ownerId)).toBe(false);
    expect(await removePerson(db, mine.businessId, kumar.id, mine.ownerId)).toBe(true);

    expect(await getSession(db, session.token)).toBeNull();
    expect(await newLink(db, mine.businessId, kumar.id)).toBeNull();
    expect((await listPeople(db, mine.businessId)).some((p) => p.name === "Kumar")).toBe(false);
  });
});

describe("F1 the owner sign-in link from pnpm local", () => {
  it("lets only owners in, and only with the code from the terminal", async () => {
    expect(await isOwner(db, mine.ownerId)).toBe(true);
    const [staffer] = (await listPeople(db, mine.businessId)).filter((p) => p.role === "staff");
    expect(await isOwner(db, staffer!.id)).toBe(false);
    expect(await isOwner(db, "not-an-id")).toBe(false);
    expect((await owners(db)).map((o) => o.name)).toContain("Meena");

    const code = "a".repeat(32);
    expect(rightSignInCode(code, code)).toBe(true);
    expect(rightSignInCode("b".repeat(32), code)).toBe(false);
    expect(rightSignInCode("aaaa", code)).toBe(false);
    expect(rightSignInCode("é".repeat(16), "a".repeat(32))).toBe(false);
    // Not started by pnpm local: no code, no way in.
    expect(rightSignInCode("", "")).toBe(false);
  });
});
