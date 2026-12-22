import type { CSSProperties } from "react";

const DARK = "#3a0510";
const LIGHT = "#ffffff";
/** Colours offered when a cafe sets up its card. Any other colour works too. */
export const CAFE_COLOURS = [
  { name: "Hibiscus red", hex: "#d21f3c" },
  { name: "Marigold", hex: "#e8770c" },
  { name: "Leaf green", hex: "#0b6e4f" },
  { name: "Peacock blue", hex: "#0f5f7a" },
  { name: "Indigo", hex: "#33308a" },
  { name: "Plum", hex: "#6d2459" },
  { name: "Coffee brown", hex: "#5a3a26" },
  { name: "Charcoal", hex: "#262626" },
] as const;

/** Rangoli powders, best first. */
const POWDERS = ["#ffb800", "#ffffff", "#087a4c", "#1d4fd8", "#e0245e"];

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** White or maroon, or black on the few mid-tones where neither reads well enough. */
const readable = (on: string) => {
  const best = contrast(LIGHT, on) >= contrast(DARK, on) ? LIGHT : DARK;
  return contrast(best, on) >= 4.5 ? best : "#000000";
};
const distance = (a: string, b: string) => Math.hypot(...channels(a).map((c, i) => c - channels(b)[i]!));

/** Everything a card needs, worked out from the cafe's one colour. */
export function cafeTheme(colour: string) {
  const ground = /^#[0-9a-f]{6}$/i.test(colour) ? colour : "#d21f3c";
  // Skip powders that would disappear into the ground.
  const powders = POWDERS.filter((p) => distance(p, ground) > 110).slice(0, 3);
  return { ground, ink: readable(ground), powders: powders.map((fill) => ({ fill, ink: readable(fill) })) };
}

/** The same, as CSS variables for `style`. */
export function cafeStyle(colour: string): CSSProperties {
  const { ground, ink, powders } = cafeTheme(colour);
  const vars: Record<string, string> = { "--ground": ground, "--ink": ink, "--action": ink, "--on-action": ground };
  powders.forEach((p, i) => {
    vars[`--powder-${i}`] = p.fill;
    vars[`--on-powder-${i}`] = p.ink;
  });
  return vars as CSSProperties;
}
