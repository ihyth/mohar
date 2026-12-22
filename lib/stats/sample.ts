import { dayKey } from "./shape";
import type { PlainCard, PlainVisit } from "./fromVisits";

/** Made-up people for demos. Never real staff. */
export const SAMPLE_STAFF = ["Asha", "Ravi", "Meena"];
const DAY = 86_400_000;
const HOUR = 3_600_000;

// Hours of the day (Indian time) people come in: a morning rush and an evening one.
const WEIGHT = [0, 0, 0, 0, 0, 0, 1, 4, 10, 12, 8, 4, 5, 6, 3, 4, 8, 11, 9, 4, 2, 1, 0, 0];

/** The same numbers every time for the same day, so a screenshot today matches one later today. */
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 1_664_525 + 1_013_904_223) >>> 0) / 2 ** 32;
}

export type SampleCard = PlainCard & { visits: (PlainVisit & { who: number })[] };

/**
 * 30 days of made-up guests: most come once or twice, some keep coming back and fill their card.
 * Used by the Pages demo and by `pnpm demo:data`.
 */
export function sampleCafe({ now = new Date(), count = 8, guests = 90, outlet = "Adyar", staff = SAMPLE_STAFF } = {}) {
  const rand = random(7);
  const pick = (weights: number[]) => {
    let r = rand() * weights.reduce((a, b) => a + b, 0);
    return weights.findIndex((w) => (r -= w) < 0);
  };
  const midnight = new Date(`${dayKey(now)}T00:00:00+05:30`).getTime();
  // Each guest's visits are a few milliseconds apart from everyone else's, so no two visits share a moment.
  let guest = 0;
  const at = (dayStart: number) => dayStart + pick(WEIGHT) * HOUR + Math.floor(rand() * 50) * 60_000 + guest;

  const cards: SampleCard[] = [];
  for (let g = 0; g < guests; g++) {
    guest = g;
    // More recent guests than old ones.
    let dayStart = midnight - Math.floor(rand() * rand() * 30) * DAY;
    let when = at(dayStart);
    const trips = rand() < 0.15 ? 0 : 1 + Math.floor(rand() * rand() * 22);
    let have = 0;
    let cycles = 0;
    const visits: SampleCard["visits"] = [];
    for (let t = 0; t < trips && when < now.getTime(); t++) {
      const kind = have >= count ? "redeem" : "stamp";
      const who = Math.floor(rand() * staff.length);
      visits.push({ at: new Date(when), kind, staff: staff[who]!, outlet, who });
      if (kind === "redeem") {
        have = 0;
        cycles++;
      } else have++;
      dayStart += (1 + Math.floor(rand() * 3)) * DAY;
      when = at(dayStart);
    }
    const first = visits[0]?.at.getTime() ?? Math.min(at(dayStart), now.getTime());
    cards.push({ createdAt: new Date(first - 60_000), stamps: have, cycles, count, visits });
  }
  return { cards, visits: cards.flatMap((c) => c.visits) };
}
