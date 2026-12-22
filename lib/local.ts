import { timingSafeEqual } from "node:crypto";

/** `pnpm local` makes a new owner sign-in code each time it starts and prints the link. */
export function rightSignInCode(code: string, expected = process.env.MOHAR_SIGNIN_CODE ?? "") {
  const given = Buffer.from(code);
  const wanted = Buffer.from(expected);
  return wanted.length >= 20 && given.length === wanted.length && timingSafeEqual(given, wanted);
}
