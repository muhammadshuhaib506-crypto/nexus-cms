-- =====================================================================
-- Nexus Architecture & Interior — CMS schema
-- Run once on a fresh Supabase project (SQL editor or `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Admins & authorization
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- updated_at helper
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Activity log (powers "Recent updates" on the dashboard)
-- ---------------------------------------------------------------------
create table if not exists public.activity_log (
  id         bigserial primary key,
  entity     text not null,
  action     text not null,
  label      text,
  created_at timestamptz not null default now()
);

create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rec   jsonb;
  lbl   text;
begin
  rec := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  lbl := coalesce(rec->>'name', rec->>'title', rec->>'attribution', rec->>'caption',
                  rec->>'key', rec->>'filename', rec->>'full_name', rec->>'site_name');
  insert into public.activity_log(entity, action, label)
  values (tg_table_name, lower(tg_op), left(lbl, 140));
  return null;
end $$;

-- ---------------------------------------------------------------------
-- Website settings (single row)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id               int primary key default 1 check (id = 1),
  site_name        text not null,
  short_name       text not null,
  tagline          text not null default '',
  description      text not null default '',
  logo_url         text,
  favicon_url      text,
  phone            text,
  landline         text,
  email            text,
  address          text,
  hours            text,
  contact_note     text,
  whatsapp_number  text,
  whatsapp_message text,
  instagram_url    text,
  facebook_url     text,
  youtube_url      text,
  footer_tags      text default 'Architecture · Interiors · Landscape · Renovation',
  seo_title        text,
  seo_description  text,
  og_image_url     text,
  updated_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Page content (structured JSON per page; edited through typed forms)
-- ---------------------------------------------------------------------
create table if not exists public.page_content (
  key        text primary key,
  content    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Homepage slider
-- ---------------------------------------------------------------------
create table if not exists public.hero_slides (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null,
  title      text not null,
  text       text not null default '',
  sort_order int  not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique check (char_length(name) between 2 and 80),
  sort_order int  not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text not null check (char_length(name) between 2 and 140),
  category_id     uuid references public.categories(id) on delete set null,
  status          text not null default 'Completed' check (status in ('Completed','Design Study')),
  location        text not null default '',
  year            text not null default '',
  completion_date date,
  cover_image_url text,
  summary         text not null default '',
  overview        text not null default '',
  concept         text not null default '',
  highlights      text[] not null default '{}',
  interior        text not null default '',
  materials       text not null default '',
  is_published    boolean not null default false,
  is_featured     boolean not null default false,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists projects_category_idx on public.projects(category_id);

create table if not exists public.project_images (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url  text not null,
  caption    text not null default '',
  sort_order int  not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists project_images_project_idx on public.project_images(project_id, sort_order);

-- ---------------------------------------------------------------------
-- Services, testimonials, team, awards, homepage showcases
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  image_url   text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.testimonials (
  id          uuid primary key default gen_random_uuid(),
  quote       text not null,
  attribution text not null,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.team_members (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  designation text not null default '',
  message     text not null default '',
  photo_url   text,
  is_founder  boolean not null default false,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.awards (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  year        text not null default '',
  description text not null default '',
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.showcase_items (
  id         uuid primary key default gen_random_uuid(),
  section    text not null check (section in ('interior','exterior')),
  image_url  text not null,
  title      text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Media library
-- ---------------------------------------------------------------------
create table if not exists public.media (
  id           uuid primary key default gen_random_uuid(),
  url          text not null unique,
  storage_path text,              -- null for images bundled with the site build
  filename     text not null,
  alt          text not null default '',
  mime_type    text,
  size_bytes   bigint,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Enquiries (contact form)
-- ---------------------------------------------------------------------
create table if not exists public.enquiries (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null check (char_length(full_name) between 2 and 100),
  email            text not null check (char_length(email) <= 255 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone            text not null check (char_length(phone) between 7 and 20),
  project_type     text not null check (char_length(project_type) <= 100),
  project_location text not null check (char_length(project_location) between 2 and 150),
  budget           text not null check (char_length(budget) <= 60),
  start_date       text not null default '' check (char_length(start_date) <= 40),
  brief            text not null check (char_length(brief) between 20 and 3000),
  status           text not null default 'new' check (status in ('new','contacted','closed')),
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['site_settings','page_content','hero_slides','categories','projects',
                           'project_images','services','testimonials','team_members','awards','showcase_items']
  loop
    execute format('drop trigger if exists trg_touch on public.%I', t);
    execute format('create trigger trg_touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;

  foreach t in array array['site_settings','page_content','hero_slides','categories','projects',
                           'services','testimonials','team_members','awards','showcase_items','media']
  loop
    execute format('drop trigger if exists trg_log on public.%I', t);
    execute format('create trigger trg_log after insert or update or delete on public.%I for each row execute function public.log_activity()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.admin_users    enable row level security;
alter table public.activity_log   enable row level security;
alter table public.site_settings  enable row level security;
alter table public.page_content   enable row level security;
alter table public.hero_slides    enable row level security;
alter table public.categories     enable row level security;
alter table public.projects       enable row level security;
alter table public.project_images enable row level security;
alter table public.services       enable row level security;
alter table public.testimonials   enable row level security;
alter table public.team_members   enable row level security;
alter table public.awards         enable row level security;
alter table public.showcase_items enable row level security;
alter table public.media          enable row level security;
alter table public.enquiries      enable row level security;

-- Admin table: an admin can see who the admins are; nobody can write via the API.
drop policy if exists admin_users_read on public.admin_users;
create policy admin_users_read on public.admin_users for select to authenticated using (public.is_admin());

drop policy if exists activity_admin_read on public.activity_log;
create policy activity_admin_read on public.activity_log for select to authenticated using (public.is_admin());

-- Public-readable content tables: anyone reads, admins write.
do $$
declare t text;
begin
  foreach t in array array['site_settings','page_content','categories','services','testimonials',
                           'team_members','awards','showcase_items','hero_slides']
  loop
    execute format('drop policy if exists %I on public.%I', t||'_public_read', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t||'_public_read', t);
    execute format('drop policy if exists %I on public.%I', t||'_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t||'_admin_write', t);
  end loop;
end $$;

-- Projects: public sees published only; admins see and change everything.
drop policy if exists projects_public_read on public.projects;
create policy projects_public_read on public.projects for select to anon, authenticated
  using (is_published or public.is_admin());
drop policy if exists projects_admin_write on public.projects;
create policy projects_admin_write on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists project_images_public_read on public.project_images;
create policy project_images_public_read on public.project_images for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and (p.is_published or public.is_admin())));
drop policy if exists project_images_admin_write on public.project_images;
create policy project_images_admin_write on public.project_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists media_admin_all on public.media;
create policy media_admin_all on public.media for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Enquiries: visitors may only INSERT; admins read/update/delete.
drop policy if exists enquiries_insert on public.enquiries;
create policy enquiries_insert on public.enquiries for insert to anon, authenticated with check (status = 'new');
drop policy if exists enquiries_admin on public.enquiries;
create policy enquiries_admin on public.enquiries for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Tight grants (RLS is the real gate, but anon never needs write on content).
revoke all on public.admin_users, public.activity_log from anon;
revoke insert, update, delete on public.site_settings, public.page_content, public.hero_slides,
  public.categories, public.projects, public.project_images, public.services, public.testimonials,
  public.team_members, public.awards, public.showcase_items, public.media from anon;
revoke select, update, delete on public.enquiries from anon;
revoke all on public.media from anon;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------
-- Storage bucket for uploads (public read, admin write)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists media_bucket_public_read on storage.objects;
create policy media_bucket_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
drop policy if exists media_bucket_admin_insert on storage.objects;
create policy media_bucket_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_bucket_admin_update on storage.objects;
create policy media_bucket_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_bucket_admin_delete on storage.objects;
create policy media_bucket_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
