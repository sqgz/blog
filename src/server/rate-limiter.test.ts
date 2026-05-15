import { describe, expect, it } from "vitest";
import { checkRateLimit } from "./rate-limiter";

describe("checkRateLimit", () => {
  const key = "test-ip-hash";

  it("allows first request", () => {
    const result = checkRateLimit(key + "-a", 3, 60_000);
    expect(result.allowed).toBe(true);
  });

  it("allows requests within limit", () => {
    const k = key + "-b";
    expect(checkRateLimit(k, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(k, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(k, 3, 60_000).allowed).toBe(true);
  });

  it("denies requests exceeding max with retryAfterSeconds", () => {
    const k = key + "-c";
    checkRateLimit(k, 2, 60_000);
    checkRateLimit(k, 2, 60_000);
    const result = checkRateLimit(k, 2, 60_000);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("treats different keys independently", () => {
    const a = key + "-d";
    const b = key + "-e";
    checkRateLimit(a, 1, 60_000);
    checkRateLimit(a, 1, 60_000); // a is now blocked
    expect(checkRateLimit(b, 1, 60_000).allowed).toBe(true);
  });
});
