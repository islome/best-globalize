"use server";

import { goals, type LeadState } from "@/lib/leads";

const GENERIC_ERROR =
  "Xatolik yuz berdi. Iltimos, qayta urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.";

/**
 * Saves a lead from the "Ariza" form into the Supabase `users` table
 * (columns: full_name, number, intention).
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

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error(
      "[lead] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set — lead was not saved."
    );
    return { status: "error", values, message: GENERIC_ERROR };
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/users`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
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
  } catch (err) {
    console.error("[lead] Error:", err);
    return { status: "error", values, message: GENERIC_ERROR };
  }

  return {
    status: "success",
    message: `Rahmat, ${name.split(" ")[0]}! Arizangiz qabul qilindi — 24 soat ichida siz bilan bog‘lanamiz.`,
  };
}
