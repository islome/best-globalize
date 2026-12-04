-- Vacancies live inside public.countries, in the `vacancies` jsonb column (a list per country).
-- Run once in Supabase → SQL Editor. Safe to run again: existing vacancies are never overwritten.
--
-- Each item of countries.vacancies looks like:
--   {
--     "title": "Payvandchi (Svarshik)",   -- Lavozim (required)
--     "gender": "Erkak",                  -- Jinsi
--     "age": "18–50",                     -- Yosh
--     "housing": "Ish beruvchidan",       -- Yashash uchun joy
--     "food": "Bor",                      -- Ovqat
--     "schedule": "5 kun / 8 soat",       -- Ish vaqti
--     "language": "Rus tili",             -- Til
--     "requirements": "...",              -- Talab / malaka
--     "salary": "$2,000 – 2,500 gacha",   -- Oylik maosh
--     "overtime": true,                   -- "over time bor"
--     "notes": "...",                     -- Izoh (kerakli hujjatlar)
--     "active": true                      -- false = hidden on the site
--   }
-- Edit them in Table Editor → countries → vacancies. The site refreshes about once a minute.

alter table public.countries
  add column if not exists vacancies jsonb not null default '[]'::jsonb;

-- Sweden: new country for the Mercedes Vito / Sprinter driver vacancy. Fill in the other details in Table Editor.
insert into public.countries (id, name, name_en, flag, short_description, salary, language, popular_jobs, benefits, documents, process)
values (
  'sweden', 'Shvetsiya', 'Sweden', '🇸🇪',
  'Skandinaviyadagi rivojlangan davlat — haydovchilar uchun yuqori maoshli vakansiyalar.',
  '$2400–3400', 'Rus / Ingliz tili',
  '["Haydovchi (Mercedes Vito / Sprinter)"]', '[]', '[]', '[]'
)
on conflict (id) do nothing;

update public.countries set vacancies = $json$[
  {
    "title": "Payvandchi (Svarshik)",
    "gender": "Erkak", "age": "18–50",
    "housing": "Ish beruvchidan", "food": "Bor (umumiyda qilinadi)",
    "schedule": "5 kun / 8 soat", "language": "Rus tili",
    "requirements": "Payvandlash bo‘yicha tajriba",
    "salary": "$2,000 – 2,500 gacha", "overtime": true,
    "notes": "Zagran pasport, ID pasport, ID prava (agar bo‘lsa), my.gov.uz dan yashash manzili ma’lumoti, Mail yoki Gmail manzil. Bo‘yi, vazni, 3,5×4,5 rasm (oq fonda)."
  },
  {
    "title": "Volkswagen zavodi",
    "gender": "Erkak", "age": "18–55",
    "housing": "Ish beruvchidan", "food": "Bor (umumiyda qilinadi)",
    "schedule": "5 kun / 8 soat", "language": "Rus tili",
    "requirements": "Tajriba suhbatda aniqlanadi",
    "salary": "$1,300 – 2,900 gacha", "overtime": true,
    "notes": "Zagran pasport, ID pasport, ID prava (agar bo‘lsa), my.gov.uz dan yashash manzili ma’lumoti, Mail yoki Gmail manzil. Bo‘yi, vazni, 3,5×4,5 rasm (oq fonda)."
  },
  {
    "title": "BOLT taksi haydovchisi",
    "gender": "Erkak", "age": "18–55",
    "housing": "Ish beruvchidan", "food": "Yo‘q",
    "schedule": "5 kun / 8 soat", "language": "Rus tili",
    "requirements": "B toifali haydovchilik guvohnomasi",
    "salary": "$1,200 dan boshlanadi", "overtime": true,
    "notes": "Zagran pasport, ID pasport, ID prava (agar bo‘lsa), my.gov.uz dan yashash manzili ma’lumoti, Mail yoki Gmail manzil. Bo‘yi, vazni, 3,5×4,5 rasm (oq fonda)."
  },
  {
    "title": "Dalnaboyshik / Yuk mashinasi haydovchisi",
    "gender": "Erkak", "age": "18–55",
    "housing": "Rasxod beriladi", "food": "Yo‘q",
    "schedule": "Chegaralanmagan", "language": "Rus tili",
    "requirements": "CE toifali haydovchilik guvohnomasi",
    "salary": "$2,200 – 3,500", "overtime": true,
    "notes": "Zagran pasport, ID pasport, ID prava (agar bo‘lsa), my.gov.uz dan yashash manzili ma’lumoti, Mail yoki Gmail manzil. Bo‘yi, vazni, 3,5×4,5 rasm (oq fonda)."
  }
]$json$::jsonb
where id = 'slovakia' and vacancies = '[]'::jsonb;

update public.countries set vacancies = $json$[
  {
    "title": "Haydovchi (Mercedes Vito / Sprinter)",
    "gender": "Erkak", "age": "18–55",
    "housing": "Ish beruvchi beradi (oylikdan ushlab qolinadi)", "food": "Yo‘q",
    "schedule": "5 kun / 8 soat", "language": "Rus tili, ingliz tili afzal",
    "requirements": "B toifali haydovchilik guvohnomasi",
    "salary": "$2,400 – 3,400 gacha", "overtime": true,
    "notes": "Zagran pasport, ID pasport, ID prava (agar bo‘lsa), my.gov.uz dan yashash manzili ma’lumoti, Mail yoki Gmail manzil. Bo‘yi, vazni, 3,5×4,5 rasm (oq fonda)."
  }
]$json$::jsonb
where id = 'sweden' and vacancies = '[]'::jsonb;
