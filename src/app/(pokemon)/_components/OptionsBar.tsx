"use client";
import { buttonVariants } from "@/components/ui/Button";
import {
  CircleQuestionMark,
  CircleExclamationPoint,
  ChartNoAxesColumnIncreasing,
  CalendarDays,
  Heart,
  Settings,
} from "lucide-react";
import Link from "next/link";

export default function OptionsBar() {
  return (
    <nav className="grid w-full grid-cols-6 gap-3">
      <Link
        href="/how-to-play"
        className={buttonVariants({ variant: "menu", size: "square" })}
        aria-label="how to play link"
      >
        <CircleQuestionMark className="mx-auto size-6" />
      </Link>
      <Link
        href="/about"
        className={buttonVariants({ variant: "menu", size: "square" })}
        aria-label="about link"
      >
        <CircleExclamationPoint className="mx-auto size-6" />
      </Link>
      <Link
        href="/stats"
        className={buttonVariants({ variant: "menu", size: "square" })}
        aria-label="stats link"
      >
        <ChartNoAxesColumnIncreasing className="mx-auto size-6" />
      </Link>
      <Link
        href="/archive"
        className={buttonVariants({ variant: "menu", size: "square" })}
        aria-label="archive link"
      >
        <CalendarDays className="mx-auto size-6" />
      </Link>
      <Link
        href="/support"
        className={buttonVariants({ variant: "menu", size: "square" })}
        aria-label="support link"
      >
        <Heart className="mx-auto size-6" />
      </Link>
      <Link
        href="/settings"
        className={buttonVariants({ variant: "menu", size: "square" })}
        aria-label="settings link"
      >
        <Settings className="mx-auto size-6 transition-transform hover:-rotate-45" />
      </Link>
    </nav>
  );
}
