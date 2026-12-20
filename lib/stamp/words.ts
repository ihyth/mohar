import type { StampResult } from "./service";

/** One plain sentence for staff. */
export function describe(result: StampResult, action: "stamp" | "redeem"): string {
  switch (result.kind) {
    case "done":
      if (action === "redeem") return "Reward given. The card starts again.";
      return `Stamped. ${result.stamps} of ${result.count}${result.full ? ", card full." : "."}`;
    case "cooldown":
      return `Already stamped ${agoWords(result.minutesSince)}.`;
    case "full":
      return "This card is full. Redeem the reward first.";
    case "not-full":
      return `Only ${result.stamps} of ${result.count} stamps so far.`;
    case "wrong-cafe":
      return "Card from another cafe.";
    case "removed":
    case "not-found":
      return "We can’t find this card. Ask the guest to scan the poster for a new one.";
  }
}

function agoWords(minutes: number) {
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
}

const indiaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

/** Counts calendar days in India, so a visit late last night is "yesterday". */
export function lastVisitWords(at: Date | null, now: Date): string {
  if (!at) return "first visit";
  const days = Math.round((Date.parse(indiaDay.format(now)) - Date.parse(indiaDay.format(at))) / 86_400_000);
  if (days <= 0) return "last visit today";
  return days === 1 ? "last visit yesterday" : `last visit ${days} days ago`;
}
