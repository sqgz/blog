import type { APIRoute } from "astro";
import { createJsonResponse } from "@/server/api";
import { sha256 } from "@/server/auth";
import { deleteSession } from "@/server/auth-repository";
import { getPrisma } from "@/server/db";

export const prerender = false;

export const POST: APIRoute = async ({ cookies }) => {
  const rawToken = cookies.get("session_token")?.value;
  if (rawToken) {
    const tokenHash = sha256(rawToken);
    await deleteSession(getPrisma(), tokenHash);
  }

  cookies.delete("session_token", { path: "/" });
  return createJsonResponse({ ok: true });
};
