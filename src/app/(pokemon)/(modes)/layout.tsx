import React from "react";
import ModeSwitch from "../_components/ModeSwitch";
import ArchiveNav from "../_components/ArchiveNav";

type ModesLayoutProps = {
  children: React.ReactNode;
};

export default function ModesLayout({ children }: ModesLayoutProps) {
  return (
    <div className="flex flex-col gap-4">
      <ModeSwitch />
      <ArchiveNav />
      {children}
    </div>
  );
}
