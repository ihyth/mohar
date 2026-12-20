import type { NextRequest } from "next/server";
import { chooseOutlet, getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { seeOther, STAFF_COOKIE } from "@/lib/http";

export async function POST(request: NextRequest) {
  const db = await getDb();
  const staff = await getSession(db, request.cookies.get(STAFF_COOKIE)?.value);
  if (!staff) return new Response("Sign in first", { status: 401 });
  const chosen = await chooseOutlet(db, staff, String((await request.formData()).get("outlet") ?? ""));
  return chosen ? seeOther("/scan") : new Response("Not your cafe’s outlet", { status: 400 });
}
