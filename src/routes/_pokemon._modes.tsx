import { Suspense } from "react";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import ModeSwitch from "@/features/game/ModeSwitch";
import ArchiveNav from "@/features/game/ArchiveNav";
import OptionsBar from "@/features/game/OptionsBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { modesSearchSchema } from "@/lib/searchSchemas";

function OptionsBarFallback() {
  return (
    <div className="grid w-full grid-cols-6 gap-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-9.5 rounded-md" />
      ))}
    </div>
  );
}

export const Route = createFileRoute("/_pokemon/_modes")({
  validateSearch: modesSearchSchema,
  component: ModesLayout,
});

function ModesLayout() {
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<OptionsBarFallback />}>
        <OptionsBar />
      </Suspense>
      <ModeSwitch />
      <ArchiveNav />
      <Outlet />
    </div>
  );
}
