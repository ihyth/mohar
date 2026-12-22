import { beforeEach, describe, expect, it } from "vitest";
import { readCafe, slugFor } from "@/lib/cafe/form";
import { firstCafe, getCafe, hasCafe, setupCafe, updateCafe } from "@/lib/cafe/service";
import type { Db } from "@/lib/db/client";
import { openLocal } from "@/lib/db/local";
import * as s from "@/lib/db/schema";
import { claimPass } from "@/lib/pass/service";

const form = (values: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
};
const good = { cafe: "Anna’s Café", place: "Adyar", colour: "#0B6E4F", reward: "Free filter coffee", count: "8" };

describe("F3 reading the card form", () => {
  it("accepts a full form, tidying spaces and the colour", () => {
    expect(readCafe(form({ ...good, cafe: "  Anna’s   Café " }))).toEqual({
      ok: true,
      value: { cafe: "Anna’s Café", place: "Adyar", colour: "#0b6e4f", reward: "Free filter coffee", count: 8 },
    });
  });
  it("says what to fix, one thing at a time, in the order the screens ask", () => {
    const problem = (values: Record<string, string>) => {
      const read = readCafe(form({ ...good, ...values }));
      return read.ok ? null : read.problem;
    };
    expect(problem({ cafe: " " })).toEqual({ field: "cafe", message: "Write your cafe’s name." });
    expect(problem({ place: "" })?.field).toBe("place");
    expect(problem({ colour: "red" })).toEqual({ field: "colour", message: "Pick a colour." });
    expect(problem({ reward: "" })?.field).toBe("reward");
    expect(problem({ count: "7" })).toEqual({ field: "count", message: "Pick 6, 8 or 10 stamps." });
    expect(problem({ cafe: "x".repeat(41) })?.message).toBe("Keep it under 40 letters.");
  });
  it("makes a web address part from the name", () => {
    expect(slugFor("Anna’s Café")).toBe("annas-cafe");
    expect(slugFor("  Hot & Cold!! ")).toBe("hot-cold");
    expect(slugFor("☕☕")).toBe("cafe");
    expect(slugFor("a".repeat(50))).toHaveLength(30);
  });
});

let db: Db;
beforeEach(async () => {
  db = await openLocal("memory://");
});

const setup = (extra: Partial<Parameters<typeof setupCafe>[1]> = {}) =>
  setupCafe(db, { cafe: "Anna’s Café", place: "Adyar", colour: "#0b6e4f", reward: "Free filter coffee", count: 8, owner: "Anna", ...extra });

describe("F2 first-run setup", () => {
  it("makes the cafe, its place, its card and its owner", async () => {
    expect(await hasCafe(db)).toBe(false);
    const made = (await setup())!;
    expect(made.slug).toBe("annas-cafe");
    expect(await firstCafe(db)).toEqual({ name: "Anna’s Café", slug: "annas-cafe", colour: "#0b6e4f" });
    const [owner] = await db.select().from(s.staff);
    expect(owner).toMatchObject({ id: made.ownerId, name: "Anna", role: "owner" });
    const [card] = await db.select().from(s.card);
    expect(card).toMatchObject({ title: "Anna’s Café stamp card", brandColour: "#0b6e4f", textColour: "#ffffff", stampCount: 8 });
    expect(await getCafe(db, made.businessId)).toMatchObject({ cafe: "Anna’s Café", place: "Adyar", places: 1, guests: 0 });
  });
  it("works only once, even if two people press at the same time", async () => {
    const [a, b] = await Promise.all([setup(), setup({ cafe: "Someone else" })]);
    expect([a, b].filter(Boolean)).toHaveLength(1);
    expect(await setup()).toBeNull();
    expect(await db.$count(s.business)).toBe(1);
  });
});

describe("F3 changing the card", () => {
  const input = { cafe: "Anna’s", place: "Besant Nagar", colour: "#e8770c", reward: "Free vada", count: 10 as const };

  it("saves the name, place, colour, reward and stamp count before any guest has a card", async () => {
    const made = (await setup())!;
    expect(await updateCafe(db, made.businessId, input)).toBeNull();
    expect(await getCafe(db, made.businessId)).toMatchObject({ cafe: "Anna’s", place: "Besant Nagar", colour: "#e8770c", reward: "Free vada", count: 10 });
    // Marigold is light, so the card's writing turns dark.
    const [card] = await db.select().from(s.card);
    expect(card!.textColour).toBe("#3a0510");
    // The poster's address stays the same.
    expect(card!.slug).toBe("annas-cafe");
  });
  it("keeps the stamp count once a guest has a card, but still saves the rest", async () => {
    const made = (await setup())!;
    await claimPass(db, made.slug);
    expect(await updateCafe(db, made.businessId, input)).toEqual({
      field: "count",
      message: "Guests already have cards with 8 stamps, so the number of stamps can’t change.",
    });
    expect(await updateCafe(db, made.businessId, { ...input, count: 8 })).toBeNull();
    expect(await getCafe(db, made.businessId)).toMatchObject({ reward: "Free vada", count: 8, guests: 1 });
  });
});
