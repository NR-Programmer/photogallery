-- Supabase grants EXECUTE on new functions to anon/authenticated explicitly,
-- so revoking from PUBLIC alone is not enough. Trigger functions must not be
-- callable through the Data API.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
