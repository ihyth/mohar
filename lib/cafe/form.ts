import type { StampCount } from "@/components/KolamCard";

/* Reading the cafe forms. No database here, so the Pages demo checks forms the same way. */

export type CafeInput = { cafe: string; place: string; colour: string; reward: string; count: StampCount };
export type Field = keyof CafeInput | "owner" | "name";
export type Problem = { field: Field; message: string };
type Read<T> = { ok: true; value: T } | { ok: false; problem: Problem };

const MAX = 40;
const text = (form: FormData, key: string) => String(form.get(key) ?? "").replace(/\s+/g, " ").trim();

function short(form: FormData, field: Field, message: string): Read<string> {
  const value = text(form, field);
  if (!value) return { ok: false, problem: { field, message } };
  if (value.length > MAX) return { ok: false, problem: { field, message: `Keep it under ${MAX} letters.` } };
  return { ok: true, value };
}

/** Checks the card form. The words say what to fix, for the person filling it in. */
export function readCafe(form: FormData): Read<CafeInput> {
  const cafe = short(form, "cafe", "Write your cafe’s name.");
  if (!cafe.ok) return cafe;
  const place = short(form, "place", "Write the area your cafe is in, such as Adyar.");
  if (!place.ok) return place;
  const colour = text(form, "colour").toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(colour)) return { ok: false, problem: { field: "colour", message: "Pick a colour." } };
  const reward = short(form, "reward", "Write what guests get, such as Free filter coffee.");
  if (!reward.ok) return reward;
  const count = Number(text(form, "count"));
  if (count !== 6 && count !== 8 && count !== 10) {
    return { ok: false, problem: { field: "count", message: "Pick 6, 8 or 10 stamps." } };
  }
  return { ok: true, value: { cafe: cafe.value, place: place.value, colour, reward: reward.value, count } };
}

export function readName(form: FormData, field: "owner" | "name", message: string) {
  return short(form, field, message);
}

/** A web address part from the cafe's name: "Anna's Café" becomes "annas-cafe". */
export function slugFor(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/, "");
  return slug || "cafe";
}
