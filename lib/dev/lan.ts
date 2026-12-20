import { networkInterfaces } from "node:os";

/** This machine's own Wi-Fi or cable addresses, so phones nearby can reach it. */
export function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter((a) => a.family === "IPv4" && !a.internal)
    .map((a) => a.address);
}
