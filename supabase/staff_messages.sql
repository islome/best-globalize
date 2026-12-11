-- Admin → xodim xabarlari (/xabar) va ularning javoblari.
-- telegram-notify har bir yuborilgan xabarni shu yerga yozadi, xodim tugmani bosganda javobni saqlaydi.
-- /stats → "👥 Xodimlar" va soatlik eslatma shu jadvaldan o'qiydi.
-- Run once in Supabase → SQL Editor. Safe to run again.

create table if not exists public.staff_messages (
  id            bigint generated always as identity primary key,
  admin_id      bigint      not null,
  staff_id      bigint      not null,
  text          text        not null,
  tg_message_id bigint,                         -- xodim chatidagi xabar (eslatma shunga reply qiladi)
  sent_at       timestamptz not null default now(),
  reaction      text check (reaction in ('ok', 'no')),  -- ok = ✅ Tushundim, no = ❌ Bajara olmayman, null = ⏳
  reacted_at    timestamptz,
  reminded_at   timestamptz                     -- eslatma yuborilgan vaqt (bir marta)
);

create index if not exists staff_messages_staff_sent_idx on public.staff_messages (staff_id, sent_at desc);
create index if not exists staff_messages_pending_idx on public.staff_messages (sent_at) where reaction is null;

-- Faqat service role (telegram-notify) ishlatadi: RLS yoqilgan, policy yo'q → anon/authenticated kira olmaydi.
alter table public.staff_messages enable row level security;

-- ⏰ Soatlik eslatma: 2 soatdan beri javob bermagan xodimga bot bir marta eslatadi.
-- Funksiya o'zi faqat 08:00–21:00 (Toshkent) oralig'ida yuboradi, kechasi jim turadi.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'staff-reminders',
  '5 * * * *',  -- har soatning 5-daqiqasida
  $$
  select net.http_post(
    url     := 'https://ojhqnvlgqlxyiipzzneq.supabase.co/functions/v1/telegram-notify',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body    := '{"type": "STAFF_REMINDERS"}'::jsonb
  );
  $$
);
