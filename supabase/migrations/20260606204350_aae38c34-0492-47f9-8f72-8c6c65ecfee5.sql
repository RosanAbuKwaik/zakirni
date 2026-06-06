
-- Trigger-only functions: should not be callable from API
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;

-- Helper functions: revoke from anon, keep for authenticated
REVOKE EXECUTE ON FUNCTION public.are_partners(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.get_partner_id(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.join_partnership_by_code(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.are_partners(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_partner_id(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.join_partnership_by_code(text) TO authenticated;
