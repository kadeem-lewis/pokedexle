import React from "react";
import ModeSwitch from "../_components/ModeSwitch";
import ArchiveNav from "../_components/ArchiveNav";
import DailyCommunityStats from "../_components/DailyCommunityStats";
import Attempts from "../_components/Attempts";
import GameWrapper from "../_components/GameWrapper";

type ModesLayoutProps = {
  children: React.ReactNode;
};

export default function ModesLayout({ children }: ModesLayoutProps) {
  return (
    <>
      <ModeSwitch />
      <ArchiveNav />
      <Attempts />
      <GameWrapper>{children}</GameWrapper>
      <DailyCommunityStats />
    </>
  );
}
