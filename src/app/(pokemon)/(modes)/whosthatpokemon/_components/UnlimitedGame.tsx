"use client";
import ImagePanel from "./ImagePanel";
import { whosthatpokemonUnlimitedAtom } from "@/atoms/GameAtoms";
import { useAtomValue } from "jotai";

export default function UnlimitedGame() {
  const { solution } = useAtomValue(whosthatpokemonUnlimitedAtom);

  return solution !== null ? <ImagePanel correctAnswerId={solution} /> : null;
}
