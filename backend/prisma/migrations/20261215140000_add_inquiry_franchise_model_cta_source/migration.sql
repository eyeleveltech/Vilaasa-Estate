-- AlterTable: Additive, nullable franchise lead attribution
ALTER TABLE "Inquiry" ADD COLUMN IF NOT EXISTS "franchiseModel" TEXT;
ALTER TABLE "Inquiry" ADD COLUMN IF NOT EXISTS "ctaSource" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Inquiry_franchiseModel_idx" ON "Inquiry"("franchiseModel");
