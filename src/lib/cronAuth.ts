import { createServerOnlyFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

type EnvWithCron = CloudflareEnv & {
  CRON_SECRET?: string;
};

/**
 * Resolve `CRON_SECRET` from Cloudflare Worker bindings or Node `process.env`.
 */
export function getCronSecret(): string | undefined {
  const secret = (env as EnvWithCron).CRON_SECRET;
  if (secret) return secret;
  return process.env.CRON_SECRET;
}

/**
 * Check whether an incoming request carries the expected `Bearer <CRON_SECRET>` header.
 */
export const isAuthorizedCronRequest = createServerOnlyFn((request: Request): boolean => {
  const cronSecret = getCronSecret();
  const authHeader = request.headers.get("authorization");
  return Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
});
