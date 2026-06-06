
-- 1. Fix get_partner_id to require caller is the queried user
CREATE OR REPLACE FUNCTION public.get_partner_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE WHEN user_1 = _user_id THEN user_2 ELSE user_1 END
  FROM public.duo_partnerships
  WHERE (user_1 = _user_id OR user_2 = _user_id)
    AND status = 'active'
    AND _user_id = auth.uid()
  LIMIT 1;
$$;

-- 2. Drop overly broad SELECT pending invites policy
DROP POLICY IF EXISTS "Users can find pending invites" ON public.duo_partnerships;

-- 3. Tighten UPDATE policy: remove the pending+user_2-IS-NULL escalation path.
-- Joining is now done through a SECURITY DEFINER RPC below.
DROP POLICY IF EXISTS "Users can update their partnerships" ON public.duo_partnerships;
CREATE POLICY "Users can update their partnerships"
ON public.duo_partnerships
FOR UPDATE
TO authenticated
USING (auth.uid() = user_1 OR auth.uid() = user_2)
WITH CHECK (auth.uid() = user_1 OR auth.uid() = user_2);

-- 4. SECURITY DEFINER RPC to join a partnership using an invite code.
-- Only returns/updates the row matching the supplied code; prevents enumeration
-- and prevents claiming a partnership without knowing the code.
CREATE OR REPLACE FUNCTION public.join_partnership_by_code(_code text)
RETURNS public.duo_partnerships
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.duo_partnerships;
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO v_invite
  FROM public.duo_partnerships
  WHERE invite_code = _code
    AND status = 'pending'
    AND user_2 IS NULL
  LIMIT 1;

  IF v_invite.id IS NULL THEN
    RAISE EXCEPTION 'Invalid or already used invite code';
  END IF;

  IF v_invite.user_1 = v_uid THEN
    RAISE EXCEPTION 'Cannot join your own invite';
  END IF;

  UPDATE public.duo_partnerships
  SET user_2 = v_uid,
      status = 'active',
      updated_at = now()
  WHERE id = v_invite.id
  RETURNING * INTO v_invite;

  RETURN v_invite;
END;
$$;

GRANT EXECUTE ON FUNCTION public.join_partnership_by_code(text) TO authenticated;

-- 5. Tighten tasks UPDATE policy: partner can only update tasks assigned to them
DROP POLICY IF EXISTS "Users can update own and partner tasks" ON public.tasks;
CREATE POLICY "Users can update own and partner tasks"
ON public.tasks
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  OR (are_partners(auth.uid(), user_id) AND auth.uid() = assigned_to)
);
