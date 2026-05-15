import type { PrismaClient } from "@/generated/prisma/client";
import type { CommentStatus } from "@/generated/prisma/enums";
import { sha256 } from "./auth";

export type CommentInput = {
  postSlug: string;
  authorName: string;
  authorEmail?: string;
  content: string;
  ipHash?: string;
  userAgentHash?: string;
};

export type CommentOutput = {
  id: string;
  postSlug: string;
  authorName: string;
  content: string;
  status: string;
  createdAt: string;
};

type CommentFieldErrors = Partial<Record<keyof CommentInput, string>>;

export function validateCommentInput(input: unknown): CommentInput | { errors: CommentFieldErrors } {
  const errors: CommentFieldErrors = {};

  if (typeof input !== "object" || input === null) {
    return { errors: { authorName: "请求格式错误" } };
  }

  const data = input as Record<string, unknown>;

  const authorName = typeof data.authorName === "string" ? data.authorName.trim() : "";
  if (!authorName || authorName.length > 100) {
    errors.authorName = authorName ? "昵称不能超过 100 个字符" : "昵称不能为空";
  }

  let authorEmail: string | undefined;
  if (data.authorEmail !== undefined && data.authorEmail !== null && data.authorEmail !== "") {
    if (typeof data.authorEmail !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.authorEmail)) {
      errors.authorEmail = "邮箱格式不正确";
    } else {
      authorEmail = sha256(data.authorEmail.trim().toLowerCase());
    }
  }

  const content = typeof data.content === "string" ? data.content.trim() : "";
  if (!content || content.length > 5000) {
    errors.content = content ? "评论内容不能超过 5000 个字符" : "评论内容不能为空";
  }

  const postSlug = typeof data.postSlug === "string" ? data.postSlug.trim() : "";
  if (!postSlug) {
    errors.postSlug = "文章标识不能为空";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    postSlug,
    authorName,
    authorEmail,
    content,
    ipHash: typeof data.ipHash === "string" ? data.ipHash : undefined,
    userAgentHash: typeof data.userAgentHash === "string" ? data.userAgentHash : undefined
  };
}

export async function createComment(
  prisma: PrismaClient,
  input: CommentInput
): Promise<CommentOutput> {
  const comment = await prisma.comment.create({
    data: {
      postSlug: input.postSlug,
      authorName: input.authorName,
      authorEmailHash: input.authorEmail,
      content: input.content,
      status: "PENDING",
      ipHash: input.ipHash,
      userAgentHash: input.userAgentHash
    }
  });

  return toCommentOutput(comment);
}

export async function listComments(
  prisma: PrismaClient,
  postSlug: string
): Promise<CommentOutput[]> {
  const comments = await prisma.comment.findMany({
    where: { postSlug, status: "APPROVED" },
    orderBy: { createdAt: "desc" }
  });

  return comments.map(toCommentOutput);
}

export async function listCommentsAdmin(
  prisma: PrismaClient,
  status?: CommentStatus
): Promise<CommentOutput[]> {
  const comments = await prisma.comment.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" }
  });

  return comments.map(toCommentOutput);
}

export async function updateCommentStatus(
  prisma: PrismaClient,
  commentId: string,
  status: "APPROVED" | "REJECTED",
  reviewedById: string
): Promise<CommentOutput> {
  const comment = await prisma.comment.update({
    where: { id: commentId },
    data: {
      status,
      reviewedById,
      reviewedAt: new Date()
    }
  });

  return toCommentOutput(comment);
}

export async function deleteComment(prisma: PrismaClient, commentId: string): Promise<boolean> {
  try {
    await prisma.comment.delete({ where: { id: commentId } });
    return true;
  } catch {
    return false;
  }
}

export async function deleteCommentsBySlug(prisma: PrismaClient, postSlug: string): Promise<number> {
  const result = await prisma.comment.deleteMany({ where: { postSlug } });
  return result.count;
}

export async function deletePostViews(prisma: PrismaClient, postSlug: string): Promise<void> {
  await prisma.postView.deleteMany({ where: { postSlug } });
}

function toCommentOutput(comment: {
  id: string;
  postSlug: string;
  authorName: string;
  content: string;
  status: string;
  createdAt: Date;
}): CommentOutput {
  return {
    id: comment.id,
    postSlug: comment.postSlug,
    authorName: comment.authorName,
    content: comment.content,
    status: comment.status,
    createdAt: comment.createdAt.toISOString()
  };
}
