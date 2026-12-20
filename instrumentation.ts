/** Retries Google Wallet updates that failed. Needs a long-running server;
 *  on serverless hosting this must become a scheduled job. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { googleConfig } = await import("./lib/google/wallet");
  if (!googleConfig()) return;
  const { flushGoogleUpdates } = await import("./lib/google/updates");
  setInterval(() => flushGoogleUpdates().catch((e) => console.error("Google Wallet retry failed", e)), 30_000).unref();
}
