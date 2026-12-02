import {
  BriefcaseBusiness,
  FileCheck2,
  GraduationCap,
  Languages,
  MessagesSquare,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import type { ServiceIcon as Key } from "@/lib/site";

export const serviceIcons: Record<Key, LucideIcon> = {
  consult: MessagesSquare,
  docs: FileCheck2,
  translate: Languages,
  language: GraduationCap,
  employers: BriefcaseBusiness,
  monitoring: ShieldCheck,
};
