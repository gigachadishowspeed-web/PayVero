import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./db/schema";

export type WorkerBindings = {
  ASSETS?: Fetcher;
  DB: D1Database;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
};

export function createAuth(env: WorkerBindings, requestUrl: string) {
  const origin = new URL(requestUrl).origin;
  const baseURL = env.BETTER_AUTH_URL || origin;
  const trustedOrigins = Array.from(
    new Set([origin, ...(env.BETTER_AUTH_URL ? [env.BETTER_AUTH_URL] : [])]),
  );

  const db = drizzle(env.DB, { schema });

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema,
    }),
    baseURL,
    trustedOrigins,
    secret: env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
  });
}
