import { Link, createRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import * as Sentry from "@sentry/tanstackstart-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { routeTree } from "./routeTree.gen";

function DefaultErrorComponent({ error }: { error: unknown }) {
  if (!import.meta.env.SSR) {
    Sentry.captureException(error);
  }
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <h2 className="font-pokemon-ds text-3xl uppercase">Something broke!</h2>
      <Link to="/" className="underline">
        Go home
      </Link>
    </div>
  );
}

function DefaultNotFoundComponent() {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <h2 className="font-pokemon-ds text-3xl uppercase">Page not found</h2>
      <Link to="/" className="underline">
        Go home
      </Link>
    </div>
  );
}

function DefaultPendingComponent() {
  return <Skeleton className="h-48" />;
}

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000 } },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPendingComponent: DefaultPendingComponent,
    defaultErrorComponent: DefaultErrorComponent,
    defaultNotFoundComponent: DefaultNotFoundComponent,
  });

  if (!router.isServer) {
    Sentry.init({
      dsn: "https://7f3938ab26e510808e8182f3aa25c0c7@o4506349855244288.ingest.us.sentry.io/4507005056581632",
      enabled: import.meta.env.PROD,
      tracesSampleRate: import.meta.env.DEV ? 1.0 : 0.1,
      integrations: [Sentry.tanstackRouterBrowserTracingIntegration(router)],
    });
  }

  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
