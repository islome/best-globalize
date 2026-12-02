"use server";

import { goals, type LeadState } from "@/lib/leads";
import { broadcast, escapeHtml } from "@/lib/telegram";

const GENERIC_ERROR =
  "Xatolik yuz berdi. Iltimos, qayta urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.";

/**
 * Handles the "Ariza" form: saves the lead into the Supabase `users` table
 * (columns: full_name, number, intention) and sends it to Telegram.
 *
 * Uses `Prefer: return=minimal` — the equivalent of NOT calling `.select()` after `.insert()`:
 * RLS on `users` only allows INSERT (SELECT is closed), so asking for the inserted row back would fail.
 */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const name = String(formData.get("name") ?? "").trim();
  const number = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const goal = String(formData.get("goal") ?? "");

  const values = { name, goal };
  const errors: LeadState["errors"] = {};
  if (name.length < 2) errors.name = "Ism va familiyangizni kiriting";
  if (number.length !== 9) errors.phone = "Telefon raqamini to‘liq kiriting (9 ta raqam)";
  if (!goals.includes(goal as (typeof goals)[number])) errors.goal = "Maqsadingizni tanlang";

  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, values, message: "Iltimos, maydonlarni tekshiring." };
  }

  const lead = { name, number, goal };
  const [db, tg] = await Promise.allSettled([saveToSupabase(lead), sendToTelegram(lead)]);
  if (db.status === "rejected") console.error("[lead] Supabase:", db.reason);
  if (tg.status === "rejected") console.error("[lead] Telegram:", tg.reason);

  // The lead counts as received if at least one channel got it.
  if (db.status === "rejected" && tg.status === "rejected") {
    return { status: "error", values, message: GENERIC_ERROR };
  }

  return {
    status: "success",
    message: `Rahmat, ${name.split(" ")[0]}! Arizangiz qabul qilindi — 24 soat ichida siz bilan bog‘lanamiz.`,
  };
}

type Lead = { name: string; number: string; goal: string };

async function saveToSupabase({ name, number, goal }: Lead) {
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
    body: JSON.stringify([{ full_name: name, number, intention: goal }]),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase insert failed (${res.status}): ${detail}`);
  }
}

/** Sends the lead to the admins and every subscribed staff member (see lib/telegram.ts). */
async function sendToTelegram({ name, number, goal }: Lead) {
  const phone = `+998 ${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5, 7)} ${number.slice(7)}`;
  await broadcast(
    [
      "🆕 <b>Yangi ariza</b>",
      "",
      `👤 <b>Ism:</b> ${escapeHtml(name)}`,
      `📞 <b>Telefon:</b> ${phone}`,
      `🎯 <b>Maqsad:</b> ${escapeHtml(goal)}`,
    ].join("\n")
  );
}
