import { describe, expect, it } from "vitest";
import { validateCommentInput } from "./comments";

describe("validateCommentInput", () => {
  it("accepts valid input", () => {
    const result = validateCommentInput({
      postSlug: "web-xss-basics",
      authorName: "tester",
      content: "Great article!"
    });
    expect("errors" in result).toBe(false);
  });

  it("accepts valid input with email", () => {
    const result = validateCommentInput({
      postSlug: "web-xss-basics",
      authorName: "tester",
      authorEmail: "test@example.com",
      content: "Great article!"
    });
    expect("errors" in result).toBe(false);
    expect("authorEmail" in result).toBe(true);
  });

  it("hashes email when provided", () => {
    const result = validateCommentInput({
      postSlug: "test",
      authorName: "tester",
      authorEmail: "test@example.com",
      content: "Nice post"
    });
    if (!("errors" in result)) {
      expect(result.authorEmail).not.toBe("test@example.com");
      expect(result.authorEmail).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("rejects empty authorName", () => {
    const result = validateCommentInput({
      postSlug: "test",
      authorName: "",
      content: "test"
    });
    expect(result).toEqual({ errors: { authorName: "昵称不能为空" } });
  });

  it("rejects empty content", () => {
    const result = validateCommentInput({
      postSlug: "test",
      authorName: "tester",
      content: ""
    });
    expect(result).toEqual({ errors: { content: "评论内容不能为空" } });
  });

  it("rejects content exceeding 5000 chars", () => {
    const result = validateCommentInput({
      postSlug: "test",
      authorName: "tester",
      content: "x".repeat(5001)
    });
    expect(result).toEqual({ errors: { content: "评论内容不能超过 5000 个字符" } });
  });

  it("rejects invalid email format", () => {
    const result = validateCommentInput({
      postSlug: "test",
      authorName: "tester",
      authorEmail: "not-an-email",
      content: "test"
    });
    expect(result).toEqual({ errors: { authorEmail: "邮箱格式不正确" } });
  });

  it("rejects missing postSlug", () => {
    const result = validateCommentInput({
      authorName: "tester",
      content: "test"
    });
    expect(result).toEqual({ errors: { postSlug: "文章标识不能为空" } });
  });

  it("treats empty email as not provided", () => {
    const result = validateCommentInput({
      postSlug: "test",
      authorName: "tester",
      authorEmail: "",
      content: "test"
    });
    expect("errors" in result).toBe(false);
  });

  it("rejects non-object input", () => {
    const result = validateCommentInput(null);
    expect(result).toEqual({ errors: { authorName: "请求格式错误" } });
  });
});
