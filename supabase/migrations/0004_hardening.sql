-- Security hardening (Supabase advisor findings).
-- Trigger functions don't need to be callable through the API.
alter function public.touch_updated_at() set search_path = public;
revoke execute on function public.log_activity() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
