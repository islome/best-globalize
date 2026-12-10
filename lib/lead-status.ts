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
  { key: "kutmoqda", title: "Ariza qabul qilindi", text: "Arizangiz tizimga tushdi. Mutaxassis tez orada bog‘lanadi." },
  { key: "ko'rib chiqilmoqda", title: "Ko‘rib chiqilmoqda", text: "Mutaxassis ma’lumotlaringizni o‘rganmoqda va siz bilan ishlamoqda." },
  { key: "yakunlangan", title: "Yakunlangan", text: "Arizangiz bo‘yicha ish yakunlandi." },
] as const;

/** Index of the current step, or -1 for "bekor qilingan" / unknown statuses. */
export function stepIndex(status: string): number {
  return STATUS_STEPS.findIndex((s) => s.key === status);
}
