import type { Metadata } from "next";
import Archive from "./Archive";

export const metadata: Metadata = {
  title: "Archive",
  description: "Play past daily Pokédexle puzzles",
};

export default function ArchivePage() {
  return <Archive />;
}
