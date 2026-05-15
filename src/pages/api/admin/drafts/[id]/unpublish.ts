import type { APIRoute } from "astro";
import { unpublishDraft } from "@/server/publish";
import { getPrisma } from "@/server/db";
import { createJsonResponse, createApiError } from "@/server/api";
import { spawn } from "node:child_process";

export const prerender = false;

export const POST: APIRoute = async ({ params }) => {
  const result = await unpublishDraft(getPrisma(), params.id ?? "");

  if (!result.ok) {
    const status =
      result.error.code === "draft_not_found" ? 404 : 400;
    return createApiError(status, result.error.code, result.error.message);
  }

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
    { ok: true, message: "已取消发布，正在重新部署，约 10 秒后生效" },
    { status: 200 }
  );
};
