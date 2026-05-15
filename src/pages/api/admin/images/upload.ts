import type { APIRoute } from "astro";
import { createApiError, createJsonResponse } from "@/server/api";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

export const prerender = false;

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/svg+xml",
]);

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

function safeName(original: string): string {
  const ext = original.replace(/^.*\./, "").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
  const id = randomBytes(4).toString("hex");
  const base = original
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9一-鿿_-]/g, "-")
    .slice(0, 40);
  return `${Date.now()}-${id}-${base}.${ext}`;
}

const DIST_IMAGES = join(process.cwd(), "dist", "client", "images");
const PUBLIC_IMAGES = join(process.cwd(), "public", "images");

export const POST: APIRoute = async ({ request }) => {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return createApiError(400, "invalid_form", "无法解析表单数据");
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return createApiError(400, "no_file", "未选择文件");
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return createApiError(400, "invalid_type", `不支持的文件类型: ${file.type}，仅支持 PNG/JPEG/GIF/WebP/SVG`);
  }

  if (file.size > MAX_SIZE) {
    return createApiError(400, "too_large", `文件过大: ${(file.size / 1024 / 1024).toFixed(1)}MB，限制 10MB`);
  }

  const filename = safeName(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await mkdir(DIST_IMAGES, { recursive: true });
    await mkdir(PUBLIC_IMAGES, { recursive: true });
    await Promise.all([
      writeFile(join(DIST_IMAGES, filename), buffer),
      writeFile(join(PUBLIC_IMAGES, filename), buffer),
    ]);
  } catch (err) {
    console.error("image_write_failed", err);
    return createApiError(500, "write_failed", "文件写入失败");
  }

  const url = `/images/${filename}`;
  const md = `![${file.name}](${url})`;

  return createJsonResponse({ ok: true, url, md, filename }, { status: 201 });
};
