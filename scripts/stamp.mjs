// pnpm stamp:add [serial] [--skip-cooldown]   pnpm stamp:redeem [serial]
// Without a serial it uses the newest card. Needs `pnpm dev` running.
const [action, ...rest] = process.argv.slice(2);
const form = new FormData();
form.set("action", action);
form.set("serial", rest.find((a) => a !== "--" && a !== "--skip-cooldown") ?? "");
if (rest.includes("--skip-cooldown")) form.set("skip-cooldown", "1");

const base = process.env.MOHAR_URL ?? "http://localhost:3000";
try {
  const response = await fetch(`${base}/api/dev/stamp`, { method: "POST", body: form });
  if (!response.ok) throw new Error(`the server answered ${response.status}`);
  const { ok, message } = await response.json();
  console.log(message);
  process.exitCode = ok ? 0 : 1;
} catch (error) {
  console.error(`Could not reach ${base}. Is \`pnpm dev\` running? (${error.message})`);
  process.exitCode = 1;
}
