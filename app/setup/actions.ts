"use server";

import { redirect } from "next/navigation";
import type { Saved } from "@/components/owner/types";
import { setStaffCookie } from "@/lib/auth/owner";
import { signIn } from "@/lib/auth/session";
import { readCafe, readName } from "@/lib/cafe/form";
import { setupCafe } from "@/lib/cafe/service";
import { getDb } from "@/lib/db/client";
import { rightSignInCode } from "@/lib/local";

/** "Make my card": saves the cafe, signs this browser in as its owner, then shows the poster. */
export async function finishSetup(_: Saved, form: FormData): Promise<Saved> {
  // Anyone on the Wi-Fi can reach this, so only the setup link's secret lets them make the owner.
  if (!rightSignInCode(String(form.get("code") ?? ""))) redirect("/setup");
  const cafe = readCafe(form);
  if (!cafe.ok) return { ok: false, problem: cafe.problem };
  const owner = readName(form, "owner", "Write your name.");
  if (!owner.ok) return { ok: false, problem: owner.problem };

  const db = await getDb();
  const made = await setupCafe(db, { ...cafe.value, owner: owner.value });
  // Someone set it up first. The front door says what to do.
  if (!made) redirect("/");
  const session = await signIn(db, made.ownerId);
  if (session) await setStaffCookie(session.token, session.expiresAt);
  redirect("/owner/poster?new=1");
}
