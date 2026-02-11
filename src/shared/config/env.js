import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  POSTGRESQL_DB: z.string().min(1),
  POSTGRESQL_USER: z.string().min(1),
  POSTGRESQL_PASS: z.string().min(1),
  ACCESS_TOKEN_SECRET: z.string().min(1),
  REFRESH_TOKEN_SECRET: z.string().min(1),
  PORT: z.coerce.number().int().positive().optional().default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).optional().default("development"),
  MORGAN_LOG: z.string().min(1).optional().default("dev"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}

export const config = parsed.data;
