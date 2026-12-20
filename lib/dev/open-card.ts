type Seen = { serial: string; opened: number; at: number };
/** Dev only: which cards are open on phones, so the test page stamps the right one. */
const memory = globalThis as { moharOpenCards?: Map<string, Seen> };
/** An open card asks for news every 3 seconds, so this much silence means it was closed. */
const GONE_AFTER = 8000;

export function noteOpenCard(serial: string, now = Date.now()) {
  if (process.env.NODE_ENV === "production") return;
  const cards = (memory.moharOpenCards ??= new Map());
  const before = cards.get(serial);
  const still = before && now - before.at < GONE_AFTER;
  cards.set(serial, { serial, opened: still ? before.opened : now, at: now });
}

/** The card opened last. Others that stay open don't take its place. */
export function openCard(now = Date.now()): string | null {
  const cards = memory.moharOpenCards ?? new Map<string, Seen>();
  for (const [serial, seen] of cards) if (now - seen.at >= GONE_AFTER) cards.delete(serial);
  return [...cards.values()].sort((a, b) => b.opened - a.opened)[0]?.serial ?? null;
}
