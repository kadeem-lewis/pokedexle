-- CreateTable
CREATE TABLE "Daily" (
    "day" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "classicId" INTEGER NOT NULL,
    "whosThatPokemonId" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Daily_date_key" ON "Daily"("date");

-- CreateIndex
CREATE UNIQUE INDEX "Daily_classicId_key" ON "Daily"("classicId");

-- CreateIndex
CREATE UNIQUE INDEX "Daily_whosThatPokemonId_key" ON "Daily"("whosThatPokemonId");
