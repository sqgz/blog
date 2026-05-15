import type { PrismaClient } from "@/generated/prisma/client";
import { DraftStatus } from "@/generated/prisma/enums";
import * as fs from "node:fs/promises";
import * as path from "node:path";

const POSTS_DIR = path.resolve("src/content/posts");

export function generateMdxFrontmatter(draft: {
  title: string;
  excerpt: string;
  tags?: string;
  category?: string;
}): string {
  const date = new Date().toISOString().split("T")[0];
  const tagList = draft.tags
    ? draft.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];
  const tagsYaml = tagList.length > 0
    ? `[${tagList.map((t) => `"${escapeYaml(t)}"`).join(", ")}]`
    : "[]";
  return [
    "---",
    `title: "${escapeYaml(draft.title)}"`,
    `description: "${escapeYaml(draft.excerpt)}"`,
    `date: "${date}"`,
    `category: "${escapeYaml(draft.category ?? "未分类")}"`,
    `tags: ${tagsYaml}`,
    'difficulty: "beginner"',
    "draft: false",
    "toc: true",
    "---"
  ].join("\n");
}

export function generateMdxContent(draft: {
  title: string;
  excerpt: string;
  content: string;
  tags?: string;
  category?: string;
}): string {
  const frontmatter = generateMdxFrontmatter(draft);
  return `${frontmatter}\n\n${draft.content}\n`;
}

export async function slugExistsAsMdx(slug: string): Promise<boolean> {
  const filePath = path.join(POSTS_DIR, `${slug}.mdx`);
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export type PublishResult =
  | { ok: true; slug: string; mdxPath: string }
  | { ok: false; error: { code: string; message: string } };

export type UnpublishResult =
  | { ok: true }
  | { ok: false; error: { code: string; message: string } };

export async function publishDraft(
  prisma: PrismaClient,
  draftId: string
): Promise<PublishResult> {
  const draft = await prisma.draft.findUnique({ where: { id: draftId } });

  if (!draft) {
    return {
      ok: false,
      error: { code: "draft_not_found", message: "草稿不存在" }
    };
  }

  if (draft.status === DraftStatus.PUBLISHED) {
    return {
      ok: false,
      error: { code: "already_published", message: "该草稿已发布" }
    };
  }

  if (draft.status !== DraftStatus.READY) {
    return {
      ok: false,
      error: { code: "not_ready", message: "只有状态为 READY 的草稿才能发布" }
    };
  }

  const mdxContent = generateMdxContent({
    title: draft.title,
    excerpt: draft.excerpt,
    content: draft.content,
    tags: draft.tags,
    category: draft.category
  });

  const mdxPath = path.join(POSTS_DIR, `${draft.slug}.mdx`);

  try {
    await fs.writeFile(mdxPath, mdxContent, "utf-8");
  } catch {
    return {
      ok: false,
      error: { code: "write_failed", message: "写入 MDX 文件失败" }
    };
  }

  await prisma.draft.update({
    where: { id: draftId },
    data: { status: DraftStatus.PUBLISHED }
  });

  return { ok: true, slug: draft.slug, mdxPath };
}

export type UpdateMdxResult =
  | { ok: true; slug: string; mdxPath: string }
  | { ok: false; error: { code: string; message: string } };

export async function updateMdxFromDraft(
  prisma: PrismaClient,
  draftId: string
): Promise<UpdateMdxResult> {
  const draft = await prisma.draft.findUnique({ where: { id: draftId } });

  if (!draft) {
    return {
      ok: false,
      error: { code: "draft_not_found", message: "草稿不存在" }
    };
  }

  const mdxPath = path.join(POSTS_DIR, `${draft.slug}.mdx`);
  const exists = await slugExistsAsMdx(draft.slug);
  if (!exists) {
    return {
      ok: false,
      error: { code: "mdx_not_found", message: "MDX 文件不存在，请先发布" }
    };
  }

  const mdxContent = generateMdxContent({
    title: draft.title,
    excerpt: draft.excerpt,
    content: draft.content,
    tags: draft.tags,
    category: draft.category
  });

  try {
    await fs.writeFile(mdxPath, mdxContent, "utf-8");
  } catch {
    return {
      ok: false,
      error: { code: "write_failed", message: "更新 MDX 文件失败" }
    };
  }

  return { ok: true, slug: draft.slug, mdxPath };
}

export async function unpublishDraft(
  prisma: PrismaClient,
  draftId: string
): Promise<UnpublishResult> {
  const draft = await prisma.draft.findUnique({ where: { id: draftId } });

  if (!draft) {
    return {
      ok: false,
      error: { code: "draft_not_found", message: "草稿不存在" }
    };
  }

  const mdxPath = path.join(POSTS_DIR, `${draft.slug}.mdx`);
  const exists = await slugExistsAsMdx(draft.slug);
  if (!exists) {
    return {
      ok: false,
      error: { code: "mdx_not_found", message: "对应的 MDX 文件不存在，无需取消发布" }
    };
  }

  try {
    await fs.unlink(mdxPath);
  } catch {
    return {
      ok: false,
      error: { code: "delete_failed", message: "删除 MDX 文件失败" }
    };
  }

  await prisma.draft.update({
    where: { id: draftId },
    data: { status: DraftStatus.DRAFT }
  });

  return { ok: true };
}

function escapeYaml(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}
