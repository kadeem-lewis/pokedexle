import { PrismaClient } from "@/generated/prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { createServerOnlyFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

/**
 * Create a request-scoped Prisma client bound to the Cloudflare D1 database
 * for the active Worker request context.
 */
export const getPrisma = createServerOnlyFn((): PrismaClient => {
  if (!env.DB) {
    throw new Error("D1 database binding (DB) is not configured");
  }

  const adapter = new PrismaD1(env.DB);

  return new PrismaClient({
    adapter,
    log: import.meta.env.DEV ? ["query"] : ["error"],
  });
});
