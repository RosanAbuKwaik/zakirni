
-- Create duo_partnerships table
CREATE TABLE public.duo_partnerships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_1 UUID NOT NULL,
  user_2 UUID,
  invite_code TEXT NOT NULL UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add assigned_to column to tasks
ALTER TABLE public.tasks ADD COLUMN assigned_to UUID;

-- Enable RLS on duo_partnerships
ALTER TABLE public.duo_partnerships ENABLE ROW LEVEL SECURITY;

-- Policies for duo_partnerships
CREATE POLICY "Users can view their partnerships"
ON public.duo_partnerships FOR SELECT TO authenticated
USING (auth.uid() = user_1 OR auth.uid() = user_2);

CREATE POLICY "Users can create partnerships"
ON public.duo_partnerships FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_1);

CREATE POLICY "Users can update their partnerships"
ON public.duo_partnerships FOR UPDATE TO authenticated
USING (auth.uid() = user_1 OR auth.uid() = user_2);

CREATE POLICY "Users can delete their partnerships"
ON public.duo_partnerships FOR DELETE TO authenticated
USING (auth.uid() = user_1);

-- Allow anyone authenticated to find invite codes (for joining)
CREATE POLICY "Users can find pending invites"
ON public.duo_partnerships FOR SELECT TO authenticated
USING (status = 'pending');

-- Function to get partner's user_id
CREATE OR REPLACE FUNCTION public.get_partner_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN user_1 = _user_id THEN user_2
    ELSE user_1
  END
  FROM public.duo_partnerships
  WHERE (user_1 = _user_id OR user_2 = _user_id)
    AND status = 'active'
  LIMIT 1
$$;

-- Function to check if two users are partners
CREATE OR REPLACE FUNCTION public.are_partners(_user_id_1 UUID, _user_id_2 UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.duo_partnerships
    WHERE status = 'active'
      AND ((user_1 = _user_id_1 AND user_2 = _user_id_2) OR (user_1 = _user_id_2 AND user_2 = _user_id_1))
  )
$$;

-- Update tasks RLS: allow partners to view each other's tasks
DROP POLICY IF EXISTS "Users can view their own tasks" ON public.tasks;
CREATE POLICY "Users can view own and partner tasks"
ON public.tasks FOR SELECT TO authenticated
USING (
  auth.uid() = user_id 
  OR public.are_partners(auth.uid(), user_id)
);

-- Allow partners to complete each other's tasks
DROP POLICY IF EXISTS "Users can update their own tasks" ON public.tasks;
CREATE POLICY "Users can update own and partner tasks"
ON public.tasks FOR UPDATE TO authenticated
USING (
  auth.uid() = user_id 
  OR public.are_partners(auth.uid(), user_id)
);

-- Update profiles RLS: allow partners to view each other's profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view own and partner profiles"
ON public.profiles FOR SELECT TO authenticated
USING (
  auth.uid() = user_id 
  OR public.are_partners(auth.uid(), user_id)
);

-- Enable realtime for duo_partnerships
ALTER PUBLICATION supabase_realtime ADD TABLE public.duo_partnerships;
