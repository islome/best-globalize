-- "Arizam qayerda?" (/status): each lead gets a short code; phone + code shows its status.
-- Run once in Supabase → SQL Editor. Safe to run again.

-- 1) Code column. Existing leads get their own random code too (the default is evaluated per row).
alter table public.users
  add column if not exists track_code text
  default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

create index if not exists users_number_track_code_idx on public.users (number, track_code);

-- 2) Lookup for the site. SELECT on users stays closed to the public; this function returns only
--    the first name, status, date and vacancy of the one lead matching BOTH phone and code.
create or replace function public.lead_status(p_number text, p_code text)
returns table (
  first_name text,
  status text,
  created_at timestamptz,
  vacancy_country text,
  vacancy_title text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    split_part(trim(u.full_name), ' ', 1),
    coalesce(u.status, 'kutmoqda'),
    u.created_at,
    u.vacancy_country,
    u.vacancy_title
  from public.users u
  where u.number = regexp_replace(p_number, '\D', '', 'g')
    and u.track_code = upper(trim(p_code))
  order by u.created_at desc
  limit 1
$$;

revoke all on function public.lead_status(text, text) from public;
grant execute on function public.lead_status(text, text) to anon, authenticated;
