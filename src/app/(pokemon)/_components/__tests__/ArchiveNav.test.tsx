import "fake-indexeddb/auto";
import { cleanup, render, screen } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { classicDayAtom } from "@/atoms/DailyAtoms";
import { pokemonIds } from "@/constants/pokedex";
import { db } from "@/db/db.model";
import ArchiveNav from "../ArchiveNav";

let mockPathname = "/classic";
let mockParams: { day?: string } = {};

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useParams: () => mockParams,
}));

const MOCK_IDS = pokemonIds.slice(0, 4);
const TODAY = "2026-12-08";

function renderNav(day: number | null = null) {
  const store = createStore();
  if (day !== null) {
    store.set(classicDayAtom, day);
  }
  return {
    store,
    ...render(
      <Provider store={store}>
        <ArchiveNav />
      </Provider>,
    ),
  };
}

describe("ArchiveNav", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 8, 12));
    mockPathname = "/classic";
    mockParams = {};
    await db.dailies.clear();
    await db.progress.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("renders nothing on unlimited routes", async () => {
    await db.dailies.put({
      day: 1,
      date: TODAY,
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });
    mockPathname = "/classic/unlimited";

    const { container } = renderNav();
    expect(container.innerHTML).toBe("");
  });

  it("renders mode #day, E d MMM date, disables Previous on first puzzle, and links Next", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[2] },
    ]);
    mockPathname = "/classic/1";
    mockParams = { day: "1" };

    renderNav(1);

    expect(await screen.findByText("Classic #1")).toBeTruthy();
    expect(screen.getByText("Fri 6 Nov")).toBeTruthy();

    const prevButton = screen.getByLabelText("Previous archive puzzle");
    const nextLink = screen.getByLabelText("Next archive puzzle");
    expect(prevButton.hasAttribute("disabled")).toBe(true);
    expect(nextLink.getAttribute("href")).toBe("/classic/2");
  });

  it("links Next to /{mode} without day when the next puzzle is today", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[2] },
    ]);
    mockPathname = "/classic/2";
    mockParams = { day: "2" };

    renderNav(2);

    expect(await screen.findByText("Classic #2")).toBeTruthy();
    expect(screen.getByText("Mon 7 Dec")).toBeTruthy();

    const prevLink = screen.getByLabelText("Previous archive puzzle");
    const nextLink = screen.getByLabelText("Next archive puzzle");
    expect(prevLink.getAttribute("href")).toBe("/classic/1");
    expect(nextLink.getAttribute("href")).toBe("/classic");
  });

  it("disables Next on the latest puzzle and enables Previous", async () => {
    await db.dailies.bulkPut([
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[2] },
    ]);
    mockPathname = "/classic";
    mockParams = {};

    renderNav(null);

    expect(await screen.findByText("Classic #3")).toBeTruthy();
    expect(screen.getByText("Tue 8 Dec")).toBeTruthy();

    const prevLink = screen.getByLabelText("Previous archive puzzle");
    const nextButton = screen.getByLabelText("Next archive puzzle");
    expect(prevLink.getAttribute("href")).toBe("/classic/2");
    expect(nextButton.hasAttribute("disabled")).toBe(true);
  });
});
