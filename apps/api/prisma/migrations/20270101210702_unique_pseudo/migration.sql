-- Type texte qui ignore les majuscules : « Lou » et « lou » sont le même pseudo
CREATE EXTENSION IF NOT EXISTS citext;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "pseudo" SET DATA TYPE CITEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_pseudo_key" ON "users"("pseudo");
