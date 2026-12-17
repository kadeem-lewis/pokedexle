"use client";

import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CircleExclamationPoint,
  CircleQuestionMark,
  Heart,
  Settings,
} from "lucide-react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { DEFAULT_ARCHIVE_MODE, serializeArchive } from "@/atoms/ArchiveAtoms";
import { Button, buttonVariants } from "@/components/ui/Button";
import {
  createDialogHandle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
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

const dialogQueryParser = parseAsStringLiteral(DIALOG_ITEMS.map((item) => item.title));

export default function OptionsBar() {
  const { gameType } = useGameMode();

  const [dialog, setDialog] = useQueryState("dialog", dialogQueryParser);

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
          href={serializeArchive("/archive", { mode: gameType ?? DEFAULT_ARCHIVE_MODE }) as Route}
          className={buttonVariants({ variant: "menu", size: "square" })}
          aria-label="archive link"
        >
          <CalendarDays className="mx-auto size-6" />
        </Link>
      </nav>

      <Dialog
        handle={optionsDialogHandle}
        open={dialog !== null}
        triggerId={dialog}
        onOpenChange={(open, eventDetails) => {
          if (!open) {
            setDialog(null);
            return;
          }

          const nextDialog = dialogQueryParser.parse(eventDetails.trigger?.id ?? "");
          if (nextDialog) {
            setDialog(nextDialog);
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
