-- Recherche sans tenir compte des accents (« pate » trouve « pâte »)
CREATE EXTENSION IF NOT EXISTS unaccent;

-- CreateEnum
CREATE TYPE "FoodSource" AS ENUM ('ciqual', 'open_food_facts', 'user');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('visible', 'hidden');

-- CreateTable
CREATE TABLE "foods" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT,
    "source" "FoodSource" NOT NULL,
    "barcode" TEXT,
    "ciqual_code" TEXT,
    "kcal" DOUBLE PRECISION NOT NULL,
    "protein_g" DOUBLE PRECISION,
    "carbs_g" DOUBLE PRECISION,
    "fat_g" DOUBLE PRECISION,
    "fiber_g" DOUBLE PRECISION,
    "sugars_g" DOUBLE PRECISION,
    "saturated_fat_g" DOUBLE PRECISION,
    "salt_g" DOUBLE PRECISION,
    "serving_label" TEXT,
    "serving_g" DOUBLE PRECISION,
    "status" "ContentStatus" NOT NULL DEFAULT 'visible',
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "foods_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "foods_barcode_key" ON "foods"("barcode");

-- CreateIndex
CREATE UNIQUE INDEX "foods_ciqual_code_key" ON "foods"("ciqual_code");

-- CreateIndex
CREATE INDEX "foods_created_by_id_idx" ON "foods"("created_by_id");

-- AddForeignKey
ALTER TABLE "foods" ADD CONSTRAINT "foods_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

