declare module "*/.open-next/worker.js" {
  export const DOQueueHandler: DurableObjectNamespace;
  export const DOShardedTagCache: DurableObjectNamespace;
  export const BucketCachePurge: DurableObjectNamespace;

  const worker: {
    fetch(
      request: Request,
      env: CloudflareEnv,
      ctx: ExecutionContext,
    ): Promise<Response>;
  };
  export default worker;
}
