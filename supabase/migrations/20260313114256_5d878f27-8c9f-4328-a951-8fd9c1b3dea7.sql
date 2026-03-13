ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hearts integer DEFAULT 5;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS max_hearts integer DEFAULT 5;