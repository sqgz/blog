import type { APIRoute } from "astro";
import { createJsonResponse, createApiError } from "@/server/api";
import { createComment, listComments, validateCommentInput } from "@/server/comments";
import { getPrisma } from "@/server/db";
import { sha256 } from "@/server/auth";
import { checkRateLimit, clearExpiredEntries } from "@/server/rate-limiter";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const postSlug = url.searchParams.get("postSlug");
  if (!postSlug) {
    return createApiError(400, "missing_post_slug", "缺少 postSlug 参数");
  }

  const comments = await listComments(getPrisma(), postSlug);
  return createJsonResponse({ ok: true, comments });
};

export const POST: APIRoute = async ({ request }) => {
  const forwarded = request.headers.get("x-forwarded-for") ?? "unknown";
  const ipHash = sha256(forwarded);
  const uaHash = sha256(request.headers.get("user-agent") ?? "");

  clearExpiredEntries();
  const rateCheck = checkRateLimit(ipHash, 3, 60_000);
  if (!rateCheck.allowed) {
    return createApiError(429, "rate_limited", "评论太频繁，请稍后再试");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return createApiError(400, "invalid_request", "请求格式错误");
  }

  const input = validateCommentInput(body);
  if ("errors" in input) {
    return createJsonResponse({ ok: false, errors: input.errors }, { status: 400 });
  }

  const comment = await createComment(getPrisma(), {
    ...input,
    ipHash,
    userAgentHash: uaHash
  });

  return createJsonResponse({ ok: true, comment }, { status: 201 });
};
