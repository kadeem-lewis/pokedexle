import { Outlet, createFileRoute } from "@tanstack/react-router";
import ModeSwitch from "@/features/game/ModeSwitch";
import ArchiveNav from "@/features/game/ArchiveNav";
import OptionsBar from "@/features/game/OptionsBar";
import { modesSearchSchema } from "@/lib/searchSchemas";

export const Route = createFileRoute("/_modes")({
  validateSearch: modesSearchSchema,
  component: ModesLayout,
});

function ModesLayout() {
  return (
    <div className="flex flex-col gap-4">
      <OptionsBar />
      <ModeSwitch />
      <ArchiveNav />
      <Outlet />
    </div>
  );
}
