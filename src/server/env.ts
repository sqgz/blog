import "dotenv/config";
import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().refine(isPostgresConnectionUrl, {
    message: "DATABASE_URL must be a valid PostgreSQL connection URL"
  }),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  ADMIN_EMAIL: z.email("ADMIN_EMAIL must be a valid email address"),
  SITE_URL: z.url("SITE_URL must be a valid URL")
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function readServerEnv(env: NodeJS.ProcessEnv): ServerEnv {
  const result = serverEnvSchema.safeParse(env);

  if (result.success) {
    return result.data;
  }

  const issues = result.error.issues.map((issue) => issue.message).join("; ");
  throw new Error(`Invalid server environment: ${issues}`);
}

function isPostgresConnectionUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "postgresql:" ||
      url.protocol === "postgres:" ||
      url.protocol === "prisma+postgres:"
    );
  } catch {
    return false;
  }
}
