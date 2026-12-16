-- AlterTable: Additive, nullable gallery label for FranchisePage
ALTER TABLE "FranchisePage" ADD COLUMN IF NOT EXISTS "galleryLabel" TEXT;
