import { describe, expect, it } from "vitest";
import { createHealthPayload } from "./health";

describe("createHealthPayload", () => {
  it("returns a stable health payload", () => {
    expect(createHealthPayload(new Date("2026-05-14T03:30:00.000Z"))).toEqual({
      ok: true,
      service: "security-learning-blog",
      time: "2026-05-14T03:30:00.000Z"
    });
  });
});
