export const goals = [
  "Ma’lumot olish",
  "Konsultatsiyaga yozilish",
  "Bog‘lanish",
  "Viza bo‘yicha yordam",
  "Ish topishda yordam",
  "Boshqa",
] as const;

export type LeadState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "goal", string>>;
  /** Submitted values, echoed back so the form can keep them after a failed submit */
  values?: { name: string; goal: string };
};
