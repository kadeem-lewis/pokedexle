import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type EnvWithDatabase = CloudflareEnv & {
  DATABASE_URL?: string;
};

/**
 * Create a request-scoped Prisma client so pg connections are not shared
 * across isolated Cloudflare Worker request contexts.
 */
export function getPrisma(): PrismaClient {
  let connectionString = process.env.DATABASE_URL;
  try {
    const { env } = getCloudflareContext();
    const dbUrl = (env as EnvWithDatabase).DATABASE_URL;
    if (dbUrl) {
      connectionString = dbUrl;
    }
  } catch {
    // Outside Cloudflare request context (e.g., local scripts / next dev fallback).
  }

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  const adapter = new PrismaPg({
    connectionString,
    max: 1,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query"] : ["error"],
  });
}
