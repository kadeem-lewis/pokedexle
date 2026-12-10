import type { Metadata } from "next";
import Stats from "./Stats";

export const metadata: Metadata = {
  title: "Stats",
  description:
    "View your Pokédexle wins, losses, guess distribution, and daily streak",
};

export default function StatsPage() {
  return <Stats />;
}
