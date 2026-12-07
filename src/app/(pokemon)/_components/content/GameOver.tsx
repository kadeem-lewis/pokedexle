"use client";
import React from "react";
import { useSetAtom } from "jotai";
import { useGameState } from "@/hooks/useGameState";
import { newGameAtom } from "@/atoms/GameAtoms";
import Countdown from "../Countdown";
import { startOfTomorrow } from "date-fns";
//TODO: probably gonna have to create today and then add one to it
import Share from "../Share";
import { Button } from "@/components/ui/Button";
import { useGameMode } from "@/hooks/useGameMode";

type GameOverContentProps = {
  children?: React.ReactNode;
};

export default function GameOverContent({ children }: GameOverContentProps) {
  const { mode, isUnlimited } = useGameMode();
  const setNewGame = useSetAtom(newGameAtom);
  const { isGameOver } = useGameState();

  const handleNewGameClick = () => {
    setNewGame(mode);
  };

  return (
    <div className="mt-6 flex flex-col items-center justify-center">
      <div className="text-3xl">
        {isGameOver ? (
          <p>You won!!</p>
        ) : (
          <p>You Lost. Better luck Next Time!</p>
        )}
      </div>
      <div className="text-center">{children}</div>
      {isUnlimited ? (
        <div className="flex justify-center gap-4 text-2xl">
          <span>Wanna try again?</span>
          <Button
            variant="flat"
            className="bg-blue-400 hover:bg-blue-500"
            onPress={() => handleNewGameClick()}
          >
            New Game
          </Button>
        </div>
      ) : (
        <>
          <p className="text-2xl">New Game in:</p>
          <Countdown targetDate={startOfTomorrow()} />
        </>
      )}
      <Share />
    </div>
  );
}
