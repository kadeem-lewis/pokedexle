import { Link } from "@tanstack/react-router";
import { useGameMode } from "@/hooks/useGameMode";

export default function DailyUnavailable() {
  const { gameType } = useGameMode();
  const unlimitedTo =
    gameType === "whosthatpokemon"
      ? "/whosthatpokemon/unlimited"
      : "/classic/unlimited";

  return (
    <div className="flex h-40 flex-col items-center justify-center">
      <p className="text-center text-xl font-bold uppercase">
        Daily Mode is currently unavailable. Check back tomorrow
      </p>
      <p>or</p>
      <Link
        to={unlimitedTo}
        className="inline-flex items-center justify-center px-px py-0.5 uppercase transition-colors focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
      >
        Try Unlimited Mode
      </Link>
    </div>
  );
}
