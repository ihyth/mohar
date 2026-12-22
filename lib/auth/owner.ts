import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../db/client";
import { HTTPS_ONLY, STAFF_COOKIE } from "../http";
import { getSession } from "./session";

/** For owner pages and owner actions. The cafe always comes from here, never from the page address. */
export async function requireOwner() {
  // Read the cookie first: it tells Next.js to build the page per request.
  const token = (await cookies()).get(STAFF_COOKIE)?.value;
  const db = await getDb();
  const me = await getSession(db, token);
  // The front door says how to sign in.
  if (!me) redirect("/");
  if (me.role !== "owner") redirect("/scan");
  return { db, me };
}

/** Signs this browser in, as a server action or page can. */
export async function setStaffCookie(token: string, expires: Date) {
  (await cookies()).set(STAFF_COOKIE, token, { path: "/", expires, httpOnly: true, sameSite: "lax", secure: HTTPS_ONLY });
}
