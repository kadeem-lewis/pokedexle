import { tv, type VariantProps } from "tailwind-variants";
import type { ComponentProps } from "react";

const incorrectBg = "bg-red-700";

const tile = tv(
  {
    base: "text-shadow z-0 min-h-20 basis-1/6 rounded-md border-2 border-primary font-pokemon-ds text-white shadow-inner",
    variants: {
      status: {
        correct: "bg-green-500",
        incorrect: incorrectBg,
        partial: "bg-yellow-500",
        neutral: "bg-card",
        higher: [incorrectBg, "arrow-up"],
        lower: [incorrectBg, "arrow-down"],
      },
    },
  },
  { twMerge: false },
);

interface TileProps extends ComponentProps<"div">, VariantProps<typeof tile> {
  className?: string;
}

export function Tile({ className, status, children, ...props }: TileProps) {
  return (
    <div className={tile({ status, className })} {...props}>
      <div className="flex h-full items-center justify-center text-center">{children}</div>
    </div>
  );
}
