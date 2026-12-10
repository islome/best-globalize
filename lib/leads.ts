export const goals = [
  "Ma’lumot olish",
  "Konsultatsiyaga yozilish",
  "Bog‘lanish",
  "Viza bo‘yicha yordam",
  "Ish topishda yordam",
  "Boshqa",
] as const;

/** `intention` saved for applications made through a vacancy (one of the existing goals) */
export const VACANCY_INTENTION: (typeof goals)[number] = "Ish topishda yordam";

/** The vacancy an application is for, as the form shows it */
export type LeadVacancy = { id: string; title: string; country: string; flag: string; salary: string | null };

export type LeadState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "goal", string>>;
  /** Tracking code shown after a successful submit; phone + code opens /status */
  code?: string;
  /** Submitted values, echoed back so the form can keep them after a failed submit */
  values?: { name: string; goal: string };
};
