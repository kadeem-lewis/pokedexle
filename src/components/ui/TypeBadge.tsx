import { tv, type VariantProps } from "tailwind-variants";
import type { ComponentProps } from "react";

const badge = tv(
  {
    base: "text-shadow rounded-md border-t-2 border-b-2 text-center font-pokemon-ds leading-none font-medium uppercase",
    variants: {
      type: {
        normal: "border-t-normal-100 border-b-normal-300 bg-normal-200",
        fighting: "border-t-fighting-100 border-b-fighting-300 bg-fighting-200",
        flying: "border-t-flying-100 border-b-flying-300 bg-flying-200",
        poison: "border-t-poison-100 border-b-poison-300 bg-poison-200",
        ground: "border-t-ground-100 border-b-ground-300 bg-ground-200",
        rock: "border-t-rock-100 border-b-rock-300 bg-rock-200",
        bug: "border-t-bug-100 border-b-bug-300 bg-bug-200",
        ghost: "border-t-ghost-100 border-b-ghost-300 bg-ghost-200",
        steel: "border-t-steel-100 border-b-steel-300 bg-steel-200",
        fire: "border-t-fire-100 border-b-fire-300 bg-fire-200",
        water: "border-t-water-100 border-b-water-300 bg-water-200",
        grass: "border-t-grass-100 border-b-grass-300 bg-grass-200",
        electric: "border-t-electric-100 border-b-electric-300 bg-electric-200",
        psychic: "border-t-psychic-100 border-b-psychic-300 bg-psychic-200",
        ice: "border-t-ice-100 border-b-ice-300 bg-ice-200",
        dragon: "border-t-dragon-100 border-b-dragon-300 bg-dragon-200",
        dark: "border-t-dark-100 border-b-dark-300 bg-dark-200",
        fairy: "border-t-fairy-100 border-b-fairy-300 bg-fairy-200",
      },
      effect: {
        default: "",
        disabled: "-z-10 opacity-50 brightness-50 grayscale",
        highlighted: "ring-2 ring-black dark:ring-white", //have it be a bright text color
      },
    },
  },
  {
    twMerge: false,
  },
);

interface BadgeProps extends ComponentProps<"div">, VariantProps<typeof badge> {
  className?: string;
}

export function TypeBadge({ className, type, effect, ...props }: BadgeProps) {
  return <div {...props} className={badge({ type, effect, className })} />;
}
