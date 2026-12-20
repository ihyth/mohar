// pnpm demo:data   Fills the test cafe with 30 days of made-up cards and stamps. Needs `pnpm dev` running.
// Running it again replaces the earlier demo cards. Real test cards are left alone.
const base = process.env.MOHAR_URL ?? "http://localhost:3000";
try {
  const response = await fetch(`${base}/api/dev/demo-data`, { method: "POST" });
  if (!response.ok) throw new Error(`the server answered ${response.status}`);
  const { ok, message } = await response.json();
  console.log(`DEMO DATA: ${message}`);
  process.exitCode = ok ? 0 : 1;
} catch (error) {
  console.error(`Could not reach ${base}. Is \`pnpm dev\` running? (${error.message})`);
  process.exitCode = 1;
}
