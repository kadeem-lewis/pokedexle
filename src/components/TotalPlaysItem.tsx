"use client";

import { useEffect, useState } from "react";
import { Gamepad2 } from "lucide-react";
import { z } from "zod";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/Item";
import { Skeleton } from "@/components/ui/Skeleton";

const totalPlaysSchema = z.object({
  plays: z.number().int().nonnegative(),
});

export default function TotalPlaysItem() {
  const [plays, setPlays] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/daily-stats/total", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch total plays (${res.status})`);
        }
        return res.json();
      })
      .then((raw) => {
        const parsed = totalPlaysSchema.parse(raw);
        setPlays(parsed.plays);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Failed to load total plays:", error);
          setFailed(true);
        }
      });

    return () => controller.abort();
  }, []);

  if (failed) return null;

  return (
    <Item variant="outline" size="sm" className="bg-panel">
      <ItemMedia variant="icon">
        <Gamepad2 />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Total Games Played</ItemTitle>
      </ItemContent>
      <ItemActions>
        {plays === null ? (
          <Skeleton className="h-5 w-10" aria-label="Loading total plays" />
        ) : (
          <span className="font-semibold tabular-nums">
            {plays.toLocaleString()}
          </span>
        )}
      </ItemActions>
    </Item>
  );
}
