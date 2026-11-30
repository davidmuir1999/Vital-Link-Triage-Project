import { Activity, Bed, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import type { Role } from "@prisma/client";

export const ROLE_ICONS: Partial<Record<Role, LucideIcon>> = {
  TRIAGE_NURSE: Activity,
  SITE_MANAGER: Bed,
  DOCTOR: Stethoscope,
  CLEANER: Sparkles,
};
