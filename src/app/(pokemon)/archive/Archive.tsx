"use client";

import { useEffect, useMemo, useState } from "react";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAtom, useAtomValue } from "jotai";
import Fuse from "fuse.js";
import { CheckIcon, SearchIcon, ShuffleIcon, XIcon } from "lucide-react";
import {
  archiveAtom,
  archiveModeAtom,
  parseArchiveMode,
} from "@/atoms/ArchiveAtoms";
import { CnButton } from "@/components/ui/CnButton";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/InputGroup";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { DAILY_MODES } from "@/db/dailyService";
import { DAILY_MODE_LABELS, isDailyMode } from "@/hooks/useGameMode";

type SortOrder = "newest" | "oldest";

const SORT_LABELS: Record<SortOrder, string> = {
  newest: "Newest",
  oldest: "Oldest",
};

export default function Archive() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [mode, setMode] = useAtom(archiveModeAtom);
  const archive = useAtomValue(archiveAtom);

  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const urlMode = parseArchiveMode(searchParams.get("mode"));

  useEffect(() => {
    setMode(urlMode);
  }, [urlMode, setMode]);

  const handleModeChange = (nextValue: unknown) => {
    if (typeof nextValue !== "string" || !isDailyMode(nextValue)) return;
    setMode(nextValue);

    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", nextValue);
    router.replace(`${pathname}?${params.toString()}` as Route, {
      scroll: false,
    });
  };

  const handleSortChange = (nextValue: SortOrder | null) => {
    if (nextValue === "newest" || nextValue === "oldest") {
      setSortOrder(nextValue);
    }
  };

  const fuse = useMemo(
    () =>
      new Fuse(archive ?? [], {
        keys: ["dayStr", "date", "formattedDate"],
        threshold: 0.3,
        ignoreLocation: true,
      }),
    [archive],
  );

  const visibleItems = useMemo(() => {
    if (!archive) return [];
    const trimmed = query.trim();
    const matched =
      trimmed === ""
        ? archive
        : fuse.search(trimmed).map((result) => result.item);

    return [...matched].sort((a, b) =>
      sortOrder === "newest" ? b.day - a.day : a.day - b.day,
    );
  }, [archive, fuse, query, sortOrder]);

  const uncompletedItems = useMemo(
    () => (archive ?? []).filter((item) => !item.completed),
    [archive],
  );

  const isLoading =
    archive === undefined || (archive.length > 0 && archive[0].mode !== mode);

  const navigateToDay = (day: number) => {
    router.push(`/${mode}/${day}` as Route);
  };

  const handlePlayRandom = () => {
    if (uncompletedItems.length === 0) return;
    const randomItem =
      uncompletedItems[Math.floor(Math.random() * uncompletedItems.length)];
    navigateToDay(randomItem.day);
  };

  return (
    <section className="my-4 flex h-full flex-col gap-4">
      <h2 className="font-pokemon-ds text-3xl tracking-wide uppercase">
        Archive
      </h2>

      <Tabs value={mode} onValueChange={handleModeChange}>
        <TabsList>
          {DAILY_MODES.map((dailyMode) => (
            <TabsTrigger key={dailyMode} value={dailyMode}>
              {DAILY_MODE_LABELS[dailyMode]}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="flex items-center gap-2 pt-2">
          <InputGroup className="flex-1 bg-panel">
            <InputGroupAddon align="inline-start">
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by day or date..."
              aria-label="Search archive by day or date"
            />
            {query !== "" && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="Clear search"
                  size="icon-xs"
                  onClick={() => setQuery("")}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <Select
            items={SORT_LABELS}
            value={sortOrder}
            onValueChange={handleSortChange}
          >
            <SelectTrigger aria-label="Sort archive" className="w-28 bg-panel">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="newest">{SORT_LABELS.newest}</SelectItem>
              <SelectItem value="oldest">{SORT_LABELS.oldest}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {DAILY_MODES.map((dailyMode) => (
          <TabsContent key={dailyMode} value={dailyMode}>
            {isLoading ? (
              <Skeleton className="h-48" />
            ) : archive.length === 0 ? (
              <p className="py-8 text-center text-base text-muted-foreground">
                No archived puzzles available yet.
              </p>
            ) : visibleItems.length === 0 ? (
              <p className="py-8 text-center text-base text-muted-foreground">
                No matching puzzles found.
              </p>
            ) : (
              <div className="rounded-lg border border-border bg-panel">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Day</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-center">Done</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleItems.map((item) => (
                      <TableRow
                        key={`${item.mode}-${item.day}`}
                        role="link"
                        tabIndex={0}
                        className="cursor-pointer"
                        onClick={() => navigateToDay(item.day)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            navigateToDay(item.day);
                          }
                        }}
                      >
                        <TableCell className="font-medium">
                          Pokédexle #{item.day}
                        </TableCell>
                        <TableCell>{item.formattedDate}</TableCell>
                        <TableCell className="text-center">
                          <CheckIcon
                            aria-label={
                              item.completed ? "Completed" : "Not completed"
                            }
                            className={
                              item.completed
                                ? "mx-auto size-5 text-green-500"
                                : "mx-auto size-5 text-muted-foreground/40"
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            {!isLoading && archive.length > 0 && (
              <CnButton
                variant="outline"
                className="mt-3 w-full cursor-pointer bg-panel"
                disabled={uncompletedItems.length === 0}
                onClick={handlePlayRandom}
              >
                <ShuffleIcon />
                Random
              </CnButton>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
