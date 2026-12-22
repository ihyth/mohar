"use server";

import { redirect } from "next/navigation";
import { setStaffCookie } from "@/lib/auth/owner";
import { signIn } from "@/lib/auth/session";
import { isOwner } from "@/lib/cafe/service";
import { getDb } from "@/lib/db/client";
import { rightSignInCode } from "@/lib/local";

/** Signs this browser in as the owner picked, if the code from the terminal is right. */
export async function signInAs(form: FormData) {
  if (!rightSignInCode(String(form.get("code") ?? ""))) redirect("/");
  const db = await getDb();
  const id = String(form.get("id") ?? "");
  if (!(await isOwner(db, id))) redirect("/");
  const session = await signIn(db, id);
  if (session) await setStaffCookie(session.token, session.expiresAt);
  redirect("/dashboard");
}
