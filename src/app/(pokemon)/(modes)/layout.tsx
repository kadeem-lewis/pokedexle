import React, { Suspense } from "react";
import ModeSwitch from "../_components/ModeSwitch";
import ArchiveNav from "../_components/ArchiveNav";
import { Skeleton } from "@/components/ui/Skeleton";
import OptionsBar from "../_components/OptionsBar";

type ModesLayoutProps = {
  children: React.ReactNode;
};

function OptionsBarFallback() {
  return (
    <div className="grid w-full grid-cols-6 gap-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-9.5 rounded-md" />
      ))}
    </div>
  );
}

export default function ModesLayout({ children }: ModesLayoutProps) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<OptionsBarFallback />}>
        <OptionsBar />
      </Suspense>
      <ModeSwitch />
      <ArchiveNav />
      {children}
    </div>
  );
}
