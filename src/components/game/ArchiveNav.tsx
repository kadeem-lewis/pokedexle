import type { ReactNode } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { format, parse } from "date-fns";
import { useAtomValue } from "jotai";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { DailyMode } from "@/generated/prisma/enums";
import { todayAtom } from "@/atoms/DailyAtoms";
import { dailyAtomsByMode } from "@/atoms/GameAtoms";
import { CnButton } from "@/components/ui/CnButton";
import { Separator } from "@/components/ui/Separator";
import { DATE_FORMAT } from "@/utils/Date";
import { DAILY_MODE_LABELS, isDailyMode, useGameMode } from "@/hooks/useGameMode";

type ArchiveNavLinkTarget =
  | { to: "/classic" | "/whosthatpokemon" }
  | { to: "/classic/$day" | "/whosthatpokemon/$day"; params: { day: string } };

type NavArrowButtonProps = {
  target: ArchiveNavLinkTarget | null;
  label: string;
  icon: ReactNode;
};

function ArchiveNavLink({ target }: { target: ArchiveNavLinkTarget }) {
  if ("params" in target) {
    return <Link to={target.to} params={target.params} />;
  }

  return <Link to={target.to} />;
}

function NavArrowButton({ target, label, icon }: NavArrowButtonProps) {
  if (target === null) {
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
      render={<ArchiveNavLink target={target} />}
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
 * Resolves previous/next archive link targets for a daily puzzle, linking the next
 * puzzle to `/${mode}` when it falls on `today`.
 */
export function getArchiveNavHrefs(
  daily: ArchiveNavTarget,
  mode: DailyMode,
  today: string | null,
): { prev: ArchiveNavLinkTarget | null; next: ArchiveNavLinkTarget | null } {
  const dayRoute = mode === "classic" ? "/classic/$day" : "/whosthatpokemon/$day";
  const todayRoute = mode === "classic" ? "/classic" : "/whosthatpokemon";

  const prev: ArchiveNavLinkTarget | null =
    daily.prevDay !== null ? { to: dayRoute, params: { day: String(daily.prevDay) } } : null;

  const next: ArchiveNavLinkTarget | null =
    daily.nextPuzzle === null
      ? null
      : daily.nextPuzzle.date === today
        ? { to: todayRoute }
        : { to: dayRoute, params: { day: String(daily.nextPuzzle.day) } };

  return { prev, next };
}

function DailyArchiveNav({ mode }: { mode: DailyMode }) {
  const daily = useAtomValue(dailyAtomsByMode[mode]);
  const today = useAtomValue(todayAtom);
  const params = useParams({ strict: false });

  if (!daily) return null;
  if (params.day !== undefined && daily.puzzle.day !== Number(params.day)) {
    return null;
  }

  const formattedDate = format(parse(daily.puzzle.date, DATE_FORMAT, new Date()), "MMM. d, yyyy");

  const { prev, next } = getArchiveNavHrefs(daily, mode, today);

  return (
    <div className="flex items-center gap-1">
      <NavArrowButton
        target={prev}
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
        target={next}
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
