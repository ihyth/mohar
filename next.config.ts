import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Next blocks dev assets for other hosts. Allow this machine's own LAN
// addresses so pages can be tested on a phone over Wi-Fi. Dev only.
const lanAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((a) => a.family === "IPv4" && !a.internal)
  .map((a) => a.address);

const config: NextConfig = {
  allowedDevOrigins: lanAddresses,
};

export default config;
