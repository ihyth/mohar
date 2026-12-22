import { createVerify, generateKeyPairSync } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/db/client";
import { openLocal } from "@/lib/db/local";
import { ensureTestCafe } from "@/lib/db/seed";
import * as s from "@/lib/db/schema";
import { sendDueUpdates } from "@/lib/google/updates";
import { googleApi, googleConfig, saveToGoogle, saveUrl, type GoogleApi } from "@/lib/google/wallet";
import { claimPass, getPass } from "@/lib/pass/service";
import { recordVisit } from "@/lib/stamp/service";

const keys = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});
const env = {
  GOOGLE_WALLET_ISSUER_ID: "123",
  GOOGLE_WALLET_CLIENT_EMAIL: "test@example.com",
  GOOGLE_WALLET_PRIVATE_KEY: keys.privateKey.replaceAll("\n", "\\n"),
  GOOGLE_WALLET_LOGO_URL: "https://example.com/logo.png",
};
const config = googleConfig(env)!;
let db: Db;
let serial: string;

beforeAll(async () => {
  db = await openLocal("memory://");
  await ensureTestCafe(db);
  serial = (await claimPass(db, "test-cafe"))!;
});

afterEach(() => vi.unstubAllGlobals());

describe("F5 Google Wallet card", () => {
  it("signs in once, then sends the card with that token", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return Response.json({ access_token: "abc" });
    });
    const api = googleApi(config);
    expect(await api("POST", "loyaltyClass", {})).toBe(200);
    await api("PATCH", "loyaltyObject/x", {});
    expect(calls.map((c) => new URL(c.url).hostname)).toEqual([
      "oauth2.googleapis.com", "walletobjects.googleapis.com", "walletobjects.googleapis.com",
    ]);
    expect(calls[1]!.init.headers).toMatchObject({ Authorization: "Bearer abc" });
    const [head, body, signature] = (calls[0]!.init.body as URLSearchParams).get("assertion")!.split(".") as [string, string, string];
    expect(createVerify("RSA-SHA256").update(`${head}.${body}`).verify(keys.publicKey, signature, "base64url")).toBe(true);
    expect(JSON.parse(Buffer.from(body, "base64url").toString())).toMatchObject({ iss: "test@example.com", aud: calls[0]!.url });
  });

  it("stays off until every key is set", () => {
    expect(googleConfig({})).toBeNull();
    expect(googleConfig({ ...env, GOOGLE_WALLET_LOGO_URL: "" })).toBeNull();
  });

  it("signs a save link that Google can verify and that stays short", async () => {
    const url = saveUrl(config, (await getPass(db, serial))!);
    const [head, body, signature] = url.split("/save/")[1]!.split(".") as [string, string, string];
    expect(createVerify("RSA-SHA256").update(`${head}.${body}`).verify(keys.publicKey, signature, "base64url")).toBe(true);
    const claims = JSON.parse(Buffer.from(body, "base64url").toString());
    expect(claims).toMatchObject({ aud: "google", typ: "savetowallet", iss: "test@example.com" });
    expect(claims.payload.loyaltyObjects[0].id).toBe(`123.${serial}`);
    expect(url.length).toBeLessThan(1800);
  });

  it("creates the card, or refreshes it if Google already has it", async () => {
    const calls: [string, string, Record<string, unknown>][] = [];
    const api: GoogleApi = async (method, path, body) => {
      calls.push([method, path, body as Record<string, unknown>]);
      return method === "POST" ? 409 : 200;
    };
    await saveToGoogle(config, api, (await getPass(db, serial))!);
    expect(calls.map(([m, p]) => `${m} ${p}`)).toEqual([
      "POST loyaltyClass",
      "POST loyaltyObject",
      `PATCH loyaltyObject/123.${serial}`,
    ]);
    expect(calls[1]![2]).toMatchObject({
      barcode: { type: "QR_CODE", value: serial },
      loyaltyPoints: { label: "Stamps", balance: { string: "0 of 8" } },
    });
  });

  it("keeps a failed update queued, then sends the latest stamps", async () => {
    await db.update(s.pass).set({ googleObjectId: `123.${serial}` }).where(eq(s.pass.serial, serial));
    const [person] = await db.select().from(s.staff);
    const [place] = await db.select().from(s.outlet);
    const now = new Date("2026-12-20T06:00:00Z");
    await recordVisit(db, "stamp", serial, { staffId: person!.id, businessId: person!.businessId, outletId: place!.id }, { now });

    await sendDueUpdates(db, config, async () => { throw new Error("down"); }, now);
    const [failed] = await db.select().from(s.walletUpdate);
    expect(failed).toMatchObject({ attempts: 1, doneAt: null, lastError: "Error: down" });

    const sent: object[] = [];
    const api: GoogleApi = async (_m, _p, body) => (sent.push(body), 200);
    await sendDueUpdates(db, config, api, new Date(now.getTime() + 29_000));
    expect(sent).toHaveLength(0);
    await sendDueUpdates(db, config, api, new Date(now.getTime() + 31_000));
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ loyaltyPoints: { balance: { string: "1 of 8" } } });
    await sendDueUpdates(db, config, api, new Date(now.getTime() + 99_000));
    expect(sent).toHaveLength(1);
  });
});
