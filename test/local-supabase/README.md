# Local test backend (testing only — not used in production)

Used to run the automated tests without a cloud Supabase project:
Postgres 16 + PostgREST v12 + GoTrue (supabase/auth v2.164) behind `gateway.mjs`,
which serves `/rest/v1`, `/auth/v1` and emulates the Storage upload/delete/public-read endpoints
while enforcing the real `storage.objects` RLS policies from `0001_schema.sql`.
Run `local-storage-schema.sql` before the migrations so the storage tables exist.
In production, use a real Supabase project (see the main README).
