import * as Sentry from "@sentry/cloudflare";
import serverEntry from "@tanstack/react-start/server-entry";

type WorkerEnv = CloudflareEnv & {
  CRON_SECRET?: string;
};

const worker = {
  async fetch(
    request: Request,
    _env: WorkerEnv,
    _ctx: ExecutionContext,
  ): Promise<Response> {
    return serverEntry.fetch(request);
  },

  async scheduled(
    controller: ScheduledController,
    env: WorkerEnv,
    _ctx: ExecutionContext,
  ): Promise<void> {
    if (!env.CRON_SECRET) {
      console.error(
        JSON.stringify({
          message: "CRON_SECRET is not configured; skipping scheduled daily",
          cron: controller.cron,
        }),
      );
      return;
    }

    const request = new Request("https://pokedexle.internal/api/daily", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${env.CRON_SECRET}`,
      },
    });

    const response = await serverEntry.fetch(request);
    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `Scheduled daily creation failed (${response.status}): ${body}`,
      );
    }
  },
} satisfies ExportedHandler<WorkerEnv>;

export default Sentry.withSentry(
  () => ({
    dsn: "https://7f3938ab26e510808e8182f3aa25c0c7@o4506349855244288.ingest.us.sentry.io/4507005056581632",
    enabled: import.meta.env.PROD,
    tracesSampleRate: import.meta.env.DEV ? 1.0 : 0.1,
  }),
  worker,
);
