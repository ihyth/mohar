import { expect, it } from "vitest";
import { noteOpenCard, openCard } from "@/lib/dev/open-card";

it("F7 test page follows the card opened last, not whichever asked last", () => {
  expect(openCard(0)).toBeNull();
  noteOpenCard("old", 0);
  noteOpenCard("new", 1000);
  noteOpenCard("old", 3000);
  expect(openCard(3100)).toBe("new");
  noteOpenCard("old", 6000);
  expect(openCard(9500)).toBe("old"); // the new one was closed
  expect(openCard(20_000)).toBeNull();
});
