import { describe, expect, it } from "vitest";
import { createApiError, createJsonResponse } from "./api";

describe("api response helpers", () => {
  it("creates JSON responses with a stable content type", async () => {
    const response = createJsonResponse({ ok: true });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(await response.json()).toEqual({ ok: true });
  });

  it("creates structured error responses", async () => {
    const response = createApiError(503, "database_unavailable", "Database is unavailable");

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      ok: false,
      error: {
        code: "database_unavailable",
        message: "Database is unavailable"
      }
    });
  });
});
