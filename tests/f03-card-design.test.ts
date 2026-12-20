import { describe, expect, it } from "vitest";
import { kolamDots, SHAPES } from "@/components/Doorstep";
import { cafeStyle, cafeTheme, contrast } from "@/lib/colour";
import { cardLoop } from "@/lib/kolam";
import { whatsappLink } from "@/lib/whatsapp";

describe("F3 card design", () => {
  it("keeps text readable on any cafe colour, ground and powders alike", () => {
    for (const r of [0, 85, 170, 255])
      for (const g of [0, 85, 170, 255])
        for (const b of [0, 85, 170, 255]) {
          const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
          const theme = cafeTheme(hex);
          expect(contrast(theme.ink, hex), hex).toBeGreaterThanOrEqual(4.5);
          expect(theme.powders).toHaveLength(3);
          for (const p of theme.powders) expect(contrast(p.ink, p.fill), p.fill).toBeGreaterThanOrEqual(4.5);
        }
  });

  it("gives buttons the cafe's colours too", () => {
    expect(cafeStyle("#ffb71c")).toMatchObject({ "--action": "#3a0510", "--on-action": "#ffb71c" });
  });

  it("falls back to red for a colour it can't read", () => {
    expect(cafeTheme("red").ground).toBe("#d21f3c");
  });

  it("draws one closed line per dot, meeting the next at the shared edge", () => {
    for (const count of [6, 8, 10]) {
      const loops = Array.from({ length: count }, (_, i) => cardLoop(i, count));
      expect(new Set(loops).size).toBe(count);
      for (const d of loops) expect(d).toMatch(/^M[^NZ]+Z$/);
    }
    expect(cardLoop(0, 8)).toContain("100 50");
    expect(cardLoop(1, 8)).toContain("100 50");
  });

  it("draws each doorstep kolam as one unbroken line", () => {
    for (const shape of Object.values(SHAPES)) {
      const dots = new Map(kolamDots(shape).map((d) => [`${d.x},${d.y}`, d]));
      // Follow the line from one dot: it crosses to the next where they join, and turns back where they don't.
      const passed = new Set<string>();
      let { x, y } = [...dots.values()][0]!;
      let [sx, sy, sideways] = [1, 1, true];
      while (!passed.has(`${x},${y},${sx},${sy}`)) {
        passed.add(`${x},${y},${sx},${sy}`);
        const meets = dots.get(`${x},${y}`)!.joined(sideways ? sx : 0, sideways ? 0 : sy);
        if (meets && sideways) x += sx;
        if (meets && !sideways) y += sy;
        if (meets || !sideways) sx = -sx;
        if (meets || sideways) sy = -sy;
        sideways = !sideways;
      }
      expect(passed.size).toBe(dots.size * 4);
    }
  });

  it("links to WhatsApp only when a number is set", () => {
    expect(whatsappLink("")).toBeNull();
    expect(whatsappLink("+91 98123 45678")).toMatch(/^https:\/\/wa\.me\/919812345678\?text=/);
  });
});
