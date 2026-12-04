-- Applications made through a vacancy ("Ariza qoldirish" on a vacancy card) store which vacancy it was.
-- Run once in Supabase → SQL Editor. Safe to run again.
--
-- Plain applications (the general "Ariza" form) leave these columns empty (NULL), exactly as before.
-- telegram-notify can tell the two apart with:  record.vacancy_title != null  → vacancy application.

alter table public.users
  add column if not exists vacancy_country_id text,  -- countries.id, e.g. 'slovakia'
  add column if not exists vacancy_country    text,  -- country name at the time of applying, e.g. 'Slovakiya'
  add column if not exists vacancy_title      text,  -- job title, e.g. 'Payvandchi (Svarshik)'
  add column if not exists vacancy_salary     text;  -- salary text shown on the vacancy, e.g. '$2,000 – 2,500 gacha'
