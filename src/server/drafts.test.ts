import { describe, expect, it } from "vitest";
import { createSlugFromTitle, parseDraftInput } from "./drafts";

describe("createSlugFromTitle", () => {
  it("creates stable URL slugs from English security titles", () => {
    expect(createSlugFromTitle("CTF Writeup: Basic SQL Injection")).toBe(
      "ctf-writeup-basic-sql-injection"
    );
  });

  it("keeps Chinese titles usable by falling back to a compact timestamp slug", () => {
    expect(createSlugFromTitle("XSS 学习笔记：从输入到执行", new Date("2026-05-14T03:00:00Z"))).toBe(
      "draft-20260514030000"
    );
  });
});

describe("parseDraftInput", () => {
  it("normalizes a valid draft payload", () => {
    expect(
      parseDraftInput({
        title: "  SSRF Lab Notes  ",
        slug: "",
        excerpt: "  metadata endpoint test  ",
        content: "## Reproduce\n\n```text\ncurl http://example\n```",
        status: "READY"
      })
    ).toEqual({
      title: "SSRF Lab Notes",
      slug: "ssrf-lab-notes",
      excerpt: "metadata endpoint test",
      content: "## Reproduce\n\n```text\ncurl http://example\n```",
      status: "READY"
    });
  });

  it("returns field errors for invalid payloads", () => {
    const result = parseDraftInput({
      title: "",
      slug: "../bad",
      excerpt: "",
      content: "",
      status: "PUBLISHED"
    });

    expect(result).toEqual({
      errors: {
        title: "标题不能为空",
        slug: "Slug 只能包含小写字母、数字和连字符",
        excerpt: "摘要不能为空",
        content: "正文不能为空",
        status: "第一版编辑器只能保存 DRAFT 或 READY 状态"
      }
    });
  });
});
