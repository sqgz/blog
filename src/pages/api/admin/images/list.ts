import type { APIRoute } from "astro";
import { createJsonResponse } from "@/server/api";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

export const prerender = false;

const DIST_IMAGES = join(process.cwd(), "dist", "client", "images");

interface ImageEntry {
  name: string;
  url: string;
  md: string;
  size: number;
  mtime: number;
}

export const GET: APIRoute = async () => {
  let filenames: string[];
  try {
    filenames = await readdir(DIST_IMAGES);
  } catch {
    return createJsonResponse({ ok: true, images: [] });
  }

  const images: ImageEntry[] = [];
  for (const name of filenames) {
    if (name.startsWith(".")) continue;
    try {
      const s = await stat(join(DIST_IMAGES, name));
      if (!s.isFile()) continue;
      const url = `/images/${name}`;
      images.push({
        name,
        url,
        md: `![${name}](${url})`,
        size: s.size,
        mtime: s.mtimeMs,
      });
    } catch {
      // skip unreadable
    }
  }

  images.sort((a, b) => b.mtime - a.mtime);

  return createJsonResponse({ ok: true, images });
};
