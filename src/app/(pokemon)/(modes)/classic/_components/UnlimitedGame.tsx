"use client";
import { classicUnlimitedAtom } from "@/atoms/GameAtoms";
import { useAtomValue } from "jotai";
import PokemonFeedback from "./PokemonFeedback";

export default function UnlimitedGame() {
  const { solution } = useAtomValue(classicUnlimitedAtom);

  return solution !== null ? (
    <PokemonFeedback correctAnswerId={solution} />
  ) : null;
}
