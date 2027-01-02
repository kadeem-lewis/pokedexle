import { Tile } from "@/components/ui/Tile";
import { HEADINGS, DEFAULT_ATTEMPTS } from "@/constants";
import { pokedex } from "@/constants/pokedex";
import { formatHeight, formatWeight } from "@/utils/Conversions";
import { useAtomValue } from "jotai";
import { settingsAtom } from "@/atoms/GameAtoms";

export default function HowToPlayContent() {
  const { measurementSystem } = useAtomValue(settingsAtom);

  return (
    <div className="min-w-0 space-y-2 text-2xl">
      <p>Guess the pokemon in {DEFAULT_ATTEMPTS} tries</p>
      <hr />
      <p>Simply type in the name of a pokemon and it will reveal its properties</p>
      <hr />
      <p>
        The color of the tiles will change to show how close your guess was to the pokemon to find.
      </p>
      <p>
        <span className="text-green-500">Green</span> indicates the property is an exact match.
      </p>
      <p>
        <span className="text-red-700">Red</span> indicates there is no overlap between your guess
        and the property
      </p>
      <p>
        <span className="text-red-700">⬆️⬇️</span> With arrows, it also indicates if the answer
        property is above or below your guess.
      </p>
      <hr />
      <p>Example</p>
      <div className="overflow-x-auto">
        <section className="grid min-w-160 grid-cols-8 gap-1">
          {HEADINGS.map((heading) => (
            <div key={heading} className="text-center font-pokemon-ds font-medium uppercase">
              {heading}
            </div>
          ))}
          <Tile>
            <img
              src={pokedex[0].sprite}
              alt={`${pokedex[0].name} sprite`}
              width={100}
              height={100}
              decoding="async"
              loading="lazy"
            />
          </Tile>
          <Tile status="correct">Gen {pokedex[0].generation}</Tile>
          <Tile status="incorrect">{pokedex[0].types[0]}</Tile>
          <Tile status="incorrect">{pokedex[0].types[1]}</Tile>
          <Tile status="incorrect">{pokedex[0].color}</Tile>
          <Tile status="correct">Stage {pokedex[0].evolutionStage}</Tile>
          <Tile status="lower">{formatHeight(pokedex[0].height, measurementSystem)}</Tile>
          <Tile status="lower">{formatWeight(pokedex[0].weight, measurementSystem)}</Tile>
          <Tile status="correct">
            <img
              src={pokedex[51].sprite}
              alt={`${pokedex[51].name} sprite`}
              width={100}
              height={100}
              decoding="async"
              loading="lazy"
            />
          </Tile>
          <Tile status="correct">Gen {pokedex[51].generation}</Tile>
          <Tile status="correct">{pokedex[51].types[0]}</Tile>
          <Tile status="correct">{pokedex[51].types[1]}</Tile>
          <Tile status="correct">{pokedex[51].color}</Tile>
          <Tile status="correct">Stage {pokedex[51].evolutionStage}</Tile>
          <Tile status="correct">{formatHeight(pokedex[51].height, measurementSystem)}</Tile>
          <Tile status="correct">{formatWeight(pokedex[51].weight, measurementSystem)}</Tile>
        </section>
      </div>
    </div>
  );
}
