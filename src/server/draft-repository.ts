import type { PrismaClient } from "@/generated/prisma/client";
import { DraftStatus } from "@/generated/prisma/enums";
import type { DraftInput } from "./drafts";

export async function listDrafts(prisma: PrismaClient) {
  return prisma.draft.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      status: true,
      updatedAt: true,
      createdAt: true
    }
  });
}

export async function getDraftById(prisma: PrismaClient, id: string) {
  return prisma.draft.findUnique({
    where: { id }
  });
}

export async function createDraft(prisma: PrismaClient, input: DraftInput, authorId: string) {
  return prisma.draft.create({
    data: {
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      content: input.content,
      tags: input.tags ?? "",
      category: input.category ?? "未分类",
      status: input.status as DraftStatus,
      authorId: authorId
    }
  });
}

export async function updateDraft(prisma: PrismaClient, id: string, input: DraftInput) {
  return prisma.draft.update({
    where: { id },
    data: {
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      content: input.content,
      tags: input.tags ?? "",
      category: input.category ?? "未分类",
      status: input.status as DraftStatus
    }
  });
}

export async function deleteDraft(prisma: PrismaClient, id: string) {
  return prisma.draft.delete({ where: { id } });
}

export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}
