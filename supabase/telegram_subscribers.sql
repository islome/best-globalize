-- Telegram lead alerts: one-time invite codes + subscribers.
-- Run once in Supabase → SQL Editor.
--
-- RLS is enabled with NO policies, so the public anon key cannot read or write
-- these tables at all. Only the server (SUPABASE_SERVICE_ROLE_KEY) can.

create table if not exists public.telegram_invites (
  code_hash   text primary key,               -- sha256 of the code; the code itself is never stored
  created_by  bigint      not null,           -- admin chat id
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  used_by     bigint,
  used_at     timestamptz
);

create table if not exists public.telegram_subscribers (
  chat_id     bigint primary key,
  name        text,
  username    text,
  created_at  timestamptz not null default now()
);

alter table public.telegram_invites     enable row level security;
alter table public.telegram_subscribers enable row level security;

revoke all on public.telegram_invites     from anon, authenticated;
revoke all on public.telegram_subscribers from anon, authenticated;
