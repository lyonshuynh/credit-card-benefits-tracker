-- Credit Card Benefits Tracker schema for Supabase.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.
-- Every table carries user_id and row-level security limits each user to their own rows.

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '',
  goal text not null default 'economy_travel'
    check (goal in ('premium_travel', 'economy_travel', 'hotels', 'simple_cash'))
);

create table if not exists public.user_cards (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id text not null,
  nickname text not null default '',
  custom_name text,
  fee_override numeric,
  program_override text,
  points_balance bigint not null default 0 check (points_balance >= 0),
  image_data text check (image_data is null or (image_data like 'data:image/jpeg;base64,%' and length(image_data) < 300000)),
  anniversary_mmdd text check (anniversary_mmdd is null or anniversary_mmdd ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  created_at timestamptz not null default now()
);
create index if not exists user_cards_user_idx on public.user_cards(user_id);

create table if not exists public.benefit_settings (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_card_id bigint not null references public.user_cards(id) on delete cascade,
  benefit_key text not null,
  included boolean,
  amount_override numeric check (amount_override is null or amount_override >= 0),
  reset_mmdd text check (reset_mmdd is null or reset_mmdd ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  primary key (user_card_id, benefit_key)
);

create table if not exists public.custom_benefits (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_card_id bigint not null references public.user_cards(id) on delete cascade,
  benefit_key text not null,
  name text not null,
  amount numeric not null check (amount >= 0),
  frequency text not null check (frequency in ('monthly', 'quarterly', 'semiannual', 'annual', 'multiyear', 'onetime')),
  category text not null default 'other',
  description text,
  primary key (user_card_id, benefit_key)
);

create table if not exists public.benefit_usage (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  user_card_id bigint not null references public.user_cards(id) on delete cascade,
  benefit_key text not null,
  year int not null,
  period int not null check (period between 0 and 11),
  amount numeric not null check (amount >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_card_id, benefit_key, year, period)
);

create table if not exists public.program_settings (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  program_id text not null,
  cpp numeric check (cpp is null or cpp > 0),
  primary key (user_id, program_id)
);

-- Row-level security: owner-only access on every table.
do $$
declare t text;
begin
  foreach t in array array['profiles', 'user_cards', 'benefit_settings', 'custom_benefits', 'benefit_usage', 'program_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "owner access" on public.%I', t);
    execute format(
      'create policy "owner access" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t
    );
  end loop;
end $$;

-- Child rows must reference a card the same user owns.
create or replace function public.check_card_owner() returns trigger
language plpgsql security invoker as $$
begin
  if not exists (select 1 from public.user_cards c where c.id = new.user_card_id and c.user_id = new.user_id) then
    raise exception 'card not found';
  end if;
  return new;
end $$;

drop trigger if exists benefit_settings_owner on public.benefit_settings;
create trigger benefit_settings_owner before insert or update on public.benefit_settings
  for each row execute function public.check_card_owner();
drop trigger if exists custom_benefits_owner on public.custom_benefits;
create trigger custom_benefits_owner before insert or update on public.custom_benefits
  for each row execute function public.check_card_owner();
drop trigger if exists benefit_usage_owner on public.benefit_usage;
create trigger benefit_usage_owner before insert or update on public.benefit_usage
  for each row execute function public.check_card_owner();

-- Make sure the API roles can reach the tables (RLS above still restricts rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles, public.user_cards, public.benefit_settings,
  public.custom_benefits, public.benefit_usage, public.program_settings
  to authenticated;
revoke all on
  public.profiles, public.user_cards, public.benefit_settings,
  public.custom_benefits, public.benefit_usage, public.program_settings
  from anon;
