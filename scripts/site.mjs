// pnpm site:build: builds the GitHub Pages site (the *.site.tsx pages) into site-out/.
// Next.js keeps its working files in .next even here, the same folder `pnpm local` runs from,
// so this refuses while Mohar is running. `pnpm local` builds the app again next time it starts.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

const running = ".next/mohar-local.pid";
if (existsSync(running)) {
  const pid = Number(readFileSync(running, "utf8"));
  let alive = false;
  try {
    process.kill(pid, 0);
    alive = true;
  } catch {}
  if (alive) {
    console.error("Mohar is running (pnpm local). Stop it with Ctrl+C first: this build would break it.");
    process.exit(1);
  }
}

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
spawn(process.execPath, [next, "build"], { env: { ...process.env, MOHAR_SITE: "1" }, stdio: "inherit" }).on(
  "exit",
  (code) => process.exit(code ?? 1),
);
