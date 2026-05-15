import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt);

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt.toString("hex")}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const colonIndex = stored.indexOf(":");
  if (colonIndex === -1) {
    return false;
  }

  const saltHex = stored.slice(0, colonIndex);
  const hashHex = stored.slice(colonIndex + 1);

  if (!saltHex || !hashHex) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;

  const storedHash = Buffer.from(hashHex, "hex");
  if (derivedKey.length !== storedHash.length) {
    return false;
  }

  return crypto.timingSafeEqual(derivedKey, storedHash);
}

export function generateSessionToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(rawToken);
  return { rawToken, tokenHash };
}

export function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}
