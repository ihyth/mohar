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

const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: IST, hour: "2-digit", hourCycle: "h23" });

/** The hour in India, 0 to 23. */
export const hourOf = (at: Date) => Number(hourFormat.format(at));

export const RANGES = [7, 30] as const;

export type Kind = "stamp" | "redeem";
export type Latest = { at: Date; kind: Kind; staff: string; outlet: string };
export type Tally = { name: string; n: number };

/** Everything the owner dashboard draws. */
export type OwnerStats = {
  days: number;
  perDay: { day: string; stamps: number; rewards: number }[];
  perHour: { hour: number; n: number }[];
  busiest: number | null;
  funnel: { label: string; n: number }[];
  staff: Tally[];
  outlets: Tally[];
  latest: Latest[];
  today: { newCards: number; stamps: number; rewards: number };
  total: { stamps: number; rewards: number; newCards: number };
};

/** Most first; ties by name, so the order never jumps about. */
export const ranked = (rows: Tally[]) => [...rows].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));

/** Turns counts (from the database, or from the demo's made-up visits) into what the dashboard draws. */
export function assemble({
  now,
  days,
  byDay,
  byHour,
  byStaff,
  byOutlet,
  started,
  latest,
}: {
  now: Date;
  days: number;
  byDay: { day: string; kind: Kind; n: number }[];
  byHour: { hour: number; n: number }[];
  byStaff: Tally[];
  byOutlet: Tally[];
  /** Cards started in the window. */
  started: (CardRow & { day: string })[];
  latest: Latest[];
}): OwnerStats {
  const tally = (kind: Kind) => {
    const map = new Map<string, number>();
    for (const r of byDay) if (r.kind === kind) map.set(r.day, (map.get(r.day) ?? 0) + r.n);
    return map;
  };
  const stamps = tally("stamp");
  const rewards = tally("redeem");
  const today = dayKey(now);
  const perHour = fillHours(byHour);
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  return {
    days,
    perDay: dayKeys(now, days).map((day) => ({ day, stamps: stamps.get(day) ?? 0, rewards: rewards.get(day) ?? 0 })),
    perHour,
    busiest: busiestHour(perHour),
    funnel: funnel(started),
    staff: ranked(byStaff),
    outlets: ranked(byOutlet),
    latest,
    today: {
      newCards: started.filter((c) => c.day === today).length,
      stamps: stamps.get(today) ?? 0,
      rewards: rewards.get(today) ?? 0,
    },
    total: { stamps: sum(stamps), rewards: sum(rewards), newCards: started.length },
  };
}
