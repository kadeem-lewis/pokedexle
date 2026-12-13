import openNextWorker, {
  BucketCachePurge,
  DOQueueHandler,
  DOShardedTagCache,
} from "../.open-next/worker.js";

type WorkerEnv = CloudflareEnv & {
  CRON_SECRET?: string;
};

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache };

const worker = {
  async fetch(
    request: Request,
    env: WorkerEnv,
    ctx: ExecutionContext,
  ): Promise<Response> {
    return openNextWorker.fetch(request, env, ctx);
  },

  async scheduled(
    controller: ScheduledController,
    env: WorkerEnv,
    ctx: ExecutionContext,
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

    const response = await openNextWorker.fetch(request, env, ctx);
    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `Scheduled daily creation failed (${response.status}): ${body}`,
      );
    }
  },
} satisfies ExportedHandler<WorkerEnv>;

export default worker;
