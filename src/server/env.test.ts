import { describe, expect, it } from "vitest";
import { readServerEnv } from "./env";

describe("readServerEnv", () => {
  it("returns validated server environment values", () => {
    expect(
      readServerEnv({
        DATABASE_URL: "postgresql://blog:blog@localhost:5432/blog",
        SESSION_SECRET: "0123456789abcdef0123456789abcdef",
        ADMIN_EMAIL: "admin@example.com",
        SITE_URL: "http://127.0.0.1:4321"
      })
    ).toEqual({
      DATABASE_URL: "postgresql://blog:blog@localhost:5432/blog",
      SESSION_SECRET: "0123456789abcdef0123456789abcdef",
      ADMIN_EMAIL: "admin@example.com",
      SITE_URL: "http://127.0.0.1:4321"
    });
  });

  it("accepts Prisma Postgres development URLs", () => {
    expect(
      readServerEnv({
        DATABASE_URL: "prisma+postgres://localhost:51213/?api_key=local",
        SESSION_SECRET: "0123456789abcdef0123456789abcdef",
        ADMIN_EMAIL: "admin@example.com",
        SITE_URL: "http://127.0.0.1:4321"
      }).DATABASE_URL
    ).toBe("prisma+postgres://localhost:51213/?api_key=local");
  });

  it("explains missing and invalid values without leaking secrets", () => {
    expect(() =>
      readServerEnv({
        DATABASE_URL: "not-a-url",
        SESSION_SECRET: "short",
        ADMIN_EMAIL: "not-email",
        SITE_URL: ""
      })
    ).toThrow(
      "Invalid server environment: DATABASE_URL must be a valid PostgreSQL connection URL; SESSION_SECRET must be at least 32 characters; ADMIN_EMAIL must be a valid email address; SITE_URL must be a valid URL"
    );
  });
});
