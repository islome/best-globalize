"use server";

import { getCountries } from "@/lib/countries";
import { VACANCY_INTENTION, goals, type LeadState } from "@/lib/leads";

const GENERIC_ERROR =
  "Xatolik yuz berdi. Iltimos, qayta urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.";

/**
 * Handles the "Ariza" form: saves the lead into the Supabase `users` table
 * (columns: full_name, number, intention).
 *
 * Two kinds of application:
 *  - plain: the person picks a goal; only full_name, number, intention are sent (unchanged).
 *  - vacancy: the form carries a vacancy id ("<country id>-<index>"). The vacancy is looked up here on the
 *    server (never trusted from the browser) and its country and title are saved too, in the
 *    vacancy_* columns (supabase/users_vacancy_columns.sql), so telegram-notify can show them.
 * The Telegram alert is sent by the existing notification set up on that table, not from here —
 * sending it here as well made every lead arrive twice.
 *
 * Uses `Prefer: return=minimal` — the equivalent of NOT calling `.select()` after `.insert()`:
 * RLS on `users` only allows INSERT (SELECT is closed), so asking for the inserted row back would fail.
 */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const name = String(formData.get("name") ?? "").trim();
  const number = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const vacancyId = String(formData.get("vacancy") ?? "").trim();
  const goal = vacancyId ? VACANCY_INTENTION : String(formData.get("goal") ?? "");

  const values = { name, goal };
  const errors: LeadState["errors"] = {};
  if (name.length < 2) errors.name = "Ism va familiyangizni kiriting";
  if (number.length !== 9) errors.phone = "Telefon raqamini to‘liq kiriting (9 ta raqam)";
  if (!vacancyId && !goals.includes(goal as (typeof goals)[number])) errors.goal = "Maqsadingizni tanlang";

  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, values, message: "Iltimos, maydonlarni tekshiring." };
  }

  let vacancy: VacancyFields | undefined;
  if (vacancyId) {
    try {
      vacancy = await findVacancy(vacancyId);
    } catch (err) {
      console.error("[lead] vacancy lookup:", err);
      return { status: "error", values, message: GENERIC_ERROR };
    }
    if (!vacancy) {
      return {
        status: "error",
        values,
        message: "Bu vakansiya endi mavjud emas. Iltimos, vakansiyalar ro‘yxatidan qayta tanlang.",
      };
    }
  }

  const lead = { name, number, goal, vacancy };
  try {
    await saveToSupabase(lead);
  } catch (err) {
    console.error("[lead] Supabase:", err);
    return { status: "error", values, message: GENERIC_ERROR };
  }

  return {
    status: "success",
    message: vacancy
      ? `Rahmat, ${name.split(" ")[0]}! ${vacancy.vacancy_country}dagi “${vacancy.vacancy_title}” vakansiyasiga arizangiz qabul qilindi — 24 soat ichida siz bilan bog‘lanamiz.`
      : `Rahmat, ${name.split(" ")[0]}! Arizangiz qabul qilindi — 24 soat ichida siz bilan bog‘lanamiz.`,
  };
}

type VacancyFields = {
  vacancy_country_id: string;
  vacancy_country: string;
  vacancy_title: string;
  vacancy_salary: string | null;
};
type Lead = { name: string; number: string; goal: string; vacancy?: VacancyFields };

async function findVacancy(id: string): Promise<VacancyFields | undefined> {
  for (const c of await getCountries()) {
    const v = c.vacancies.find((v) => v.id === id);
    if (v) return { vacancy_country_id: c.id, vacancy_country: c.name, vacancy_title: v.title, vacancy_salary: v.salary };
  }
}

async function saveToSupabase({ name, number, goal, vacancy }: Lead) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set");
  }

  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/users`, {
    method: "POST",
    headers: {
      apikey: key,
      // Legacy anon keys are JWTs and also go in Authorization; new `sb_publishable_…` keys must not.
      ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    // Plain applications send exactly the original three columns.
    body: JSON.stringify([{ full_name: name, number, intention: goal, ...vacancy }]),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase insert failed (${res.status}): ${detail}`);
  }
}
