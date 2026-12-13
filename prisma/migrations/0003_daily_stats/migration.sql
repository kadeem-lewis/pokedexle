-- CreateTable
CREATE TABLE "DailyStats" (
    "day" INTEGER NOT NULL,
    "mode" TEXT NOT NULL,
    "plays" INTEGER NOT NULL DEFAULT 0,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "guesses" JSONB NOT NULL,
    "updatedAt" TEXT NOT NULL,

    PRIMARY KEY ("day", "mode"),
    CONSTRAINT "DailyStats_day_mode_fkey" FOREIGN KEY ("day", "mode") REFERENCES "Daily" ("day", "mode") ON DELETE CASCADE ON UPDATE CASCADE
);
