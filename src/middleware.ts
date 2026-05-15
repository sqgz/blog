import { defineMiddleware } from "astro:middleware";
import { getPrisma } from "@/server/db";
import { sha256 } from "@/server/auth";
import { deleteExpiredSessions, findSessionByTokenHash } from "@/server/auth-repository";

export const onRequest = defineMiddleware(async (context, next) => {
  const pathname = context.url.pathname;

  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  if (!isAdminRoute) {
    return next();
  }

  const isLoginPage = pathname === "/admin/portal" || pathname === "/admin/portal/";
  const isAuthApi = pathname.startsWith("/api/auth");
  if (isLoginPage || isAuthApi) {
    return next();
  }

  const rawToken = context.cookies.get("session_token")?.value;

  if (!rawToken) {
    return redirectToLogin(context.url, pathname);
  }

  const tokenHash = sha256(rawToken);
  const session = await findSessionByTokenHash(getPrisma(), tokenHash);

  if (!session) {
    context.cookies.delete("session_token", { path: "/" });
    return redirectToLogin(context.url, pathname);
  }

  if (session.expiresAt <= new Date()) {
    const prisma = getPrisma();
    await prisma.session.delete({ where: { id: session.id } });
    await deleteExpiredSessions(prisma);
    context.cookies.delete("session_token", { path: "/" });
    return redirectToLogin(context.url, pathname);
  }

  context.locals.user = {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role
  };

  return next();
});

function redirectToLogin(url: URL, currentPath: string): Response {
  const loginUrl = new URL("/admin/portal", url);
  loginUrl.searchParams.set("return", currentPath);
  return Response.redirect(loginUrl.toString(), 302);
}
