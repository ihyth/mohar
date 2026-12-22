import { assemble, dayKey, hourOf, windowStart, type Kind, type OwnerStats, type Tally } from "./shape";

export type PlainVisit = { at: Date; kind: Kind; staff: string; outlet: string };
export type PlainCard = { createdAt: Date; stamps: number; cycles: number; count: number };

const tallyBy = (rows: PlainVisit[], key: (v: PlainVisit) => string): Tally[] => {
  const map = new Map<string, number>();
  for (const v of rows) map.set(key(v), (map.get(key(v)) ?? 0) + 1);
  return [...map].map(([name, n]) => ({ name, n }));
};

/** The same numbers as lib/stats/service.ts, worked out in the browser. The Pages demo uses it. */
export function statsFromVisits(visits: PlainVisit[], cards: PlainCard[], days: number, now = new Date()): OwnerStats {
  const since = windowStart(now, days).getTime();
  const inWindow = visits.filter((v) => v.at.getTime() >= since);
  const stamps = inWindow.filter((v) => v.kind === "stamp");
  const byDayKind = new Map<string, number>();
  for (const v of inWindow) {
    const key = `${dayKey(v.at)}|${v.kind}`;
    byDayKind.set(key, (byDayKind.get(key) ?? 0) + 1);
  }
  return assemble({
    now,
    days,
    byDay: [...byDayKind].map(([key, n]) => {
      const [day, kind] = key.split("|") as [string, Kind];
      return { day, kind, n };
    }),
    byHour: tallyBy(stamps, (v) => String(hourOf(v.at))).map((t) => ({ hour: Number(t.name), n: t.n })),
    byStaff: tallyBy(stamps, (v) => v.staff),
    byOutlet: tallyBy(stamps, (v) => v.outlet),
    started: cards
      .filter((c) => c.createdAt.getTime() >= since)
      .map((c) => ({ day: dayKey(c.createdAt), stamps: c.stamps, cycles: c.cycles, count: c.count })),
    latest: [...visits]
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 10)
      .map(({ at, kind, staff, outlet }) => ({ at, kind, staff, outlet })),
  });
}
