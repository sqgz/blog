import type { APIRoute } from "astro";
import { createJsonResponse, createApiError } from "@/server/api";
import { generateSessionToken, verifyPassword } from "@/server/auth";
import {
  createAdminUser,
  createSession,
  findUserByEmail,
  getAdminEmail,
  hasAnyAdminUser
} from "@/server/auth-repository";
import { getPrisma } from "@/server/db";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return createApiError(400, "invalid_request", "请求格式错误");
  }

  const { email, password } = body;

  if (!email || !password) {
    return createApiError(400, "missing_fields", "请输入邮箱和密码");
  }

  const prisma = getPrisma();
  const user = await findUserByEmail(prisma, email);

  if (!user) {
    const hasAdmin = await hasAnyAdminUser(prisma);
    const adminEmail = getAdminEmail();

    if (!hasAdmin && email === adminEmail) {
      const newUser = await createAdminUser(prisma, email, password);
      const { rawToken, tokenHash } = generateSessionToken();
      await createSession(prisma, newUser.id, tokenHash);

      cookies.set("session_token", rawToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 7 * 24 * 60 * 60
      });

      return createJsonResponse({ ok: true, redirect: "/admin/posts" });
    }

    return createApiError(401, "invalid_credentials", "邮箱或密码错误");
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return createApiError(401, "invalid_credentials", "邮箱或密码错误");
  }

  const { rawToken, tokenHash } = generateSessionToken();
  await createSession(prisma, user.id, tokenHash);

  cookies.set("session_token", rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 7 * 24 * 60 * 60
  });

  return createJsonResponse({ ok: true, redirect: "/admin/posts" });
};
