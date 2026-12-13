import { tv, cn, type VariantProps } from "tailwind-variants";
import { Button as ButtonPrimitive } from "@base-ui/react/button";

const buttonVariants = tv(
  {
    base: "inline-flex items-center justify-center font-pokemon-ds uppercase transition-colors focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
    variants: {
      variant: {
        classic: "",
        flat: "border-2 border-white text-white outline outline-black",
        menu: "rounded-md border-3 hover:bg-white hover:dark:bg-popover",
      },
      size: {
        default: "px-2 py-1",
        square: "p-1",
        tall: "px-px py-0.5",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "classic",
    },
  },
  { twMerge: false },
);

function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
