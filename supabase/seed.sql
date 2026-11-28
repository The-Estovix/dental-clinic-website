-- Seed data for local development and the first hosted deploy. Mirrors src/data/placeholder.
-- Every row has is_placeholder = true: nothing here is confirmed by the owner yet.
-- Addresses and the clinic name come from the current site; phones, emails and links are fake.
-- No testimonials are seeded: none are invented.

insert into public.website_settings (
  clinic_name, tagline, hero_heading, hero_description,
  hero_primary_cta_label, hero_primary_cta_href,
  hero_secondary_cta_label, hero_secondary_cta_href, hero_poster_alt,
  highlights, about_heading, about_paragraphs,
  email, whatsapp_number, instagram_url, facebook_url, is_placeholder
) values (
  'Diligent Dental Studio', 'Counting smiles ahead.',
  'Gentle, specialist dental care.',
  'Thoughtful treatment for the whole family, in a calm and friendly clinic.',
  'Book Appointment', '/book-appointment', 'Our treatments', '/#treatments', 'Inside the clinic',
  '[]', 'Care that takes its time',
  array[
    'Diligent Dental Studio offers dental care built around comfort, clear explanations and results that last.',
    'This is placeholder copy. The clinic''s own story replaces it once the client supplies and approves it.'
  ],
  'hello@example.com', '910000000000',
  'https://www.instagram.com/', 'https://www.facebook.com/', true
);

insert into public.branches (name, slug, address, phones, email, map_url, opening_hours, is_published, sort_order)
values
  ('Kottayam', 'kottayam', 'Kaipuzha, near Town Hall, Kottayam 686001',
   array['+91 00000 00001'], 'kottayam@example.com', 'https://maps.google.com/',
   '[{"days":"Monday to Saturday","hours":"10:00 am to 7:30 pm"},{"days":"Sunday","hours":"By appointment"}]',
   true, 1),
  ('Kochi', 'kochi', 'Gold Souk Grande, Kakkanad, Kochi 682030',
   array['+91 00000 00002'], 'kochi@example.com', 'https://maps.google.com/',
   '[{"days":"Monday to Saturday","hours":"10:00 am to 7:30 pm"},{"days":"Sunday","hours":"By appointment"}]',
   true, 2);

insert into public.services (title, slug, short_description, is_published, sort_order) values
  ('General dentistry', 'general-dentistry', 'Check-ups, cleaning and fillings to keep your teeth healthy.', true, 1),
  ('Cosmetic dentistry', 'cosmetic-dentistry', 'Whitening and smile design for a brighter smile.', true, 2),
  ('Orthodontics', 'orthodontics', 'Braces and aligners to straighten teeth.', true, 3),
  ('Dental implants', 'dental-implants', 'Lasting replacements for missing teeth.', true, 4),
  ('Root canal treatment', 'root-canal-treatment', 'Gentle treatment to save a painful or infected tooth.', true, 5),
  ('Children''s dentistry', 'childrens-dentistry', 'Friendly, careful dental care for young patients.', true, 6);

-- Kottayam offers everything; Kochi the first four.
insert into public.branch_services (branch_id, service_id)
select b.id, s.id
from public.branches b
join public.services s on b.slug = 'kottayam' or s.sort_order <= 4;

insert into public.doctors (name, qualifications, specialization, is_published, sort_order) values
  ('Doctor One', 'Qualification to be confirmed', 'General dentistry', true, 1),
  ('Doctor Two', 'Qualification to be confirmed', 'Orthodontics', true, 2),
  ('Doctor Three', 'Qualification to be confirmed', 'Dental implants', true, 3),
  ('Doctor Four', 'Qualification to be confirmed', 'Children''s dentistry', true, 4);

insert into public.doctor_branches (doctor_id, branch_id)
select d.id, b.id
from (values
  ('Doctor One', 'kottayam'), ('Doctor One', 'kochi'), ('Doctor Two', 'kochi'),
  ('Doctor Three', 'kottayam'), ('Doctor Four', 'kottayam')
) as m (doctor, branch)
join public.doctors d on d.name = m.doctor
join public.branches b on b.slug = m.branch;

-- No files yet: the gallery shows labelled placeholder tiles.
insert into public.website_media (type, category, caption, is_published, sort_order) values
  ('image', 'Clinic', 'Reception area', true, 1),
  ('image', 'Clinic', 'Treatment room', true, 2),
  ('image', 'Clinic', 'Waiting lounge', true, 3),
  ('image', 'Treatments', 'Check-up in progress', true, 4),
  ('image', 'Treatments', 'Orthodontic consultation', true, 5),
  ('image', 'Smiles', 'Before and after (placeholder)', true, 6);
