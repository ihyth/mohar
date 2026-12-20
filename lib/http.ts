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

/** False for a form sent by another website. Card pages hide their address, so their Origin can be "null". */
export function fromOurPage(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  // Browsers leave that header out on plain http, such as a phone testing over Wi-Fi.
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return true;
  return URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}
