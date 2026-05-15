import type { APIRoute } from "astro";
import { createJsonResponse, createApiError } from "@/server/api";
import { deleteComment, updateCommentStatus } from "@/server/comments";
import { getPrisma } from "@/server/db";

export const prerender = false;

export const PUT: APIRoute = async ({ params, request, locals }) => {
  const id = params.id ?? "";
  if (!id) {
    return createApiError(400, "missing_id", "缺少评论 ID");
  }

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return createApiError(400, "invalid_request", "请求格式错误");
  }

  if (body.status !== "APPROVED" && body.status !== "REJECTED") {
    return createApiError(400, "invalid_status", "状态值无效，应为 APPROVED 或 REJECTED");
  }

  if (!locals.user) {
    return createApiError(401, "unauthorized", "未登录");
  }

  const comment = await updateCommentStatus(getPrisma(), id, body.status, locals.user.id);
  return createJsonResponse({ ok: true, comment });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = params.id ?? "";
  if (!id) {
    return createApiError(400, "missing_id", "缺少评论 ID");
  }

  const ok = await deleteComment(getPrisma(), id);
  if (!ok) {
    return createApiError(404, "comment_not_found", "评论不存在");
  }

  return createJsonResponse({ ok: true });
};
