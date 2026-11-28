-- Booking moved from a homepage section to its own page, so the old anchor link no longer works.
update public.website_settings
set hero_primary_cta_href = '/book-appointment'
where hero_primary_cta_href = '/#appointment';
