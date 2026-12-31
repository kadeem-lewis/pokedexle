import { useEffect } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { useAtom, useAtomValue } from "jotai";
import Fuse from "fuse.js/basic";
import { CheckIcon, SearchIcon, ShuffleIcon, XIcon } from "lucide-react";

import { archiveAtom, archiveModeAtom } from "@/atoms/ArchiveAtoms";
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
import { DAILY_MODE_LABELS } from "@/hooks/useGameMode";
import { SORT_LABELS } from "@/lib/searchSchemas";

const archiveRoute = getRouteApi("/archive");

export default function Archive() {
  const navigate = archiveRoute.useNavigate();
  const {
    q = "",
    order: sortOrder = "newest",
    mode: urlMode = "classic",
  } = archiveRoute.useSearch();
  const query = q;

  const archive = useAtomValue(archiveAtom);
  const [mode, setMode] = useAtom(archiveModeAtom);

  useEffect(() => {
    if (urlMode !== mode) {
      setMode(urlMode);
    }
  }, [urlMode, mode, setMode]);

  const fuse = new Fuse(archive ?? [], {
    keys: ["dayStr", "date", "formattedDate"],
    threshold: 0.2,
    ignoreLocation: true,
  });

  const matched = !archive
    ? []
    : query === ""
      ? archive
      : fuse.search(query).map((result) => result.item);

  const visibleItems = matched.toSorted((a, b) =>
    sortOrder === "newest" ? b.day - a.day : a.day - b.day,
  );

  const uncompletedItems = (archive ?? []).filter((item) => !item.completed);

  const isLoading =
    archive === undefined || (archive.length > 0 && archive[0].mode !== mode);

  const navigateToDay = (day: number) => {
    if (mode === "classic") {
      void navigate({ to: "/classic/$day", params: { day: String(day) } });
      return;
    }
    void navigate({
      to: "/whosthatpokemon/$day",
      params: { day: String(day) },
    });
  };

  const handlePlayRandom = () => {
    if (uncompletedItems.length === 0) return;
    const randomItem =
      uncompletedItems[Math.floor(Math.random() * uncompletedItems.length)];
    navigateToDay(randomItem.day);
  };

  return (
    <section className="flex h-full flex-col gap-4">
      <h2 className="font-pokemon-ds text-3xl tracking-wide uppercase">
        Archive
      </h2>

      <Tabs
        value={urlMode}
        onValueChange={(value) => {
          void navigate({
            search: (prev) => ({
              ...prev,
              mode: value === "whosthatpokemon" ? "whosthatpokemon" : "classic",
            }),
          });
        }}
      >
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
              onChange={(e) => {
                void navigate({
                  search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                  replace: true,
                });
              }}
              placeholder="Search by day or date..."
              aria-label="Search archive by day or date"
            />
            {query !== "" && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="Clear search"
                  size="icon-xs"
                  onClick={() => {
                    void navigate({
                      search: (prev) => ({ ...prev, q: undefined }),
                      replace: true,
                    });
                  }}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <Select
            value={sortOrder}
            onValueChange={(value) => {
              void navigate({
                search: (prev) => ({
                  ...prev,
                  order: value === "oldest" ? "oldest" : "newest",
                }),
              });
            }}
          >
            <SelectTrigger
              aria-label="Sort archive"
              className="w-28 bg-panel capitalize"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_LABELS.map((label) => (
                <SelectItem key={label} value={label} className="capitalize">
                  {label}
                </SelectItem>
              ))}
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
