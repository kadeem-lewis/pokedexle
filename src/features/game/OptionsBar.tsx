import type { ReactNode } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { z } from "zod";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CircleExclamationPoint,
  CircleQuestionMark,
  Heart,
  Settings,
} from "lucide-react";
import { DEFAULT_ARCHIVE_MODE } from "@/atoms/ArchiveAtoms";
import { Button, buttonVariants } from "@/components/ui/Button";
import {
  createDialogHandle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { DIALOG_TITLES } from "@/lib/searchSchemas";
import AboutContent from "./content/AboutContent";
import HowToPlayContent from "./content/HowToPlayContent";
import SettingsContent from "./content/SettingsContent";
import StatsContent from "./content/StatsContent";
import SupportContent from "./content/SupportContent";
import { useGameMode } from "@/hooks/useGameMode";

type OptionDialogPayload = {
  title: string;
  content: ReactNode;
};

const optionsDialogHandle = createDialogHandle<OptionDialogPayload>();
const dialogTitleSchema = z.enum(DIALOG_TITLES);

const DIALOG_ITEMS = [
  {
    title: "rules",
    icon: <CircleQuestionMark className="mx-auto size-6" />,
    content: <HowToPlayContent />,
  },
  {
    title: "about",
    icon: <CircleExclamationPoint className="mx-auto size-6" />,
    content: <AboutContent />,
  },
  {
    title: "stats",
    icon: <ChartNoAxesColumnIncreasing className="mx-auto size-6" />,
    content: <StatsContent />,
  },
  {
    title: "support",
    icon: <Heart className="mx-auto size-6" />,
    content: <SupportContent />,
  },
  {
    title: "settings",
    icon: <Settings className="mx-auto size-6 transition-transform hover:-rotate-45" />,
    content: <SettingsContent />,
  },
] as const;

const routeApi = getRouteApi("/_modes");

export default function OptionsBar() {
  const { gameType } = useGameMode();

  const { dialog } = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  return (
    <>
      <nav className="grid w-full grid-cols-6 gap-3">
        {DIALOG_ITEMS.map((item) => (
          <DialogTrigger
            key={item.title}
            id={item.title}
            handle={optionsDialogHandle}
            payload={{ title: item.title, content: item.content }}
            render={
              <Button
                variant="menu"
                size="square"
                className="cursor-pointer"
                aria-label={item.title}
              />
            }
          >
            {item.icon}
          </DialogTrigger>
        ))}
        <Link
          to="/archive"
          search={{
            mode: gameType ?? DEFAULT_ARCHIVE_MODE,
          }}
          className={buttonVariants({ variant: "menu", size: "square" })}
          aria-label="archive link"
        >
          <CalendarDays className="mx-auto size-6" />
        </Link>
      </nav>

      <Dialog
        handle={optionsDialogHandle}
        open={dialog !== undefined}
        triggerId={dialog ?? null}
        onOpenChange={(open, eventDetails) => {
          if (!open) {
            void navigate({
              to: ".",
              search: (prev) => ({ ...prev, dialog: undefined }),
              replace: true,
            });
            return;
          }

          const parsed = dialogTitleSchema.safeParse(eventDetails.trigger?.id);
          if (parsed.success) {
            void navigate({
              to: ".",
              search: (prev) => ({ ...prev, dialog: parsed.data }),
              replace: true,
            });
          }
        }}
      >
        {({ payload }) => (
          <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
            {payload && (
              <>
                <DialogHeader>
                  <DialogTitle className="font-pokemon-ds text-3xl tracking-wide uppercase">
                    {payload.title}
                  </DialogTitle>
                </DialogHeader>
                {payload.content}
              </>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
