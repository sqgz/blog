import type { APIRoute } from "astro";
import { publishDraft } from "@/server/publish";
import { getPrisma } from "@/server/db";
import { createJsonResponse, createApiError } from "@/server/api";
import { spawn } from "node:child_process";

export const prerender = false;

export const POST: APIRoute = async ({ params }) => {
  const result = await publishDraft(getPrisma(), params.id ?? "");

  if (!result.ok) {
    const status =
      result.error.code === "draft_not_found" ? 404
      : result.error.code === "slug_collision" ? 409
      : 400;
    return createApiError(status, result.error.code, result.error.message);
  }

  // In production, trigger a full rebuild to include the new MDX in the content manifest
  if (!import.meta.env.DEV) {
    setTimeout(() => {
      const child = spawn("bash", ["-c", "cd /opt/blog && rm -f node_modules/.astro/data-store.json && npm run build && pm2 restart blog"], {
        detached: true,
        stdio: "ignore",
      });
      child.unref();
    }, 500);
  }

  return createJsonResponse(
    {
      ok: true,
      slug: result.slug,
      mdxPath: result.mdxPath,
      message: "发表成功，正在部署中，约 10 秒后可见"
    },
    { status: 200 }
  );
};
