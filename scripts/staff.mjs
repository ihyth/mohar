// pnpm staff:link "Asha"   pnpm owner:link "Meena"   pnpm staff:remove "Asha"    Needs `pnpm dev` running.
const [action, ...name] = process.argv.slice(2);
const form = new FormData();
if (action === "owner") form.set("role", "owner");
form.set("action", action === "owner" ? "link" : action);
form.set("name", name.filter((a) => a !== "--").join(" "));

const base = process.env.MOHAR_URL ?? "http://localhost:3000";
try {
  const response = await fetch(`${base}/api/dev/staff`, { method: "POST", body: form });
  if (!response.ok) throw new Error(`the server answered ${response.status}`);
  const { ok, message, path } = await response.json();
  console.log(message);
  if (path) console.log(base + path);
  process.exitCode = ok ? 0 : 1;
} catch (error) {
  console.error(`Could not reach ${base}. Is \`pnpm dev\` running? (${error.message})`);
  process.exitCode = 1;
}
