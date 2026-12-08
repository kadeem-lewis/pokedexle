import React from "react";
import ModeSwitch from "../_components/ModeSwitch";
import Attempts from "../_components/Attempts";
import GameWrapper from "../_components/GameWrapper";

type ModesLayoutProps = {
  children: React.ReactNode;
};

export default function ModesLayout({ children }: ModesLayoutProps) {
  return (
    <>
      <ModeSwitch />
      <Attempts />
      <GameWrapper>{children}</GameWrapper>
    </>
  );
}
