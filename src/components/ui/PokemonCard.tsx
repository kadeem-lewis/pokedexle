import { TYPES } from "@/components/game/PokemonTypes";
import { TypeBadge } from "./TypeBadge";
import type { Pokemon } from "@/atoms/GameAtoms";
import { formatHeight, formatWeight } from "@/utils/Conversions";
import { useAtomValue } from "jotai";
import { settingsAtom } from "@/atoms/GameAtoms";

type PokemonCard = {
  pokemon: Pokemon;
};

export default function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const settings = useAtomValue(settingsAtom);
  const { measurementSystem } = settings;
  return (
    <div className="block min-h-24 w-full py-1">
      <div className="flex h-full items-center gap-4">
        <img
          src={pokemon.sprite}
          width={80}
          height={80}
          alt={`${pokemon.name} sprite`}
          decoding="async"
          loading="lazy"
          className="shrink-0"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1 text-xl">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2">
            <div className="min-w-0 font-pokemon-ds text-xl leading-tight font-bold wrap-break-word">
              {pokemon.name}
            </div>
            <div className="shrink-0 font-pokemon-ds font-semibold whitespace-nowrap">
              Gen {pokemon.generation}
            </div>
          </div>
          <div className="flex space-x-2">
            {pokemon.types.map((type) => {
              const typeObj = TYPES.find((element) => element === type);
              return typeObj ? (
                <TypeBadge key={type} type={typeObj} className="col-span-1 px-1 py-0.5 text-sm">
                  {type}
                </TypeBadge>
              ) : null;
            })}
          </div>
          <div className="space-x-4 text-sm">
            <span className="space-x-1">
              <span className="font-semibold">HT:</span>
              <span>{formatHeight(pokemon.height, measurementSystem)}</span>
            </span>
            <span className="space-x-1">
              <span className="font-semibold">WT:</span>
              <span className="lowercase">{formatWeight(pokemon.weight, measurementSystem)}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
