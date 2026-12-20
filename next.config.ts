import type { NextConfig } from "next";
import { lanAddresses } from "./lib/dev/lan";

const config: NextConfig = {
  // Next blocks dev assets for other hosts. Allow phones on the same Wi-Fi. Dev only.
  allowedDevOrigins: lanAddresses(),
  // Loads its own WebAssembly files, so it must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default config;
