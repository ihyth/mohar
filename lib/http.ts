/** Redirects to a path on whatever host the phone used. */
export function seeOther(path: string, cookie?: string) {
  const headers = new Headers({ Location: path, "Cache-Control": "no-store" });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export const cardCookieName = (slug: string) => `card_${slug}`;

export const STAFF_COOKIE = "staff";

// Hosted, the site is always https. On your own computer phones use plain http over Wi-Fi,
// and browsers drop "Secure" cookies there, so nobody could stay signed in.
export const HTTPS_ONLY = process.env.NODE_ENV === "production" && process.env.MOHAR_LOCAL_DB !== "1";
const SECURE = HTTPS_ONLY ? "; Secure" : "";

export function staffCookie(token: string, expires: Date) {
  return `${STAFF_COOKIE}=${token}; Path=/; Expires=${expires.toUTCString()}; HttpOnly; SameSite=Lax${SECURE}`;
}

/** Remembers the guest's card on this browser. Empty serial forgets it. */
export function cardCookie(slug: string, serial: string) {
  const age = serial ? 365 * 24 * 3600 : 0;
  return `${cardCookieName(slug)}=${serial}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${SECURE}`;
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
