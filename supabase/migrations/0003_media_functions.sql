-- Admin helpers for the media library.

-- How many places reference an image URL (used before deleting).
create or replace function public.media_usage(target_url text)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare n int := 0;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  select
      (select count(*) from projects       where cover_image_url = target_url)
    + (select count(*) from project_images where image_url = target_url)
    + (select count(*) from hero_slides    where image_url = target_url)
    + (select count(*) from services       where image_url = target_url)
    + (select count(*) from showcase_items where image_url = target_url)
    + (select count(*) from team_members   where photo_url = target_url)
    + (select count(*) from site_settings  where target_url in (logo_url, favicon_url, og_image_url))
    + (select count(*) from page_content   where content::text like '%' || to_json(target_url)::text || '%')
  into n;
  return n;
end $$;

-- Swap every reference of old_url for new_url across the site ("Replace image").
create or replace function public.replace_media_url(old_url text, new_url text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n int := 0; c int;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if new_url is null or length(new_url) = 0 then raise exception 'new_url required'; end if;
  update projects       set cover_image_url = new_url where cover_image_url = old_url; get diagnostics c = row_count; n := n + c;
  update project_images set image_url = new_url where image_url = old_url;             get diagnostics c = row_count; n := n + c;
  update hero_slides    set image_url = new_url where image_url = old_url;             get diagnostics c = row_count; n := n + c;
  update services       set image_url = new_url where image_url = old_url;             get diagnostics c = row_count; n := n + c;
  update showcase_items set image_url = new_url where image_url = old_url;             get diagnostics c = row_count; n := n + c;
  update team_members   set photo_url = new_url where photo_url = old_url;             get diagnostics c = row_count; n := n + c;
  update site_settings set
    logo_url     = case when logo_url = old_url then new_url else logo_url end,
    favicon_url  = case when favicon_url = old_url then new_url else favicon_url end,
    og_image_url = case when og_image_url = old_url then new_url else og_image_url end
  where old_url in (logo_url, favicon_url, og_image_url);                             get diagnostics c = row_count; n := n + c;
  update page_content
     set content = replace(content::text, to_json(old_url)::text, to_json(new_url)::text)::jsonb
   where content::text like '%' || to_json(old_url)::text || '%';                     get diagnostics c = row_count; n := n + c;
  return n;
end $$;

revoke all on function public.media_usage(text) from public, anon;
revoke all on function public.replace_media_url(text, text) from public, anon;
grant execute on function public.media_usage(text) to authenticated;
grant execute on function public.replace_media_url(text, text) to authenticated;
