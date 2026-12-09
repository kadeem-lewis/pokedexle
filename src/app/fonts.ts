import localFont from "next/font/local";
import { Roboto } from "next/font/google";

export const pokemonDs = localFont({
  src: "../../public/fonts/pokemon-ds.woff2",
  variable: "--font-pokemon-ds",
});

export const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
});
