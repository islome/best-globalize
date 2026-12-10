"use server";

import type { StatusState } from "@/lib/lead-status";

const GENERIC_ERROR = "Xatolik yuz berdi. Iltimos, qayta urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.";

/**
 * Looks up one lead by phone + tracking code through the `lead_status` Postgres function
 * (supabase/users_track_code.sql). SELECT on `users` stays closed; the function returns only
 * first name, status, date and vacancy — and only when BOTH phone and code match.
 */
export async function checkStatus(_prev: StatusState, formData: FormData): Promise<StatusState> {
  const number = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const code = String(formData.get("code") ?? "").trim().toUpperCase().replace(/\s/g, "");
  const values = { phone: number, code };

  const errors: StatusState["errors"] = {};
  if (number.length !== 9) errors.phone = "Telefon raqamini to‘liq kiriting (9 ta raqam)";
  if (!/^[A-Z0-9]{6}$/.test(code)) errors.code = "Kod 6 ta belgidan iborat (masalan: K7M2QX)";
  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("[status] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set");
    return { status: "error", values, message: GENERIC_ERROR };
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/lead_status`, {
      method: "POST",
      headers: {
        apikey: key,
        ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_number: number, p_code: code }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`lead_status failed (${res.status}): ${await res.text().catch(() => "")}`);

    const rows = (await res.json()) as {
      first_name: string;
      status: string;
      created_at: string;
      vacancy_country: string | null;
      vacancy_title: string | null;
    }[];
    const r = rows[0];
    if (!r) {
      return {
        status: "error",
        values,
        message: "Bunday ariza topilmadi. Telefon raqam va kodni tekshirib, qayta urinib ko‘ring.",
      };
    }
    return {
      status: "found",
      values,
      result: {
        firstName: r.first_name,
        status: r.status,
        createdAt: r.created_at,
        vacancyCountry: r.vacancy_country,
        vacancyTitle: r.vacancy_title,
      },
    };
  } catch (err) {
    console.error("[status]", err);
    return { status: "error", values, message: GENERIC_ERROR };
  }
}
