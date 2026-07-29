ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS a11y_high_contrast boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS a11y_reduced_motion boolean NOT NULL DEFAULT false;