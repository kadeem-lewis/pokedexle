import type { Metadata } from "next";
import Archive from "./Archive";

export const metadata: Metadata = {
  title: "Archive",
  description: "Play past daily Pokédexle puzzles from the very first day.",
  openGraph: {
    title: "Pokédexle Archive",
    description: "Play past daily Pokédexle puzzles from the very first day.",
    url: "/archive",
    siteName: "Pokédexle",
  },
  alternates: {
    canonical: "/archive",
  },
};

export default function ArchivePage() {
  return <Archive />;
}
