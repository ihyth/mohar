"use server";

import { revalidatePath } from "next/cache";
import type { Made, Saved } from "@/components/owner/types";
import { publicBase } from "@/lib/address";
import { requireOwner } from "@/lib/auth/owner";
import { readCafe, readName } from "@/lib/cafe/form";
import { addPerson, newLink, removePerson, updateCafe } from "@/lib/cafe/service";

// Every action checks the owner's sign-in itself: anyone can call an action's address.

export async function saveCard(_: Saved, form: FormData): Promise<Saved> {
  const { db, me } = await requireOwner();
  const input = readCafe(form);
  if (!input.ok) return { ok: false, problem: input.problem };
  const problem = await updateCafe(db, me.businessId, input.value);
  if (problem) return { ok: false, problem };
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved. Guests see the new look the next time they open their card." };
}

/** Adds someone, or with an `id`, makes a fresh link for someone already here. */
export async function makeLink(_: Made, form: FormData): Promise<Made> {
  const { db, me } = await requireOwner();
  const id = String(form.get("id") ?? "");
  const base = await publicBase();
  if (id) {
    const person = await newLink(db, me.businessId, id);
    if (!person) return { ok: false, problem: { field: "name", message: "That person isn’t at this cafe any more." } };
    return { ok: true, name: person.name, role: person.role, link: `${base.url}/join/${person.token}` };
  }
  const name = readName(form, "name", "Write their name.");
  if (!name.ok) return { ok: false, problem: name.problem };
  const role = form.get("role") === "owner" ? "owner" : "staff";
  const person = await addPerson(db, me.businessId, name.value, role);
  revalidatePath("/owner/staff");
  return { ok: true, name: name.value, role, link: `${base.url}/join/${person.token}` };
}

export async function removeSomeone(form: FormData) {
  const { db, me } = await requireOwner();
  await removePerson(db, me.businessId, String(form.get("id") ?? ""), me.staffId);
  revalidatePath("/owner/staff");
}
