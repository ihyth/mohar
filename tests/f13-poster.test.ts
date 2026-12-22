import { describe, expect, it } from "vitest";
import { pickBase } from "@/lib/address";

describe("F13 the address on the poster and join links", () => {
  const lan = ["192.168.1.5"];

  it("uses PUBLIC_URL when it's set", () => {
    expect(pickBase({ publicUrl: "https://cards.example.in/", host: "localhost:3000", proto: "http", lan })).toEqual({
      url: "https://cards.example.in",
      wifiOnly: false,
      reachable: true,
    });
  });
  it("swaps localhost for this computer's Wi-Fi address, which phones can reach", () => {
    expect(pickBase({ host: "localhost:3000", proto: "http", lan })).toEqual({ url: "http://192.168.1.5:3000", wifiOnly: true, reachable: true });
    expect(pickBase({ host: "127.0.0.1:3001", proto: "http", lan }).url).toBe("http://192.168.1.5:3001");
    expect(pickBase({ host: "[::1]:3000", proto: "http", lan }).url).toBe("http://192.168.1.5:3000");
  });
  it("says so when no phone can reach this computer", () => {
    expect(pickBase({ host: "localhost:3000", proto: "http", lan: [] })).toEqual({ url: "http://localhost:3000", wifiOnly: true, reachable: false });
  });
  it("keeps the address the page was opened on otherwise", () => {
    expect(pickBase({ host: "192.168.1.9:3000", proto: "http", lan })).toEqual({ url: "http://192.168.1.9:3000", wifiOnly: true, reachable: true });
    expect(pickBase({ host: "mohar.example.in", proto: "https", lan: [] })).toEqual({ url: "https://mohar.example.in", wifiOnly: false, reachable: true });
  });
});
