import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DailyGame from "../_components/DailyGame";

type ClassicArchiveProps = {
  params: Promise<{ day: string }>;
};

export async function generateMetadata({ params }: ClassicArchiveProps): Promise<Metadata> {
  const { day } = await params;
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) notFound();

  const description = "Complete past daily Pokédexle Classic puzzles";

  return {
    title: `Classic Day #${dayNumber}`,
    description,
    openGraph: {
      title: `Pokédexle Classic — Day #${dayNumber}`,
      description,
      url: `/classic/${dayNumber}`,
      siteName: "Pokédexle",
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function ClassicArchive({ params }: ClassicArchiveProps) {
  const { day } = await params;
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) notFound();

  return <DailyGame day={dayNumber} />;
}
