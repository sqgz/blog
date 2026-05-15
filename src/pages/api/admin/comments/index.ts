import type { APIRoute } from "astro";
import { createJsonResponse } from "@/server/api";
import { listCommentsAdmin } from "@/server/comments";
import { getPrisma } from "@/server/db";
import { CommentStatus } from "@/generated/prisma/enums";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const statusParam = url.searchParams.get("status")?.toUpperCase();

  let status: CommentStatus | undefined;
  if (statusParam && Object.values(CommentStatus).includes(statusParam as CommentStatus)) {
    status = statusParam as CommentStatus;
  }

  const comments = await listCommentsAdmin(getPrisma(), status);
  return createJsonResponse({ ok: true, comments });
};
