-- AlterTable: Additive, nullable stat boxes JSON for FranchisePage
ALTER TABLE "FranchisePage" ADD COLUMN IF NOT EXISTS "statBoxes" JSONB;
