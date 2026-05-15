import type { APIRoute } from "astro";
import { createApiError, createJsonResponse } from "@/server/api";
import { createDraft, isUniqueConstraintError, listDrafts } from "@/server/draft-repository";
import { parseDraftInput } from "@/server/drafts";
import { getPrisma } from "@/server/db";

export const prerender = false;

export const GET: APIRoute = async () => {
  const drafts = await listDrafts(getPrisma());
  return createJsonResponse({ ok: true, drafts });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const isForm = request.headers.get("content-type")?.includes("application/x-www-form-urlencoded");
  const input = parseDraftInput(isForm ? Object.fromEntries(await request.formData()) : await request.json());

  if ("errors" in input) {
    return isForm
      ? redirectToNew(input.errors)
      : createJsonResponse({ ok: false, errors: input.errors }, { status: 400 });
  }

  try {
    const draft = await createDraft(getPrisma(), input, locals.user!.id);
    return isForm
      ? Response.redirect(new URL(`/admin/posts/${draft.id}/edit`, request.url), 303)
      : createJsonResponse({ ok: true, draft }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const errors = { slug: "Slug 已存在，请换一个" };
      return isForm ? redirectToNew(errors) : createJsonResponse({ ok: false, errors }, { status: 409 });
    }

    console.error("draft_create_failed", error);
    return createApiError(500, "draft_create_failed", "草稿创建失败");
  }

  function redirectToNew(errors: Record<string, string>): Response {
    const url = new URL("/admin/posts/new", request.url);
    url.searchParams.set("error", Object.values(errors)[0] ?? "草稿保存失败");
    return Response.redirect(url, 303);
  }
};
