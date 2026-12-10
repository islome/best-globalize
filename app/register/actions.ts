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

  const lead = { name, number, goal, vacancy, code: trackCode() };
  let code: string | undefined;
  try {
    code = await saveToSupabase(lead);
  } catch (err) {
    console.error("[lead] Supabase:", err);
    return { status: "error", values, message: GENERIC_ERROR };
  }

  return {
    status: "success",
    code,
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
type Lead = { name: string; number: string; goal: string; vacancy?: VacancyFields; code: string };

/** 6-character code for "Arizam qayerda?" — no 0/O/1/I so it is easy to read out over the phone. */
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function trackCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

async function findVacancy(id: string): Promise<VacancyFields | undefined> {
  for (const c of await getCountries()) {
    const v = c.vacancies.find((v) => v.id === id);
    if (v) return { vacancy_country_id: c.id, vacancy_country: c.name, vacancy_title: v.title, vacancy_salary: v.salary };
  }
}

/** Saves the lead; returns its tracking code, or undefined if the track_code column doesn't exist yet. */
async function saveToSupabase({ name, number, goal, vacancy, code }: Lead): Promise<string | undefined> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set");
  }

  const insert = (row: Record<string, unknown>) =>
    fetch(`${url.replace(/\/$/, "")}/rest/v1/users`, {
      method: "POST",
      headers: {
        apikey: key,
        // Legacy anon keys are JWTs and also go in Authorization; new `sb_publishable_…` keys must not.
        ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify([row]),
      cache: "no-store",
    });

  const row = { full_name: name, number, intention: goal, ...vacancy };
  // track_code: supabase/users_track_code.sql
  let res = await insert({ ...row, track_code: code });
  let saved: string | undefined = code;

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    // Column not created yet (SQL not run) → never lose the lead; save it without a code.
    if (!detail.includes("track_code")) throw new Error(`Supabase insert failed (${res.status}): ${detail}`);
    console.warn("[lead] track_code column missing — run supabase/users_track_code.sql");
    res = await insert(row);
    saved = undefined;
    if (!res.ok) {
      const detail2 = await res.text().catch(() => "");
      throw new Error(`Supabase insert failed (${res.status}): ${detail2}`);
    }
  }
  return saved;
}
