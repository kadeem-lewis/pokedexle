import { Outlet, createFileRoute } from "@tanstack/react-router";
import ModeSwitch from "@/components/game/ModeSwitch";
import ArchiveNav from "@/components/game/ArchiveNav";
import OptionsBar from "@/components/game/OptionsBar";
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
