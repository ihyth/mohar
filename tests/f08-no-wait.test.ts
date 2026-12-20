import { afterEach, expect, it, vi } from "vitest";
import { noWait } from "@/lib/dev/no-wait";

afterEach(() => vi.unstubAllEnvs());

it("F8 drops the wait between stamps only in development", () => {
  vi.stubEnv("KEEP_WAIT", "");
  for (const [mode, off] of [["production", false], ["test", false], ["development", true]] as const) {
    vi.stubEnv("NODE_ENV", mode);
    expect(noWait(), mode).toBe(off);
  }
  vi.stubEnv("KEEP_WAIT", "1");
  expect(noWait()).toBe(false);
});
