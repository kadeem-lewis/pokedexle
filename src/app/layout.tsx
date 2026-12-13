import "./globals.css";
import SiteBackground from "@/components/SiteBackground";
import Script from "next/script";
import type { Metadata } from "next";
import { cn } from "tailwind-variants";
import Providers from "./providers";
import { pokemonDs, roboto } from "./fonts";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DailySync from "@/components/DailySync";
import StreakSync from "@/components/StreakSync";

//add an icon and also set a favicon if thats different
export const metadata: Metadata = {
  title: {
    default: "Pokédexle",
    template: "Pokédexle | %s",
  },
  description:
    "A variety of different game modes themed around guessing all things pokemon",
  metadataBase: new URL("https://pokedexle.com"),
  openGraph: {
    title: "Pokédexle",
    description:
      "A variety of different game modes themed around guessing all things pokemon",
    siteName: "Pokédexle",
    url: "https://pokedexle.com",
    locale: "en_US",
    type: "website",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", pokemonDs.variable, roboto.variable)}
    >
      <Script
        strategy="afterInteractive"
        src={process.env.NEXT_PUBLIC_UMAMI_SCRIPT_SRC}
        data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
      />
      <body>
        <SiteBackground />
        <DailySync />
        <Providers>
          <StreakSync />
          <div className="mx-auto flex min-h-screen flex-col items-center justify-between gap-y-2 overflow-y-hidden">
            <Navbar />
            <main className="w-full max-w-md grow px-4 text-2xl">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
