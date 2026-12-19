import { Link } from "@tanstack/react-router";

type LinkCardProps = {
  title: string;
  description: string;
  to: "/classic" | "/whosthatpokemon";
  background: string;
};

export default function LinkCard({
  title,
  description,
  to,
  background,
}: LinkCardProps) {
  return (
    <div
      className="transform rounded-lg border-4 border-amber-300 font-pokemon-ds text-white outline-3 outline-black transition duration-200 ease-in-out hover:scale-105 motion-reduce:transition-none dark:border-amber-500 dark:outline-white"
      style={{ backgroundImage: `url(${background})` }}
    >
      <div className="h-full w-full bg-white/10 p-4">
        <Link to={to}>
          <p className="text-shadow text-3xl uppercase drop-shadow-md">
            {title}
          </p>
          <p className="text-shadow text-2xl">{description}</p>
        </Link>
      </div>
    </div>
  );
}
