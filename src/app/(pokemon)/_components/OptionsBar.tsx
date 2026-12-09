"use client";
import { ButtonGroup } from "@/components/ui/ButtonGroup";
import { CnButton } from "@/components/ui/CnButton";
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
    <nav>
      <ButtonGroup className="grid w-full grid-cols-6 border-2 border-fg bg-panel ring-4 ring-primary-accent">
        <CnButton
          className="border-r-2 border-fg py-1"
          aria-label="how to play link"
        >
          <Link href="/how-to-play">
            <CircleQuestionMark className="mx-auto size-6" />
          </Link>
        </CnButton>

        <CnButton className="border-r-2 border-fg py-1" aria-label="about link">
          <Link href="/about">
            <CircleExclamationPoint className="mx-auto size-6" />
          </Link>
        </CnButton>
        <CnButton className="border-r-2 border-fg py-1" aria-label="stats link">
          <Link href="/stats">
            <ChartNoAxesColumnIncreasing className="mx-auto size-6" />
          </Link>
        </CnButton>
        <CnButton
          className="border-r-2 border-fg py-1"
          aria-label="archive link"
        >
          <Link href="/archive">
            <CalendarDays className="mx-auto size-6" />
          </Link>
        </CnButton>
        <CnButton
          className="border-r-2 border-fg py-1"
          aria-label="support link"
        >
          <Link href="/support">
            <Heart className="mx-auto size-6" />
          </Link>
        </CnButton>

        <CnButton className="py-1" aria-label="settings link">
          <Link href="/settings">
            <Settings className="mx-auto size-6 transition-transform hover:-rotate-45" />
          </Link>
        </CnButton>
      </ButtonGroup>
    </nav>
  );
}
