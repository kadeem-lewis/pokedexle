"use client";
import { useEffect, useRef, useState } from "react";
import { useGameState } from "@/hooks/useGameState";
import { attemptsAtom, guessedItemsAtom } from "@/atoms/GameAtoms";
import { useAtomValue } from "jotai";
import GameOverContent from "@/app/(pokemon)/_components/content/GameOver";
import StatsRange from "./StatsRange";
import { TypeBadge } from "@/components/ui/TypeBadge";
import { PokemonType } from "@/app/(pokemon)/_components/PokemonTypes";
import { getPokemon } from "@/constants/pokedex";
import {
  decimeterToImperial,
  hectogramToImperial,
} from "@/helpers/Conversions";
import { useGameMode } from "@/hooks/useGameMode";

type ImagePanelProps = {
  correctAnswerId: number;
};

type LoadedSprite = {
  src: string;
  image: HTMLImageElement;
};

const CANVAS_SIZE = 320;

const PIXEL_BLOCK_SIZES: Record<number, number> = {
  1: 1,
  2: 10,
  3: 20,
  4: 40,
  5: 64,
  6: 80,
};

function getPixelBlockSize(attempts: number): number {
  const clamped = Math.max(1, Math.min(6, Math.round(attempts)));
  return PIXEL_BLOCK_SIZES[clamped] ?? 100;
}

export default function ImagePanel({ correctAnswerId }: ImagePanelProps) {
  const { mode } = useGameMode();
  const correctAnswer = getPokemon(correctAnswerId);
  const attempts = useAtomValue(attemptsAtom)[mode];
  const guessedIds = useAtomValue(guessedItemsAtom)[mode];
  const { isGameOver } = useGameState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedSprite, setLoadedSprite] = useState<LoadedSprite | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    const src = correctAnswer.sprite;

    img.onload = () => {
      if (!cancelled) {
        setLoadedSprite({ src, image: img });
      }
    };

    img.onerror = () => {
      if (!cancelled) {
        setLoadedSprite(null);
      }
    };

    img.src = src;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [correctAnswer.sprite]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    if (!loadedSprite || loadedSprite.src !== correctAnswer.sprite) {
      return;
    }

    ctx.imageSmoothingEnabled = false;

    if (isGameOver || attempts <= 1) {
      ctx.drawImage(loadedSprite.image, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      return;
    }

    const blockSize = getPixelBlockSize(attempts);
    const smallW = Math.max(1, Math.floor(CANVAS_SIZE / blockSize));
    const smallH = Math.max(1, Math.floor(CANVAS_SIZE / blockSize));

    const offscreen =
      offscreenCanvasRef.current ?? document.createElement("canvas");
    offscreenCanvasRef.current = offscreen;
    if (offscreen.width !== smallW) offscreen.width = smallW;
    if (offscreen.height !== smallH) offscreen.height = smallH;

    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;

    offCtx.clearRect(0, 0, smallW, smallH);
    offCtx.drawImage(loadedSprite.image, 0, 0, smallW, smallH);

    ctx.drawImage(
      offscreen,
      0,
      0,
      smallW,
      smallH,
      0,
      0,
      CANVAS_SIZE,
      CANVAS_SIZE,
    );
  }, [isGameOver, loadedSprite, correctAnswer.sprite, attempts]);

  return (
    <>
      <div className="relative flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="h-auto max-w-full"
          style={{ imageRendering: "pixelated" }}
          aria-label={
            isGameOver
              ? `${correctAnswer.name} sprite`
              : "Who's that pokemon sprite"
          }
        />
      </div>

      {!isGameOver ? (
        <StatsRange correctAnswerId={correctAnswerId} guessedIds={guessedIds} />
      ) : (
        <div className="space-y-2 text-center">
          <p className="text-4xl font-bold capitalize">{correctAnswer.name}</p>
          <span className="flex items-center justify-center gap-4">
            {correctAnswer.types
              .filter((type) => type !== "none")
              .map((type) => (
                <TypeBadge
                  type={type as PokemonType}
                  key={type}
                  className="px-2 text-base text-white md:text-lg"
                >
                  {type}
                </TypeBadge>
              ))}
          </span>
          <div className="my-4 flex justify-between font-pokemon-ds text-2xl">
            <div className="space-x-2">
              <span>Gen:</span>
              <span>{correctAnswer.generation}</span>
            </div>
            <div className="space-x-2">
              <span>HT:</span>
              <span>{decimeterToImperial(correctAnswer.height)}</span>
            </div>
            <div className="space-x-2">
              <span>WT:</span>
              <span>{hectogramToImperial(correctAnswer.weight)}</span>
            </div>
          </div>
          <GameOverContent />
        </div>
      )}
    </>
  );
}
