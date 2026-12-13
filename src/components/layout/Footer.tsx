export default function Footer() {
  const START_YEAR = 2023;
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-1 w-full text-center after:absolute after:inset-0">
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-1">
        <p>
          &copy; {START_YEAR} - {year} pokedexle.com
        </p>
        <p className="text-sm">
          Nintendo does not endorse or sponsor this project.
        </p>
      </div>
    </footer>
  );
}
