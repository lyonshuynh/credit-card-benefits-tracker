-- Run once in Supabase (SQL Editor) to enable your own card pictures. Safe to run more than once.
-- Pictures are small JPEGs (about 20-40 KB) resized in the browser before saving.
alter table public.user_cards
  add column if not exists image_data text
  check (image_data is null or (image_data like 'data:image/jpeg;base64,%' and length(image_data) < 300000));
