-- Every Telegram copy of a lead alert: {"<chat_id>": <message_id>, ...}.
-- telegram-notify uses it to update all copies when a lead is completed, changed or deleted.
-- Run once in Supabase → SQL Editor. Safe to run again.
alter table public.users
  add column if not exists tg_messages jsonb not null default '{}'::jsonb;
