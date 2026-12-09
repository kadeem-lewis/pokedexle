"use client";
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
    <nav className="grid grid-cols-6 border-2 border-fg bg-panel ring-4 ring-primary-accent">
      <Link
        href="/how-to-play"
        className="border-r-2 border-fg py-1"
        aria-label="how to play link"
      >
        <CircleQuestionMark className="mx-auto size-6" />
      </Link>

      <Link
        href="/about"
        className="border-r-2 border-fg py-1"
        aria-label="about link"
      >
        <CircleExclamationPoint className="mx-auto size-6" />
      </Link>
      <Link
        href="/stats"
        className="border-r-2 border-fg py-1"
        aria-label="stats link"
      >
        <ChartNoAxesColumnIncreasing className="mx-auto size-6" />
      </Link>
      <Link
        href="/archive"
        className="border-r-2 border-fg py-1"
        aria-label="archive link"
      >
        <CalendarDays className="mx-auto size-6" />
      </Link>
      <Link
        href="/support"
        className="border-r-2 border-fg py-1"
        aria-label="support link"
      >
        <Heart className="mx-auto size-6" />
      </Link>

      <Link href="/settings" className="py-1" aria-label="settings link">
        <Settings className="mx-auto size-6 transition-transform hover:-rotate-45" />
      </Link>
    </nav>
  );
}
