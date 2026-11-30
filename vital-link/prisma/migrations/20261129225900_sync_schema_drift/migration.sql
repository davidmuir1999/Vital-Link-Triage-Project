-- schema.prisma gained these changes without a migration (the production
-- database was updated directly), so databases built from migrations were
-- missing them and every triage admission failed. Written to be a no-op on
-- databases that already have them.

-- Patient.status (ACTIVE / DISCHARGED)
ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'ACTIVE';

-- ClinicalLog.authorId is optional ("System" entries), and deleting a user
-- keeps their notes rather than blocking the delete.
ALTER TABLE "ClinicalLog" ALTER COLUMN "authorId" DROP NOT NULL;
ALTER TABLE "ClinicalLog" DROP CONSTRAINT IF EXISTS "ClinicalLog_authorId_fkey";
ALTER TABLE "ClinicalLog" ADD CONSTRAINT "ClinicalLog_authorId_fkey"
  FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
