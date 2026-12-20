/** Pure helpers for the owner dashboard: days, hours and the card funnel. No database, no clock. */
export const IST = "Asia/Kolkata";

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: IST });
const dayName = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** The date in India, such as "2026-12-20". */
export const dayKey = (at: Date) => dayFormat.format(at);

export function addDays(key: string, n: number) {
  const at = new Date(`${key}T12:00:00Z`);
  at.setUTCDate(at.getUTCDate() + n);
  return at.toISOString().slice(0, 10);
}

/** Midnight in India at the start of the first day shown. */
export const windowStart = (now: Date, days: number) => new Date(`${addDays(dayKey(now), 1 - days)}T00:00:00+05:30`);

/** Every day in the window, oldest first, so quiet days show as zero. */
export function dayKeys(now: Date, days: number) {
  const today = dayKey(now);
  return Array.from({ length: days }, (_, i) => addDays(today, i + 1 - days));
}

/** "Sat 20 Dec" */
export const dayLabel = (key: string) => dayName.format(new Date(`${key}T12:00:00Z`)).replace(",", "");

export const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;

/** All 24 hours, whether or not anything happened in them. */
export function fillHours(rows: { hour: number; n: number }[]) {
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, n: 0 }));
  for (const row of rows) hours[row.hour]!.n += row.n;
  return hours;
}

/** The hour with most stamps, the earliest on a tie. Null when nothing happened. */
export function busiestHour(hours: { hour: number; n: number }[]) {
  let best: number | null = null;
  for (const h of hours) if (h.n > 0 && (best === null || h.n > hours[best]!.n)) best = h.hour;
  return best;
}

export type CardRow = { stamps: number; cycles: number; count: number };

/** How far cards got. Each card counts once per step, so no step is bigger than the one before. */
export function funnel(cards: CardRow[]) {
  // A card that was redeemed had filled up first.
  const reached = (c: CardRow) => (c.cycles > 0 ? c.count : c.stamps);
  const steps = [
    ["Cards started", () => true],
    ["Got a stamp", (c: CardRow) => reached(c) >= 1],
    ["Half full", (c: CardRow) => reached(c) * 2 >= c.count],
    ["Full", (c: CardRow) => reached(c) >= c.count],
    ["Free reward given", (c: CardRow) => c.cycles > 0],
  ] as const;
  return steps.map(([label, test]) => ({ label, n: cards.filter(test).length }));
}

/** "60%" of a whole, or null when there is no whole. */
export const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : null);
