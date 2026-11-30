import type { Role } from "@prisma/client";

/**
 * Portfolio demo mode: one-click sign-in as seeded staff and a role switcher
 * so reviewers can follow a patient through the whole hospital workflow.
 *
 * Switching roles performs a real NextAuth sign-in, so the proxy and every
 * Server Action still enforce role-based access. A production deployment
 * would set NEXT_PUBLIC_DEMO_MODE="false" (and not seed shared passwords).
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

// The seeded demo accounts' shared password (also published in the README).
export const DEMO_PASSWORD = "password";

export type DemoAccount = {
  role: Role;
  email: string;
  title: string;
  /** What to do on this role's page to advance the workflow. */
  task: string;
  home: string;
};

/** In patient-journey order: each step hands the patient to the next role. */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "TRIAGE_NURSE",
    email: "triagenurse@nhs.net",
    title: "Triage Nurse",
    task: "Admit a patient and watch the live NEWS2 score.",
    home: "/triage",
  },
  {
    role: "SITE_MANAGER",
    email: "manager@nhs.net",
    title: "Site Manager",
    task: "Drag the patient from the triage queue into a bed.",
    home: "/ops",
  },
  {
    role: "DOCTOR",
    email: "doctor@nhs.net",
    title: "Ward Doctor",
    task: "Open the patient, update their vitals, then discharge them.",
    home: "/ward",
  },
  {
    role: "CLEANER",
    email: "cleaner@nhs.net",
    title: "Cleaning Staff",
    task: "Mark the vacated bed as clean, ready for the next patient.",
    home: "/cleaning",
  },
];

export function getDemoStep(role: string | undefined) {
  const index = DEMO_ACCOUNTS.findIndex((a) => a.role === role);
  if (index === -1) return null;
  return {
    step: index + 1,
    total: DEMO_ACCOUNTS.length,
    account: DEMO_ACCOUNTS[index],
    next: DEMO_ACCOUNTS[(index + 1) % DEMO_ACCOUNTS.length],
  };
}
