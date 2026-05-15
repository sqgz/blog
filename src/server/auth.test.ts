import { describe, expect, it } from "vitest";
import { generateSessionToken, hashPassword, sha256, verifyPassword } from "./auth";

describe("hashPassword", () => {
  it("produces salt:hash format with hex values", async () => {
    const result = await hashPassword("test-password");
    const parts = result.split(":");
    expect(parts).toHaveLength(2);
    expect(parts[0]).toMatch(/^[0-9a-f]{32}$/);
    expect(parts[1]).toMatch(/^[0-9a-f]{128}$/);
  });

  it("produces different results for the same password", async () => {
    const a = await hashPassword("same-password");
    const b = await hashPassword("same-password");
    expect(a).not.toBe(b);
  });
});

describe("verifyPassword", () => {
  it("returns true for matching password", async () => {
    const stored = await hashPassword("my-password");
    expect(await verifyPassword("my-password", stored)).toBe(true);
  });

  it("returns false for wrong password", async () => {
    const stored = await hashPassword("my-password");
    expect(await verifyPassword("wrong-password", stored)).toBe(false);
  });

  it("returns false for empty stored string", async () => {
    expect(await verifyPassword("anything", "")).toBe(false);
  });

  it("returns false for malformed stored string", async () => {
    expect(await verifyPassword("anything", "not-valid-format")).toBe(false);
  });

  it("returns false for tampered hash", async () => {
    const stored = await hashPassword("my-password");
    const tampered = stored.slice(0, -1) + (stored.slice(-1) === "a" ? "b" : "a");
    expect(await verifyPassword("my-password", tampered)).toBe(false);
  });
});

describe("generateSessionToken", () => {
  it("produces 64-char hex raw token", () => {
    const { rawToken } = generateSessionToken();
    expect(rawToken).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rawToken and tokenHash are different", () => {
    const { rawToken, tokenHash } = generateSessionToken();
    expect(rawToken).not.toBe(tokenHash);
  });

  it("tokenHash is SHA-256 of rawToken", () => {
    const { rawToken, tokenHash } = generateSessionToken();
    expect(sha256(rawToken)).toBe(tokenHash);
  });
});

describe("sha256", () => {
  it("produces stable deterministic hash", () => {
    expect(sha256("hello")).toBe(sha256("hello"));
  });

  it("produces different hashes for different inputs", () => {
    expect(sha256("hello")).not.toBe(sha256("world"));
  });

  it("produces 64-char hex output", () => {
    expect(sha256("test")).toMatch(/^[0-9a-f]{64}$/);
  });
});
