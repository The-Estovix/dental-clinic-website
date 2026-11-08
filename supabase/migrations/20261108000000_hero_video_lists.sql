-- The hero can play several videos one after another, so the single video column becomes a list.
-- The old phone-only video column is dropped: phones play the same videos as desktop.
-- The existing desktop video is copied over first so nothing is lost.

alter table public.website_settings
  add column hero_video_urls text[] not null default '{}';

update public.website_settings
set hero_video_urls = case when hero_video_url is null then '{}' else array[hero_video_url] end;

alter table public.website_settings
  drop column hero_video_url,
  drop column hero_mobile_video_url;
