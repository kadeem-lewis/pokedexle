-- CreateTable
CREATE TABLE "Queue" (
    "mode" TEXT NOT NULL PRIMARY KEY,
    "data" JSONB NOT NULL,
    "updatedAt" TEXT NOT NULL
);

-- RedefineTables
CREATE TABLE "new_Daily" (
    "day" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "pokemonId" INTEGER NOT NULL,

    PRIMARY KEY ("day", "mode")
);

INSERT INTO "new_Daily" ("day", "date", "mode", "pokemonId")
SELECT "day", "date", 'classic', "classicId" FROM "Daily";

INSERT INTO "new_Daily" ("day", "date", "mode", "pokemonId")
SELECT "day", "date", 'whosthatpokemon', "whosThatPokemonId" FROM "Daily";

DROP TABLE "Daily";
ALTER TABLE "new_Daily" RENAME TO "Daily";

-- CreateIndex
CREATE UNIQUE INDEX "Daily_date_mode_key" ON "Daily"("date", "mode");
