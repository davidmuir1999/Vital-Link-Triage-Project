-- Supabase exposes the public schema through its Data API (PostgREST/Realtime)
-- to anyone holding the anon key, which is shipped to the browser.
-- All reads and writes in the app go through Prisma, which connects as the
-- table owner and bypasses RLS. Only the bed board's Realtime subscription
-- uses the anon key, and it only needs to READ Patient and Bed.
--
-- This captures the access model that was previously configured by hand in
-- the Supabase dashboard, so fresh environments are secure by default.
-- Safe to re-run against a database that already has these settings.

-- 1. Row Level Security on every application table (no policy = no access).
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClinicalLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Ward" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Bed" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Patient" ENABLE ROW LEVEL SECURITY;

-- 2. Strip Data API privileges (these roles only exist on Supabase).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON "User", "ClinicalLog", "Ward", "Bed", "Patient", "_prisma_migrations" FROM anon;
    -- Realtime postgres_changes needs SELECT on the tables the board watches.
    GRANT SELECT ON "Bed", "Patient" TO anon;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON "User", "ClinicalLog", "Ward", "Bed", "Patient", "_prisma_migrations" FROM authenticated;
  END IF;
END
$$;

-- 3. Read-only policies for the Realtime subscription.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'Bed' AND cmd = 'SELECT'
    ) THEN
      CREATE POLICY "Realtime read access for beds" ON "Bed"
        FOR SELECT TO anon USING (true);
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'Patient' AND cmd = 'SELECT'
    ) THEN
      CREATE POLICY "Realtime read access for patients" ON "Patient"
        FOR SELECT TO anon USING (true);
    END IF;
  END IF;
END
$$;
