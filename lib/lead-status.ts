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
  values?: { phone: string; code: string };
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

/** "Keyingi qadam" band under the result — what the person can do while they wait. */
export const NEXT_STEPS: Record<string, { title: string; text: string; cta: { label: string; href: string } }> = {
  kutmoqda: {
    title: "Qo‘ng‘iroqni kuting",
    text: "Mutaxassisimiz ish vaqtida 24 soat ichida qo‘ng‘iroq qiladi — telefoningiz yoniq bo‘lsin. Shoshilinch bo‘lsa, Telegramda yozing.",
    cta: { label: "Qaysi hujjatlar kerak?", href: "/guide" },
  },
  "qabul qilindi": {
    title: "Hujjatlarni tayyorlang",
    text: "Mutaxassis siz bilan ishlamoqda. Zagran pasport, rasm va boshqa hujjatlarni oldindan tayyorlab qo‘ysangiz, jarayon tezlashadi.",
    cta: { label: "Qo‘llanmani ochish", href: "/guide" },
  },
  yakunlangan: {
    title: "Yangi imkoniyatlar",
    text: "Arizangiz bo‘yicha ish yakunlandi. Boshqa davlatlar va yangi vakansiyalarni ham ko‘rib chiqing.",
    cta: { label: "Vakansiyalarni ko‘rish", href: "/vacancies" },
  },
  "bekor qilingan": {
    title: "Biz bilan bog‘laning",
    text: "Ariza bekor qilingan. Sababini bilish yoki qayta topshirish uchun bizga yozing yoki qo‘ng‘iroq qiling.",
    cta: { label: "Yangi ariza qoldirish", href: "/register" },
  },
};

export function nextStep(status: string) {
  if (status === "ko'rib chiqilmoqda") return NEXT_STEPS["qabul qilindi"];
  return NEXT_STEPS[status] ?? NEXT_STEPS.kutmoqda;
}
