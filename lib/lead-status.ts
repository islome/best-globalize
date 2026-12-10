/** "Arizam qayerda?" — shared types and the status → timeline mapping (users.status values set by the bot/admin). */

export type LeadStatusResult = {
  firstName: string;
  status: string;
  createdAt: string;
  vacancyCountry: string | null;
  vacancyTitle: string | null;
};

export type StatusState = {
  status: "idle" | "found" | "error";
  message?: string;
  errors?: Partial<Record<"phone" | "code", string>>;
  result?: LeadStatusResult;
  values?: { code: string };
};

export const STATUS_STEPS = [
  { key: "kutmoqda", title: "Ariza yuborildi", text: "Arizangiz tizimga tushdi. Mutaxassis tez orada ko‘rib chiqadi." },
  { key: "qabul qilindi", title: "Qabul qilindi", text: "Mutaxassis arizangizni qabul qildi va siz bilan ishlamoqda." },
  { key: "yakunlangan", title: "Yakunlangan", text: "Arizangiz bo‘yicha ish yakunlandi." },
] as const;

/** Index of the current step, or -1 for "bekor qilingan" / unknown statuses. */
export function stepIndex(status: string): number {
  // Older status set by hand in the database — same stage as "qabul qilindi".
  if (status === "ko'rib chiqilmoqda") return 1;
  return STATUS_STEPS.findIndex((s) => s.key === status);
}
