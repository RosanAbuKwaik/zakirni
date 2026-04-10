
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS streak_freeze boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS league text DEFAULT 'bronze',
  ADD COLUMN IF NOT EXISTS mood_today text DEFAULT null,
  ADD COLUMN IF NOT EXISTS chest_progress integer DEFAULT 0;
