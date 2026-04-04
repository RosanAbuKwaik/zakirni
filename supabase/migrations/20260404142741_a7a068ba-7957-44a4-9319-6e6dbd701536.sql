
-- Drop the old update policy
DROP POLICY "Users can update their partnerships" ON public.duo_partnerships;

-- Create a new update policy that allows joining pending partnerships
CREATE POLICY "Users can update their partnerships"
ON public.duo_partnerships
FOR UPDATE
TO authenticated
USING (
  (auth.uid() = user_1) 
  OR (auth.uid() = user_2) 
  OR (status = 'pending' AND user_2 IS NULL)
)
WITH CHECK (
  (auth.uid() = user_1) 
  OR (auth.uid() = user_2)
);
