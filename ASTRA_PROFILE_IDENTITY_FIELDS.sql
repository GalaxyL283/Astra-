-- ASTRA NØVA: editable identity fields
-- Safe to run more than once. This does not modify authentication or account roles.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS blood_group TEXT,
  ADD COLUMN IF NOT EXISTS mother_tongue TEXT,
  ADD COLUMN IF NOT EXISTS religion TEXT;

COMMENT ON COLUMN public.profiles.blood_group IS 'User-editable blood group label for the ASTRA identity card.';
COMMENT ON COLUMN public.profiles.mother_tongue IS 'User-editable mother tongue for the ASTRA identity card.';
COMMENT ON COLUMN public.profiles.religion IS 'User-editable religion label for the ASTRA identity card.';
