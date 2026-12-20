import { describe, expect, it } from "vitest";
import { addStamp, checkScan, redeem, type PassSnapshot } from "../lib/stamp/rules";

const card = { stampCount: 8, cooldownHours: 4 };
const now = new Date("2026-12-20T12:00:00Z");
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000);
const pass = (over: Partial<PassSnapshot> = {}): PassSnapshot => ({
  businessId: "cafe-a",
  state: "active",
  stamps: 4,
  cycles: 0,
  lastStampAt: null,
  ...over,
});
const scan = (over: Partial<PassSnapshot> = {}, staff = "cafe-a") => checkScan(pass(over), card, staff, now);

describe("F8 stamp with rules", () => {
  it("allows a card that was never stamped", () => {
    expect(scan()).toEqual({ kind: "ok" });
  });
  it("blocks one minute before the cooldown ends", () => {
    expect(scan({ lastStampAt: ago(239) })).toEqual({
      kind: "cooldown",
      minutesSince: 239,
      nextStampAt: new Date("2026-12-20T12:01:00Z"),
    });
  });
  it("allows exactly when the cooldown ends", () => {
    expect(scan({ lastStampAt: ago(240) }).kind).toBe("ok");
  });
  it("blocks a removed card", () => {
    expect(scan({ state: "removed" }).kind).toBe("removed");
  });
  it("says only wrong-cafe for another cafe's card, whatever its state", () => {
    expect(scan({ state: "removed" }, "cafe-b")).toEqual({ kind: "wrong-cafe" });
    expect(scan({ state: "full" }, "cafe-b")).toEqual({ kind: "wrong-cafe" });
  });
  it("adds one stamp and records the time", () => {
    expect(addStamp(pass(), card, now)).toMatchObject({ stamps: 5, state: "active", lastStampAt: now });
  });
});

describe("F11 reward and reset", () => {
  it("the last stamp fills the card, and it can be redeemed at once", () => {
    const full = addStamp(pass({ stamps: 7 }), card, now);
    expect(full).toMatchObject({ stamps: 8, state: "full" });
    expect(checkScan(full, card, "cafe-a", now).kind).toBe("full");
  });
  it("redeeming resets to 0 and adds a cycle, but keeps the cooldown", () => {
    const after = redeem(pass({ stamps: 8, state: "full", cycles: 2, lastStampAt: ago(1) }));
    expect(after).toMatchObject({ stamps: 0, state: "active", cycles: 3 });
    expect(checkScan(after, card, "cafe-a", now).kind).toBe("cooldown");
  });
  it("refuses to stamp a full card or redeem one that is not full", () => {
    expect(() => addStamp(pass({ stamps: 8, state: "full" }), card, now)).toThrow();
    expect(() => redeem(pass())).toThrow();
  });
});

describe("F12 invite becomes a stamp card", () => {
  it("the first scan gives stamp 1", () => {
    const invited = pass({ state: "invited", stamps: 0 });
    expect(checkScan(invited, card, "cafe-a", now).kind).toBe("ok");
    expect(addStamp(invited, card, now)).toMatchObject({ state: "active", stamps: 1 });
  });
});
