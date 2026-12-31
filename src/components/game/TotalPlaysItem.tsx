"use client";

import { Gamepad2 } from "lucide-react";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/Item";
import { Skeleton } from "@/components/ui/Skeleton";

export default function TotalPlaysItem({ plays }: { plays: number | null }) {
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
          <span className="font-semibold tabular-nums">{plays.toLocaleString()}</span>
        )}
      </ItemActions>
    </Item>
  );
}
