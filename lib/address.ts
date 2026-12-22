import { headers } from "next/headers";
import { lanAddresses } from "./dev/lan";
import { HTTPS_ONLY } from "./http";

export type Base = {
  /** Such as "http://192.168.1.5:3000". No slash at the end. */
  url: string;
  /** Plain http over Wi-Fi: phones must be on the same network, and their cameras won't open. */
  wifiOnly: boolean;
  /** False when no phone can reach this address. */
  reachable: boolean;
};

const LOOPBACK = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/;

/** The address phones should use. PUBLIC_URL wins; then the address this page was opened on,
 *  with "localhost" swapped for this computer's Wi-Fi address, which phones can reach. */
export function pickBase({ publicUrl, host, proto, lan }: { publicUrl?: string; host: string; proto: string; lan: string[] }): Base {
  const set = publicUrl?.trim().replace(/\/+$/, "");
  if (set) return { url: set, wifiOnly: set.startsWith("http:"), reachable: true };
  const at = host.lastIndexOf(":");
  const hasPort = at > host.lastIndexOf("]");
  const name = hasPort ? host.slice(0, at) : host;
  const port = hasPort ? host.slice(at) : "";
  if (LOOPBACK.test(name)) {
    const wifi = lan[0];
    return wifi
      ? { url: `${proto}://${wifi}${port}`, wifiOnly: proto === "http", reachable: true }
      : { url: `${proto}://${host}`, wifiOnly: proto === "http", reachable: false };
  }
  return { url: `${proto}://${host}`, wifiOnly: proto === "http", reachable: true };
}

/** The same, for the page or action being run now. */
export async function publicBase(): Promise<Base> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? (HTTPS_ONLY ? "https" : "http");
  const loopback = LOOPBACK.test(host.replace(/:\d+$/, ""));
  return pickBase({ publicUrl: process.env.PUBLIC_URL, host, proto, lan: loopback ? lanAddresses() : [] });
}
