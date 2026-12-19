import { Suspense } from "react";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import { Skeleton } from "@/components/ui/Skeleton";

function PokemonLoading() {
  return <Skeleton className="h-48" />;
}

export const Route = createFileRoute("/_pokemon")({
  pendingComponent: PokemonLoading,
  component: PokemonLayout,
});

function PokemonLayout() {
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<PokemonLoading />}>
        <Outlet />
      </Suspense>
    </div>
  );
}
