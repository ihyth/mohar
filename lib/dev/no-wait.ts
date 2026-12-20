/**
 * `pnpm dev` drops the wait between stamps, so one card can be stamped again and again while testing.
 * The built site always keeps it. To try the wait itself in dev, set KEEP_WAIT=1 in .env.
 */
export const noWait = () => process.env.NODE_ENV === "development" && process.env.KEEP_WAIT !== "1";
