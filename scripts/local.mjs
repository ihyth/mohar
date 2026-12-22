// pnpm local: runs Mohar on this computer for real use. Cards are saved in the .data folder.
// It builds the app the first time (and after an update), then starts it for this computer and phones on your Wi-Fi.
//   pnpm local --build     build again first
//   pnpm local --no-open   don't open the browser
//   PORT=3001 pnpm local   use another port
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { networkInterfaces } from "node:os";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const port = process.env.PORT ?? "3000";
const env = { ...process.env, MOHAR_LOCAL_DB: "1", NEXT_TELEMETRY_DISABLED: "1" };
const flags = new Set(process.argv.slice(2));

const here = `http://localhost:${port}`;
const wifi = Object.values(networkInterfaces())
  .flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal)
  .map((a) => `http://${a.address}:${port}`);

async function answering() {
  try {
    await fetch(here, { redirect: "manual", signal: AbortSignal.timeout(1500) });
    return true;
  } catch {
    return false;
  }
}

function run(args) {
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, [nextBin, ...args], { env, stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? done() : fail(new Error(`next ${args[0]} stopped (${code})`))));
  });
}

// Build again when there's no build of ours, or the code has changed since (a git pull, say).
const version = () => {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "no-git";
  }
};
const marker = ".next/mohar-local.json";
const buildId = () => (existsSync(".next/BUILD_ID") ? readFileSync(".next/BUILD_ID", "utf8") : null);
const stale = () => {
  if (flags.has("--build") || !buildId() || !existsSync(marker)) return true;
  const last = JSON.parse(readFileSync(marker, "utf8"));
  return last.buildId !== buildId() || last.version !== version();
};

if (await answering()) {
  console.error(`Something is already running at ${here}. Close it (or run \`pnpm dev\` only), or start Mohar on another port: PORT=3001 pnpm local`);
  process.exit(1);
}

if (stale()) {
  console.log("\nGetting Mohar ready. The first time takes a minute or two…\n");
  await run(["build"]);
  writeFileSync(marker, JSON.stringify({ buildId: buildId(), version: version() }));
}

const code = randomBytes(24).toString("base64url");
const server = spawn(process.execPath, [nextBin, "start", "-H", "0.0.0.0", "-p", port], {
  env: { ...env, MOHAR_SIGNIN_CODE: code },
  stdio: ["ignore", "ignore", "inherit"],
});
// `pnpm site:build` reads this and waits, because it has to write in .next too.
const running = ".next/mohar-local.pid";
writeFileSync(running, String(process.pid));
server.on("exit", (status) => {
  rmSync(running, { force: true });
  process.exit(status ?? 0);
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));

for (let i = 0; i < 120 && !(await answering()); i++) await new Promise((r) => setTimeout(r, 500));

// A new install sends "/" to setup. Its link carries the code, so only someone at this computer can make the owner.
async function needsSetup() {
  try {
    const res = await fetch(here, { redirect: "manual", signal: AbortSignal.timeout(5000) });
    return (res.headers.get("location") ?? "").endsWith("/setup");
  } catch {
    return false;
  }
}
const setup = (await needsSetup()) ? `${here}/setup/${code}` : null;

console.log(`
Mohar is running.
${
  setup
    ? `
  Set up your cafe: ${setup}
  This link has a secret in it. Open it on this computer only.
`
    : ""
}
  On this computer:      ${here}
  Phones on your Wi-Fi:  ${wifi[0] ?? "connect this computer to Wi-Fi first"}

  Locked out? Owner sign-in link, for this computer only. It changes each time Mohar starts:
  ${here}/owner-signin/${code}

  Cards are saved in the .data folder. Keep this window open while the cafe is open.
  To stop Mohar, press Ctrl+C.
`);

if (!flags.has("--no-open")) {
  const page = setup ?? here;
  const [cmd, ...args] =
    process.platform === "darwin" ? ["open", page] : process.platform === "win32" ? ["cmd", "/c", "start", "", page] : ["xdg-open", page];
  spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}
