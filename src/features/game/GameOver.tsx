import { useSetAtom } from "jotai";
import { useGameState } from "@/hooks/useGameState";
import { newGameAtom } from "@/atoms/GameAtoms";
import { getPokemon } from "@/constants/pokedex";
import Countdown from "./Countdown";
import Share from "./Share";
import { Button } from "@/components/ui/Button";
import { useGameMode } from "@/hooks/useGameMode";
import { Card, CardContent } from "#/components/ui/Card";

type GameOverResultProps = {
  correctAnswerId: number;
  showReveal?: boolean;
};

/**
 * Renders the top game-over outcome headline and, for modes without an
 * existing board image, the revealed Pokémon name and sprite.
 */
export function GameOverResult({ correctAnswerId, showReveal = true }: GameOverResultProps) {
  const { hasWon, isGameOver } = useGameState();
  if (!isGameOver) return null;

  const correctPokemon = getPokemon(correctAnswerId);

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="text-3xl">
        {hasWon ? <p>You won!!</p> : <p>You Lost. Better luck Next Time!</p>}
      </div>
      {showReveal && (
        <>
          <p>
            The secret answer was&nbsp;
            <span className="font-bold capitalize">{correctPokemon.name}</span>
          </p>
          <img
            src={correctPokemon.sprite}
            height={320}
            width={320}
            alt={`${correctPokemon.name} sprite`}
            decoding="async"
          />
        </>
      )}
    </div>
  );
}

/**
 * Renders post-game stats, replay/countdown controls, and share actions below
 * the board and type tracker so additional content never pushes them down.
 */
export function GameOverDetails({ children }: { children?: React.ReactNode }) {
  const { mode, isUnlimited } = useGameMode();
  const setNewGame = useSetAtom(newGameAtom);
  const { isGameOver } = useGameState();

  if (!isGameOver) return null;

  const handleNewGameClick = () => {
    if (mode) setNewGame(mode);
  };

  return (
    <div className="mt-2 flex flex-col items-center justify-center gap-3">
      {isUnlimited ? (
        <div className="flex justify-center gap-4 text-2xl">
          <span>Wanna try again?</span>
          <Button
            variant="flat"
            className="bg-blue-400 hover:bg-blue-500"
            onClick={handleNewGameClick}
          >
            New Game
          </Button>
        </div>
      ) : (
        <Card className="w-full bg-panel">
          <CardContent className="flex flex-col items-center">
            <p className="text-2xl">New Game in:</p>
            <Countdown />
          </CardContent>
        </Card>
      )}
      {children}
      <Share />
    </div>
  );
}
