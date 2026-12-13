"use client";

import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format, parse } from "date-fns";
import { useAtomValue } from "jotai";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { DailyMode } from "@/app/generated/prisma/enums";
import { todayAtom } from "@/atoms/DailyAtoms";
import { dailyAtomsByMode } from "@/atoms/GameAtoms";
import { CnButton } from "@/components/ui/CnButton";
import { Separator } from "@/components/ui/Separator";
import { DATE_FORMAT } from "@/helpers/Date";
import {
  DAILY_MODE_LABELS,
  isDailyMode,
  useGameMode,
} from "@/hooks/useGameMode";

type NavArrowButtonProps = {
  href: Route | null;
  label: string;
  icon: ReactNode;
};

function NavArrowButton({ href, label, icon }: NavArrowButtonProps) {
  if (href === null) {
    return (
      <CnButton variant="ghost" size="icon-sm" disabled aria-label={label}>
        {icon}
      </CnButton>
    );
  }

  return (
    <CnButton
      variant="ghost"
      size="icon-lg"
      nativeButton={false}
      aria-label={label}
      render={<Link href={href} />}
    >
      {icon}
    </CnButton>
  );
}

type ArchiveNavTarget = {
  prevDay: number | null;
  nextPuzzle: { day: number; date: string } | null;
};

/**
 * Resolves previous/next archive routes for a daily puzzle, linking the next
 * puzzle to `/${mode}` when it falls on `today`.
 */
export function getArchiveNavHrefs(
  daily: ArchiveNavTarget,
  mode: DailyMode,
  today: string | null,
): { prevHref: Route | null; nextHref: Route | null } {
  const prevHref =
    daily.prevDay !== null ? (`/${mode}/${daily.prevDay}` as Route) : null;

  const nextHref =
    daily.nextPuzzle === null
      ? null
      : daily.nextPuzzle.date === today
        ? (`/${mode}` as Route)
        : (`/${mode}/${daily.nextPuzzle.day}` as Route);

  return { prevHref, nextHref };
}

function DailyArchiveNav({ mode }: { mode: DailyMode }) {
  const daily = useAtomValue(dailyAtomsByMode[mode]);
  const today = useAtomValue(todayAtom);
  const params = useParams<{ day?: string }>();

  if (!daily) return null;
  if (params.day !== undefined && daily.puzzle.day !== Number(params.day)) {
    return null;
  }

  const formattedDate = format(
    parse(daily.puzzle.date, DATE_FORMAT, new Date()),
    "MMM. d, yyyy",
  );

  const { prevHref, nextHref } = getArchiveNavHrefs(daily, mode, today);

  return (
    <div className="flex items-center gap-1">
      <NavArrowButton
        href={prevHref}
        label="Previous archive puzzle"
        icon={<ChevronLeft className="size-10 stroke-white text-purple-500" />}
      />
      <div className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-panel px-2 py-1.5 font-pokemon-ds text-2xl font-medium">
        <span>
          {DAILY_MODE_LABELS[mode]} #{daily.puzzle.day}
        </span>
        <Separator orientation="vertical" className="h-4 self-center" />
        <span className="text-muted-foreground">{formattedDate}</span>
      </div>
      <NavArrowButton
        href={nextHref}
        label="Next archive puzzle"
        icon={<ChevronRight className="size-10 stroke-white text-purple-500" />}
      />
    </div>
  );
}

export default function ArchiveNav() {
  const { mode } = useGameMode();
  if (!isDailyMode(mode)) return null;

  return <DailyArchiveNav mode={mode} />;
}
