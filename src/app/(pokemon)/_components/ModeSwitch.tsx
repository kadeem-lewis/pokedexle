"use client";
import { Route } from "next";
import Link from "next/link";
import { cn } from "tailwind-variants";
import { useGameMode } from "@/hooks/useGameMode";

export default function ModeSwitch() {
  const { isUnlimited, gameType } = useGameMode();

  const tabs = [
    {
      label: "Daily",
      href: `/${gameType}`,
      isActive: !isUnlimited,
    },
    {
      label: "Unlimited",
      href: `/${gameType}/unlimited`,
      isActive: isUnlimited,
    },
  ];

  return (
    <div className="flex justify-center gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          className={cn(
            tab.isActive ? "brightness-110" : "brightness-75",
            "inline-flex items-center justify-center border-2 border-white px-px py-0.5 font-pokemon-ds text-white uppercase outline outline-black transition-colors focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
            "bg-yellow-500 hover:brightness-110",
          )}
          href={tab.href as Route}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
