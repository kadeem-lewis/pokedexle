import { NextRequest } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type EnvWithCron = CloudflareEnv & {
  CRON_SECRET?: string;
};

/**
 * Resolve `CRON_SECRET` from Cloudflare Worker bindings or Node `process.env`.
 */
export function getCronSecret(): string | undefined {
  try {
    const { env } = getCloudflareContext();
    const secret = (env as EnvWithCron).CRON_SECRET;
    if (secret) return secret;
  } catch {
    // Outside Cloudflare request context.
  }
  return process.env.CRON_SECRET;
}

/**
 * Check whether an incoming request carries the expected `Bearer <CRON_SECRET>` header.
 */
export function isAuthorizedCronRequest(request: NextRequest): boolean {
  const cronSecret = getCronSecret();
  const authHeader = request.headers.get("authorization");
  return Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
}
