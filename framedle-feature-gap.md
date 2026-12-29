# Framedle → Pokedexle Feature Gap

_Originally compiled 2026-12-07 from Framedle's `CHANGELOG.md` (v0.1.1 – v1.11.0), its git history (~680 commits), and its current source tree, compared against Pokedexle's source as of `4b29628` (Date fixes #60)._
_Last updated 2026-12-10 against `dev` @ `e0a5b51` (Dexie migration #64, UI improvements #65, Archive #66, Global stats #67, User stats #68)._

Grid-mode features (categories, overtime, uniqueness scores, grid community stats, and so on) are left out on purpose.

Status key:

- **Missing**: Pokedexle has nothing for this.
- **`[PARTIAL]`**: Something exists, but it is incomplete, a placeholder, or has a known limitation/bug.
- **Completed (`Has`)**: Moved to [Completed Features](#completed-has-in-pokedexle) at the bottom.

---

## 1. Stats and progress tracking

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Streak shown on the home page mode cards | v0.3.0 | **Missing** | `LinkCard` shows only the title and description (`TotalPlaysItem` was added on the home page instead). |
| Reset stats button | early | **Missing** | |
| Share your stats (not just one game result) | v1.2.x | **Missing** | |

## 2. Archive

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Archive overview: completed, in-progress, and not-started counts | v0.3.0 | **Missing** | |
| Filter to hide completed archive games | v1.7.0 | **Missing** | `Archive.tsx` has search and Newest/Oldest sort only. |
| Game-over navigation to move to the previous or next archive game | v0.3.0, unified in v1.11.0 | **`[PARTIAL]`** | `ArchiveNav.tsx` (#66) adds previous/next puzzle arrows at the top of daily/archive pages, rather than inside the game-over card. |

## 3. Game-over experience

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| "Next mode" button that goes straight to the other game mode | v0.2.0 | **Missing** | |
| Consistent game-over navigation across modes | v1.11.0 | **Missing** | |
| Confetti on a win, but not replayed for dailies already completed | v0.1.4, v1.11.0 | **Missing** | |
| Smooth scroll to the result on game over (accessible, respects reduced motion) | v0.1 | **Missing** | |

## 4. Sharing

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Web Share API support on supported browsers | v1.0.0 | **Missing** | Clipboard only. |
| Quick-share links to X/Twitter, Bluesky, WhatsApp and others | v1.0.0 | **Missing** | |
| "Share all": share today's results for every mode at once | v1.4.0 | **Missing** | |
| Mode name in share text is human-readable | — | **`[PARTIAL]`** | `Share.tsx:97` still outputs the raw mode key (`classicUnlimited`, `whosthatpokemon`). |

## 5. Classic mode gameplay

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Icons on tiles for correct and partially correct (not color-only) | v0.3.0 | **Missing** | Tiles are red or green only. Types have no partial state: if one of two types matches, Framedle-style feedback would show partial (and `"none"` still matches `"none"` as green in `FeedbackRow.tsx`). |
| Tooltips on column headings listing possible values | v0.2.0 | **Missing** | |
| Labels on multi-value tiles (Framedle labels progenitor elements) | v1.4.0 | **Missing** | Useful for the two type tiles. |
| Summary row with everything known so far about the answer | v1.8.0 | **Missing** | Pokedexle has `StatsRange` in Who's That Pokémon but not in Classic. |
| Setting to toggle the summary row | v1.8.0 | **Missing** | |
| Extra feedback columns (Framedle added Variant and Playstyle) | v0.2.0, v0.3.0 | **Missing** | Pokémon equivalents could be color, evolution stage, habitat, legendary/mythical/baby class, egg group, or base stat total. |
| Option to turn off tile tooltips | v0.1 | **Missing** | |

## 6. Image mode (Who's That Pokémon ↔ Framedle Ability)

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Extra difficulty: the image starts rotated or otherwise distorted | v0.2.0 | **Missing** | Possible Pokémon twists: silhouette-only, zoomed crop, rotation. |
| Bonus mini-game after the reveal (Framedle: guess the ability name) | v0.2.0 | **Missing** | Pokémon idea: guess its type, ability, or Pokédex number after winning. |
| Mini-game result shown in the game-over card and share text | v1.7.0 | **Missing** | |

## 7. Search / input

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Auto-select when the typed text exactly matches a name | v0.1.3 | **Missing** | `PokemonSearch.tsx:57` still requires `selected` from the dropdown (`selected && selected.name === query`). |
| Clearer styling for disabled (already guessed) items | v1.7.0 | **`[PARTIAL]`** | Base UI `ComboboxItem` applies `data-disabled:opacity-50` (`Combobox.tsx:148`), with no explicit "already guessed" badge or label. |
| Autofocus the search (in Framedle, only when inside an overlay) | v1.3.0 | **Missing** | Already noted in `todo.md`. |

## 8. Settings and accessibility

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Settings page/modal | v0.1 | **`[PARTIAL]`** | `settings/page.tsx` is a placeholder with "Generations:" and "Hard Mode:" text and no controls. |
| Colorblind mode toggle | v0.1 | **Missing** | Red/green tiles are the main signal, so this matters. |
| Toggle for the decorative background | v1.7.0 | **Missing** | |
| Persisted settings store | v0.1 | **Missing** | |
| How-to-play opens automatically on a player's first visit to a mode | v0.1 | **Missing** | A `HowToPlay` page exists, but it only opens from the options bar. |
| Instructions with a "properties" section that explains each column | v0.2.0 | **`[PARTIAL]`** | Check `HowToPlay.tsx` against the current columns. |

## 9. Data portability

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Export and import game data and stats between devices | v1.9.0 | **Missing** | Framedle uses `ExportData.vue`, `ImportData.vue` and `migration.get/post.ts` with a transfer code. |
| Versioned game state with migration of old saves | v0.2.0, v0.3.0 | **Missing** | `localStorage` keys changed across `#61` and `#64` (Dexie + `*_unlimited` / `global_streak`) without migrating older `localStorage` saves. |

## 10. Content pages and support

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Changelog page, plus a `CHANGELOG.md` | v1.3.0 | **Missing** | |
| FAQ page | v1.3.0 | **Missing** | |
| Contact/feedback form (Turnstile-protected, rate-limited, sent to Notion) | v1.3.0 | **Missing** | |
| Privacy policy page | v0.1 | **Missing** | Matters because Umami and Sentry are already running. |
| Support/donation links (Ko-fi) and other calls to action | v0.1, v1.7.0 | **`[PARTIAL]`** | The `support` page says "I don't have anything to promote yet." |
| Social links in the footer (Discord, Bluesky, Mastodon, Instagram, X) | v0.1+ | **Missing** | The footer has only the copyright and a Nintendo disclaimer. |
| Credits/attribution | v1.7.0 | **`[PARTIAL]`** | The About page credits PokeAPI. The README credits SVGBackgrounds, but the site does not. |

## 11. Platform, performance, and SEO

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Installable PWA (manifest, icons, service worker / offline caching) | v0.1, v0.1.4 | **Missing** | There is no manifest, PWA icons or service worker. `public/` holds only fonts and SVG backgrounds. |
| Android app via a Play Store TWA (`assetlinks.json`) | v0.1.4, v1.3.2 | **Missing** | Optional, but needs the PWA first. |
| Daily rolls over at local midnight and refreshes when the player returns after being away | v0.2.0, v0.3.2 | **`[PARTIAL]`** | **Updated (`#64`/`#68`):** `useActiveDate.ts` implements midnight + `visibilitychange` refresh, and `StreakSync.tsx` validates streaks on `visibilitychange`, but `todayAtom` (`DailyAtoms.ts:10`) and `DailySync.tsx` still run only once on mount. |
| SEO: per-page titles and descriptions, sitemap, robots rules (noindex archive days), schema.org, OG image | v1.1.1, v1.3.0 | **`[PARTIAL]`** | **Updated (`#66`/`#68`):** `stats/page.tsx`, `archive/page.tsx`, and `[day]/page.tsx` now export `metadata`; `unlimited/page.tsx`, `sitemap.ts`, `robots.ts`, generated OG image, and schema.org data remain missing. |
| Long cache headers for images, explicit image width/height, AVIF/modern formats, fetch priority | v1.1.1, v1.3.0, v1.5.0 | **`[PARTIAL]`** | Removed unnecessary `priority={true}` (`b5b7a95`). `public/_headers` exists, though `todo.md` still notes slow sprite loads. |
| Loading and error states for daily games | v1.11.0 TODO | **`[PARTIAL]`** | `loading.tsx`, `error.tsx` and `DailyUnavailable` exist, though `error.tsx` lacks `Sentry.captureException` and recovery (`reset()`). |
| Automated data refresh from an upstream source (Framedle scrapes the wiki) | v0.3.0 | **`[PARTIAL]`** | `scripts/GetPokemonData.ts` exists but is run by hand (`Queue` reconciliation in `src/lib/queue.ts` automatically picks up newly added IDs). |

## 12. Home page and navigation

| Framedle feature | Framedle version | Pokedexle status | Notes |
|---|---|---|---|
| Mode cards with icons, streak, and completion state for today | v0.3.0, v1.11.0 | **`[PARTIAL]`** | Cards have a title, a description and a background only (`TotalPlaysItem` was added above the cards in `#67`). |
| "Upcoming mode" teaser card | v1.11.0 | **Missing** | Optional |
| Options bar ordered by importance, with a Feedback entry | v1.7.0 | **`[PARTIAL]`** | **Updated (`#65`):** Migrated to Lucide icons + `ButtonGroup` (removing `./icons/spritesheet.svg`), though `<CnButton>` wraps `<Link>` improperly and Feedback/Changelog/FAQ entries are still missing. |
| External-link icons | v1.3.0 | **Missing** | |

---

## Suggested priority

1. **Fix remaining bugs & regressions:** update `Archive.test.tsx:190,209` for `"Random"` button text, fix `OptionsBar.tsx` (`render={<Link />}`), fix `FeedbackRow.tsx` (`<TooltipContent>` placement + `Tile` `tabIndex`), fix `Attempts.tsx` (`/svgs/pokeball.svg`), exclude `"none"` type matching in `FeedbackRow`/`Share`, and wire midnight rollover into `todayAtom`/`DailySync`.
2. **Core daily-game polish:** archive overview counts & hide-completed filter, next-mode and in-card archive game-over navigation, first-visit instructions, auto-select on exact match, and a partial state for types.
3. **Settings and accessibility:** a real settings store, colorblind mode, a tile-tooltip toggle, and icons on tiles.
4. **Engagement:** streaks on mode cards, Web Share and social share links, share-all, share stats, reset stats, and confetti.
5. **Site completeness:** PWA, privacy policy, FAQ, changelog, a feedback form, footer socials, and SEO (sitemap, robots, OG image).
6. **Gameplay depth:** a classic summary row, extra columns, a bonus mini-game in Who's That Pokémon, more image difficulty options, and data export/import.

---

## Completed (Has in Pokedexle)

### Newly Completed Since `d07f13d` (#63–#68) (9)

| Framedle feature | Framedle version | Status | Notes / Verification |
|---|---|---|---|
| Per-mode personal stats (played, wins, win %, streak, max streak, guess distribution chart) | v0.1 | **Completed (`Has`)** ✅ | **Completed in `#68` (`e0a5b51`):** `Stats.tsx` renders tabs for both daily modes with `Played`, `Won`, `Lost`, `Win %`, `Avg guesses`, and `Guess Distribution` (`playerStats.ts`, `StatsAtoms.ts`), plus global `Current Streak`, `Max Streak`, and `Streak Freezes` (`StreakSync.tsx`). |
| Global/community stats for daily games: how many people won, average score | v1.0.0 | **Completed (`Has`)** ✅ | **Completed in `#67` (`13398b1`):** Added `DailyStats` table (`prisma/schema.prisma`), `/api/daily-stats`, `/api/daily-stats/total`, `DailyCommunityStats.tsx`, and `TotalPlaysItem.tsx`. |
| Stats only update once per game (no double-counting on reload or mode switch) | v1.0.0 fix | **Completed (`Has`)** ✅ | **Completed in `#64`/`#67`/`#68`:** `recordDailyGuess` no-ops on completed games, `submitDailyStatsAtom` stamps `submittedAt` in Dexie, and `recordStreakCompletionAtom` deduplicates via `lastPlayedDate`. |
| Archive games saved and tracked separately per day (Framedle uses IndexedDB/Dexie) | v0.3.0 | **Completed (`Has`)** ✅ | **Completed in `#64` (`5f22ed9`):** Dexie `db.dailies` + `db.progress` keyed by `[day, mode]`, with `countsTowardDailyStats` excluding archive completions from personal stats and streaks. |
| Archive list or calendar shows each day's completion state | v0.3.0 | **Completed (`Has`)** ✅ | **Completed in `#66` (`25f8641`):** `Archive.tsx` displays a searchable, sortable table with `CheckIcon` completion state per day. |
| "Random" button that opens a random past game | v0.3.0 | **Completed (`Has`)** ✅ | **Completed in `#66` (`25f8641`):** `Archive.tsx:117-122,238-246` `"Random"` button navigates to a random uncompleted day *(note: `Archive.test.tsx:190,209` still asserts `"Play Random Uncompleted"` and currently fails)*. |
| Route params for mode and day instead of query params (`/classic/123`) | v0.3.0 | **Completed (`Has`)** ✅ | **Completed in `#66` (`25f8641`):** Added `classic/[day]/page.tsx` and `whosthatpokemon/[day]/page.tsx`; `Archive.tsx` navigates to `/${mode}/${day}`. |
| Shareable unlimited links (the answer encoded in the URL) | v0.1 | **Completed (`Has`)** ✅ | **Fixed in `2a0a7f8`, `5f22ed9`, `25865c5`:** `Share.tsx:89` removed the stray `}` typo, `GameWrapper.tsx:29-39` guards `atob()` in `try/catch`, and `initUnlimitedGameAtom` resets state cleanly for `?x=` challenges. |
| Community stats on the game-over card (for example "X% of players got it") | v1.0.0 | **Completed (`Has`)** ✅ | **Completed in `#67` (`13398b1`):** `DailyGuessDistribution.tsx` renders inside `GameOver.tsx:44` alongside `DailyCommunityStats.tsx` in `(modes)/layout.tsx`. |

### Completed Between `4b29628` and `d07f13d` (3)

| Framedle feature | Framedle version | Status | Notes / Verification |
|---|---|---|---|
| Win/loss screen | v0.1 | **Completed (`Has`)** ✅ | **Fixed in `8c5a498` / `f69b3d4`:** `content/GameOver.tsx:28` checks `hasWon` from `useGameState()`. |
| Share header shows the right day number for unlimited games | v0.3.2 fix | **Completed (`Has`)** ✅ | **Fixed in `8c5a498` / `5f22ed9`:** `Share.tsx:94` omits the day number when `dailyDay` is `undefined`. |
| Non-repeating daily queue that resets once every entry is used | v0.3.0, v1.1.0 | **Completed (`Has`)** ✅ | **Fixed in `d07f13d` (#62):** Added `Queue` table, `src/lib/queue.ts`, `/api/daily`, and 8 passing tests in `src/lib/__tests__/queue.test.ts`. |

### Previously Completed (`Has`) (14)

| Framedle feature | Framedle version | Status | Notes |
|---|---|---|---|
| Archive page to play past dailies | v0.1 | **Has** | `archive/Archive.tsx` (`#66`) |
| Countdown to the next daily | v0.1 | **Has** | `Countdown.tsx` (SSR hydration mismatch fixed in `4b29628`). |
| Copy an emoji result grid to the clipboard | v0.1 | **Has** | `Share.tsx` |
| Share text includes every feedback column | v1.0.0 fix | **Has** | `Share.tsx` |
| Feedback tiles with higher/lower arrows | v0.1 | **Has** | `FeedbackRow.tsx` |
| Image obscured progressively and revealed with guesses | v0.1 | **Has** | Blur and grayscale (`ImagePanel.tsx`; `blur-xs` scale fixed in `c3d6dc1`). |
| Fuzzy search with already-guessed items disabled | v0.1 | **Has** | Fuse.js combobox (`PokemonSearch.tsx`). |
| Remaining-guesses indicator | v0.1 | **Has** | `Attempts.tsx` (renamed from `Guesses.tsx` in `#65`). |
| Light/dark/system theme | v0.1 | **Has** | `ThemeSwitch.tsx` (Base UI `DropdownMenu` in `#65`). |
| About page | v0.1 | **Has** | Minimal (`about/page.tsx`). |
| Idempotent daily creation | v0.3.4 | **Has** | `src/app/api/daily/route.ts` checks existing entries per mode and catches `P2002` cleanly. |
| Error tracking (Sentry) | v0.1.2 | **Has** | `instrumentation*.ts`, `sentry.*.config.ts`. |
| Analytics (Umami) | v0.1 | **Has** | `src/app/layout.tsx`. |
| Mode switch for daily and unlimited | v0.1 | **Has** | `ModeSwitch.tsx`. |
