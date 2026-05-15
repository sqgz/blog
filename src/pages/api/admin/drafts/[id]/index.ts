import type { APIRoute } from "astro";
import { createApiError, createJsonResponse } from "@/server/api";
import {
  deleteDraft,
  getDraftById,
  isUniqueConstraintError,
  updateDraft
} from "@/server/draft-repository";
import { deleteCommentsBySlug, deletePostViews } from "@/server/comments";
import { parseDraftInput } from "@/server/drafts";
import { getPrisma } from "@/server/db";
import { slugExistsAsMdx } from "@/server/publish";
import { unlink } from "node:fs/promises";
import { join } from "node:path";

export const prerender = false;

const POSTS_DIR = "src/content/posts";

export const GET: APIRoute = async ({ params }) => {
  const draft = await getDraftById(getPrisma(), params.id ?? "");
  if (!draft) {
    return createApiError(404, "draft_not_found", "草稿不存在");
  }

  return createJsonResponse({ ok: true, draft });
};

export const PUT: APIRoute = async ({ request, params }) => {
  return updateFromRequest(request, params.id ?? "");
};

export const POST: APIRoute = async ({ request, params }) => {
  return updateFromRequest(request, params.id ?? "");
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = params.id ?? "";
  const prisma = getPrisma();
  const draft = await getDraftById(prisma, id);
  if (!draft) {
    return createApiError(404, "draft_not_found", "草稿不存在");
  }

  if (await slugExistsAsMdx(draft.slug)) {
    await unlink(join(POSTS_DIR, `${draft.slug}.mdx`)).catch(() => {});
  }

  await deleteCommentsBySlug(prisma, draft.slug);
  await deletePostViews(prisma, draft.slug);
  await deleteDraft(prisma, id);
  return createJsonResponse({ ok: true });
};

async function updateFromRequest(request: Request, id: string): Promise<Response> {
  const isForm = request.headers.get("content-type")?.includes("application/x-www-form-urlencoded");
  const input = parseDraftInput(isForm ? Object.fromEntries(await request.formData()) : await request.json());

  if ("errors" in input) {
    return isForm
      ? redirectBack(request, id, Object.values(input.errors)[0] ?? "草稿保存失败")
      : createJsonResponse({ ok: false, errors: input.errors }, { status: 400 });
  }

  try {
    const draft = await updateDraft(getPrisma(), id, input);
    return isForm
      ? redirectBack(request, draft.id, "saved")
      : createJsonResponse({ ok: true, draft });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const errors = { slug: "Slug 已存在，请换一个" };
      return isForm
        ? redirectBack(request, id, errors.slug)
        : createJsonResponse({ ok: false, errors }, { status: 409 });
    }

    console.error("draft_update_failed", error);
    return createApiError(500, "draft_update_failed", "草稿保存失败");
  }
}

function redirectBack(request: Request, id: string, message: string): Response {
  const url = new URL(`/admin/posts/${id}/edit`, request.url);
  url.searchParams.set(message === "saved" ? "saved" : "error", message);
  return Response.redirect(url, 303);
}
