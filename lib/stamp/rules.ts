/**
 * Stamp rules (F8, F11, F12). Pure functions: no database, no clock.
 * lib/stamp/service.ts (Milestone 2) must load the pass with a row lock before
 * calling these, so two quick taps cannot both pass the cooldown.
 */

export type PassState = "invited" | "active" | "full" | "removed";

export type PassSnapshot = {
  businessId: string;
  state: PassState;
  stamps: number;
  cycles: number;
  lastStampAt: Date | null;
};

export type CardRules = { stampCount: number; cooldownHours: number };

export type ScanResult =
  | { kind: "ok" }
  | { kind: "full" }
  | { kind: "cooldown"; minutesSince: number; nextStampAt: Date }
  | { kind: "wrong-cafe" }
  | { kind: "removed" };

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** What the scanner should show. "ok" means Add stamp, "full" means Give the reward. */
export function checkScan(
  pass: PassSnapshot,
  card: CardRules,
  staffBusinessId: string,
  now: Date,
): ScanResult {
  // First, so staff never learn anything about another cafe's card.
  if (pass.businessId !== staffBusinessId) return { kind: "wrong-cafe" };
  if (pass.state === "removed") return { kind: "removed" };
  // Before cooldown, so a guest can redeem right after the last stamp.
  if (pass.state === "full") return { kind: "full" };

  if (pass.lastStampAt) {
    const nextStampAt = new Date(pass.lastStampAt.getTime() + card.cooldownHours * HOUR);
    if (now < nextStampAt) {
      const minutesSince = Math.max(0, Math.floor((now.getTime() - pass.lastStampAt.getTime()) / MINUTE));
      return { kind: "cooldown", minutesSince, nextStampAt };
    }
  }
  return { kind: "ok" };
}

/** Call only after checkScan returns "ok". An invite becomes a stamp card here. */
export function addStamp(pass: PassSnapshot, card: CardRules, now: Date): PassSnapshot {
  if (pass.state !== "active" && pass.state !== "invited") {
    throw new Error(`Cannot stamp a pass that is ${pass.state}`);
  }
  const stamps = Math.min(pass.stamps + 1, card.stampCount);
  return { ...pass, stamps, state: stamps === card.stampCount ? "full" : "active", lastStampAt: now };
}

/** Resets the card. lastStampAt stays, so redeeming does not skip the cooldown. */
export function redeem(pass: PassSnapshot): PassSnapshot {
  if (pass.state !== "full") throw new Error(`Cannot redeem a pass that is ${pass.state}`);
  return { ...pass, state: "active", stamps: 0, cycles: pass.cycles + 1 };
}
