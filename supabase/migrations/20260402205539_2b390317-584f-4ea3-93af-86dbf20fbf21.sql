
-- Create messages table for duo partner chat
CREATE TABLE public.duo_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.duo_messages ENABLE ROW LEVEL SECURITY;

-- Partners can view their own messages (sent or received)
CREATE POLICY "Users can view their duo messages"
ON public.duo_messages
FOR SELECT
TO authenticated
USING (
  auth.uid() = sender_id OR auth.uid() = receiver_id
);

-- Users can send messages only to their partner
CREATE POLICY "Users can send messages to partner"
ON public.duo_messages
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = sender_id
  AND are_partners(auth.uid(), receiver_id)
);

-- Users can mark messages as read
CREATE POLICY "Users can update messages sent to them"
ON public.duo_messages
FOR UPDATE
TO authenticated
USING (auth.uid() = receiver_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.duo_messages;
