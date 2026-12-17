import { tv, type VariantProps } from "tailwind-variants";
import { ComponentProps } from "react";
//proposed reusable component that would be responsible for showing the titles in the FeedbackRow?

const incorrectBg = "bg-opacity-50 bg-red-700";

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
      difference: {},
    },
  },
  { twMerge: false },
);

interface TileProps extends ComponentProps<"div">, VariantProps<typeof tile> {
  className?: string;
}

//TODO: Tailwind variant will probably allow me to have this as one component. I need to make the two divs different slots
//TODO: I also need to use react-aria to make this focusable or at least the image ones.
//TODO: I need to make a variant for images
export function Tile({ className, status, difference, children, ...props }: TileProps) {
  return (
    <div className={tile({ status, difference, className })} {...props} tabIndex={0}>
      <div className="flex h-full items-center justify-center text-center">{children}</div>
    </div>
  );
}
