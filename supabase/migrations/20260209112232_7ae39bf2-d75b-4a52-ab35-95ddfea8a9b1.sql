
-- Create custom rewards table
CREATE TABLE public.custom_rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '🎁',
  required_points INTEGER NOT NULL DEFAULT 100,
  claimed BOOLEAN NOT NULL DEFAULT false,
  claimed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.custom_rewards ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own rewards"
ON public.custom_rewards FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own rewards"
ON public.custom_rewards FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own rewards"
ON public.custom_rewards FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own rewards"
ON public.custom_rewards FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_custom_rewards_updated_at
BEFORE UPDATE ON public.custom_rewards
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
