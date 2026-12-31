import { Link } from "@tanstack/react-router";
import { cn } from "tailwind-variants";
import { useGameMode } from "@/hooks/useGameMode";

export default function ModeSwitch() {
  const { isUnlimited, gameType } = useGameMode();

  if (!gameType) return null;

  const tabs = [
    {
      label: "Daily",
      to: gameType === "classic" ? "/classic" : "/whosthatpokemon",
      isActive: !isUnlimited,
    },
    {
      label: "Unlimited",
      to:
        gameType === "classic"
          ? "/classic/unlimited"
          : "/whosthatpokemon/unlimited",
      isActive: isUnlimited,
    },
  ] as const;

  return (
    <div className="flex justify-center gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          className={cn(
            tab.isActive ? "brightness-110" : "brightness-75",
            "inline-flex items-center justify-center border-2 border-white px-px py-0.5 font-pokemon-ds text-white uppercase outline outline-black transition-colors focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
            "bg-yellow-500 hover:brightness-110",
          )}
          to={tab.to}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
