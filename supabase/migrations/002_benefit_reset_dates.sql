-- Run once in Supabase (SQL Editor) if you created the tables before Dec 2026.
-- Adds card anniversary dates and per-benefit reset dates. Safe to run more than once.
alter table public.user_cards
  add column if not exists anniversary_mmdd text
  check (anniversary_mmdd is null or anniversary_mmdd ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$');

alter table public.benefit_settings
  add column if not exists reset_mmdd text
  check (reset_mmdd is null or reset_mmdd ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$');
