import { describe, expect, it } from "vitest";
import { generateMdxContent, generateMdxFrontmatter } from "./publish";

describe("generateMdxFrontmatter", () => {
  it("produces valid YAML frontmatter with defaults", () => {
    const result = generateMdxFrontmatter({
      title: "SSRF Lab Notes",
      excerpt: "Testing metadata endpoints"
    });

    expect(result).toContain("---");
    expect(result).toContain('title: "SSRF Lab Notes"');
    expect(result).toContain('description: "Testing metadata endpoints"');
    expect(result).toContain('category: "未分类"');
    expect(result).toContain("tags: []");
    expect(result).toContain('difficulty: "beginner"');
    expect(result).toContain("draft: false");
    expect(result).toContain("toc: true");
    expect(result).toMatch(/date: "\d{4}-\d{2}-\d{2}"/);
  });

  it("escapes double quotes in title and description", () => {
    const result = generateMdxFrontmatter({
      title: 'SQL Injection "Cheat Sheet"',
      excerpt: 'A "quick" reference'
    });

    expect(result).toContain('title: "SQL Injection \\"Cheat Sheet\\""');
    expect(result).toContain('description: "A \\"quick\\" reference"');
  });
});

describe("generateMdxContent", () => {
  it("assembles frontmatter and content into full MDX", () => {
    const result = generateMdxContent({
      title: "CTF Notes",
      excerpt: "Writeup",
      content: "## Steps\n\n```text\ncurl example\n```"
    });

    expect(result).toContain('title: "CTF Notes"');
    expect(result).toContain("## Steps");
    expect(result).toContain("```text");
    expect(result).toContain("curl example");
    expect(result.split("---").length).toBeGreaterThanOrEqual(2);
  });
});
