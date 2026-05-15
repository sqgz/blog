import type { PrismaClient } from "@/generated/prisma/client";
import { hashPassword } from "./auth";
import { readServerEnv } from "./env";

export async function findUserByEmail(prisma: PrismaClient, email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function createAdminUser(prisma: PrismaClient, email: string, password: string) {
  const passwordHash = await hashPassword(password);
  return prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "ADMIN"
    }
  });
}

export async function createSession(prisma: PrismaClient, userId: string, tokenHash: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt
    }
  });
}

export async function findSessionByTokenHash(prisma: PrismaClient, tokenHash: string) {
  return prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true }
  });
}

export async function deleteSession(prisma: PrismaClient, tokenHash: string) {
  await prisma.session.deleteMany({ where: { tokenHash } });
}

export async function deleteExpiredSessions(prisma: PrismaClient) {
  const result = await prisma.session.deleteMany({
    where: { expiresAt: { lt: new Date() } }
  });
  return result.count;
}

export async function hasAnyAdminUser(prisma: PrismaClient) {
  const count = await prisma.user.count({ where: { role: "ADMIN" } });
  return count > 0;
}

export function getAdminEmail(): string {
  return readServerEnv(process.env).ADMIN_EMAIL;
}
