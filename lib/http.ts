/** Redirects to a path on whatever host the phone used. */
export function seeOther(path: string, cookie?: string) {
  const headers = new Headers({ Location: path, "Cache-Control": "no-store" });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export const cardCookieName = (slug: string) => `card_${slug}`;

export const STAFF_COOKIE = "staff";

export function staffCookie(token: string, expires: Date) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${STAFF_COOKIE}=${token}; Path=/; Expires=${expires.toUTCString()}; HttpOnly; SameSite=Lax${secure}`;
}

/** Remembers the guest's card on this browser. Empty serial forgets it. */
export function cardCookie(slug: string, serial: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const age = serial ? 365 * 24 * 3600 : 0;
  return `${cardCookieName(slug)}=${serial}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${secure}`;
}
