import type { NextConfig } from "next";
import { lanAddresses } from "./lib/dev/lan";

// `MOHAR_SITE=1 next build` makes the showcase for GitHub Pages: fixed files only, no server, no database.
// In that build only files named *.site.tsx are pages, and the real app never sees them.
const site = process.env.MOHAR_SITE === "1";

const app: NextConfig = {
  // Next blocks dev assets for other hosts. Allow phones on the same Wi-Fi. Dev only.
  allowedDevOrigins: lanAddresses(),
  // Loads its own WebAssembly files, so it must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Fixed at build time. `pnpm local` sets it, so a built app on your own computer can save to .data/.
  // Hosted builds leave it empty, and the built-in database is dropped from them.
  env: { MOHAR_LOCAL_DB: process.env.MOHAR_LOCAL_DB === "1" ? "1" : "" },
};

const showcase: NextConfig = {
  output: "export",
  distDir: "site-out",
  basePath: process.env.MOHAR_BASE_PATH ?? "/mohar",
  pageExtensions: ["site.tsx"],
  trailingSlash: true,
  images: { unoptimized: true },
};

export default site ? showcase : app;
