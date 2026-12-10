import "fake-indexeddb/auto";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { archiveModeAtom } from "@/atoms/ArchiveAtoms";
import { pokemonIds } from "@/constants/pokedex";
import { db } from "@/db/db.model";
import { recordDailyGuess } from "@/db/dailyService";
import Archive from "../Archive";

const mockPush = vi.fn();
const mockReplace = vi.fn();
let mockSearchParamsString = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
  usePathname: () => "/archive",
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}));

const MOCK_IDS = pokemonIds.slice(0, 4);
const TODAY = "2026-12-08";

function renderArchive(store = createStore()) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <Archive />
      </Provider>,
    ),
  };
}

describe("Archive", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 8, 12));
    mockPush.mockReset();
    mockReplace.mockReset();
    mockSearchParamsString = "";
    await db.dailies.clear();
    await db.progress.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("renders past daily items with readable dates and completion status, excluding today", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[2] },
    ]);
    await recordDailyGuess({
      mode: "classic",
      date: "2026-11-06",
      guessedId: MOCK_IDS[0],
      currentDate: TODAY,
    });

    renderArchive();

    expect(await screen.findByText("Pokédexle #1")).toBeTruthy();
    expect(screen.getByText("November 6th, 2026")).toBeTruthy();
    expect(screen.getByText("Pokédexle #2")).toBeTruthy();
    expect(screen.getByText("December 7th, 2026")).toBeTruthy();
    expect(screen.queryByText("Pokédexle #3")).toBeNull();

    // Default sort is newest first (#2 before #1)
    const rows = screen.getAllByRole("link");
    expect(rows[0].textContent).toContain("Pokédexle #2");
    expect(rows[1].textContent).toContain("Pokédexle #1");

    const completedIcon = screen.getByLabelText("Completed");
    const incompleteIcon = screen.getByLabelText("Not completed");
    expect(completedIcon.getAttribute("class")).toContain("text-green-500");
    expect(incompleteIcon.getAttribute("class")).not.toContain("text-green-500");
  });

  it("syncs initial mode from URL search params and updates atom + URL on tab change", async () => {
    mockSearchParamsString = "mode=whosthatpokemon";
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      {
        day: 4,
        date: "2026-12-01",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[1],
      },
    ]);

    const { store } = renderArchive();

    expect(await screen.findByText("Pokédexle #4")).toBeTruthy();
    expect(store.get(archiveModeAtom)).toBe("whosthatpokemon");

    fireEvent.click(screen.getByRole("tab", { name: "Classic" }));

    await waitFor(() => {
      expect(store.get(archiveModeAtom)).toBe("classic");
    });
    expect(mockReplace).toHaveBeenCalledWith("/archive?mode=classic", {
      scroll: false,
    });
    expect(await screen.findByText("Pokédexle #1")).toBeTruthy();
  });

  it("filters via fuse.js by day or readable date and preserves newest/oldest sort", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-11-12", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[2] },
    ]);

    renderArchive();

    expect(await screen.findByText("Pokédexle #3")).toBeTruthy();

    // Filter by readable month name ("November") -> #2 and #1, ordered newest first
    const searchInput = screen.getByLabelText("Search archive by day or date");
    fireEvent.change(searchInput, { target: { value: "November" } });

    await waitFor(() => {
      const rows = screen.getAllByRole("link");
      expect(rows).toHaveLength(2);
      expect(rows[0].textContent).toContain("Pokédexle #2");
      expect(rows[1].textContent).toContain("Pokédexle #1");
    });

    // Switch sort to Oldest while search filter is active
    fireEvent.click(screen.getByLabelText("Sort archive"));
    const oldestOption = await screen.findByRole("option", { name: "Oldest" });
    fireEvent.pointerDown(oldestOption);
    fireEvent.click(oldestOption);

    await waitFor(() => {
      const rows = screen.getAllByRole("link");
      expect(rows).toHaveLength(2);
      expect(rows[0].textContent).toContain("Pokédexle #1");
      expect(rows[1].textContent).toContain("Pokédexle #2");
    });

    // Filter by day number ("3") after clearing
    fireEvent.click(screen.getByLabelText("Clear search"));
    fireEvent.change(searchInput, { target: { value: "3" } });

    await waitFor(() => {
      const rows = screen.getAllByRole("link");
      expect(rows).toHaveLength(1);
      expect(rows[0].textContent).toContain("Pokédexle #3");
    });
  });

  it("navigates to the puzzle route when a row is clicked", async () => {
    await db.dailies.put({
      day: 7,
      date: "2026-12-01",
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });

    renderArchive();

    const row = await screen.findByText("Pokédexle #7");
    fireEvent.click(row);

    expect(mockPush).toHaveBeenCalledWith("/classic/7");
  });

  it("navigates to a random uncompleted puzzle and disables when all are completed", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
    ]);
    await recordDailyGuess({
      mode: "classic",
      date: "2026-11-06",
      guessedId: MOCK_IDS[0],
      currentDate: TODAY,
    });

    renderArchive();

    const randomButton = await screen.findByRole("button", {
      name: "Play Random Uncompleted",
    });
    expect(randomButton.hasAttribute("disabled")).toBe(false);

    fireEvent.click(randomButton);
    expect(mockPush).toHaveBeenCalledWith("/classic/2");

    // Complete the remaining puzzle; button should become disabled via liveQuery.
    await recordDailyGuess({
      mode: "classic",
      date: "2026-12-07",
      guessedId: MOCK_IDS[1],
      currentDate: TODAY,
    });

    await waitFor(() => {
      expect(
        screen
          .getByRole("button", { name: "Play Random Uncompleted" })
          .hasAttribute("disabled"),
      ).toBe(true);
    });
  });
});
