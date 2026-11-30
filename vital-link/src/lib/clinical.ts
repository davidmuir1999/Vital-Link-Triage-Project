import type { Tone } from "./ui/tones";

/** Human labels for the ComplaintCategory enum (stored values stay as-is). */
export const COMPLAINT_LABELS: Record<string, string> = {
  CHEST_PAIN: "Chest pain",
  PALPITATIONS: "Palpitations",
  HYPERTENSION: "Hypertension",
  CARDIAC_ARREST: "Cardiac arrest",
  SHORTNESS_OF_BREATH: "Shortness of breath",
  ASTHMA_COPD_FLARE: "Asthma / COPD exacerbation",
  RESPIRATORY_ARREST: "Respiratory arrest",
  COUGH_HEMOPTYSIS: "Cough / haemoptysis",
  HEADACHE: "Headache",
  SEIZURE: "Seizure",
  STROKE_CVA: "Stroke / CVA",
  LOSS_OF_CONSCIOUSNESS: "Loss of consciousness",
  CONFUSION_ALTERED_STATE: "Confusion / altered state",
  DIZZINESS_VERTIGO: "Dizziness / vertigo",
  ABDOMINAL_PAIN: "Abdominal pain",
  NAUSEA_VOMITING: "Nausea / vomiting",
  GI_BLEED: "GI bleed",
  DIARRHEA: "Diarrhoea",
  TRAUMA_FALL: "Fall",
  TRAUMA_ROAD_ACCIDENT: "Road traffic collision",
  TRAUMA_ASSAULT: "Assault",
  BURN: "Burn",
  LACERATION_CUT: "Laceration",
  HEAD_INJURY: "Head injury",
  FRACTURE_DISLOCATION: "Fracture / dislocation",
  SUICIDAL_IDEATION: "Suicidal ideation",
  SELF_HARM: "Self-harm",
  PSYCHOSIS_MANIA: "Psychosis / mania",
  ANXIETY_PANIC: "Anxiety / panic",
  AGGRESSIVE_BEHAVIOR: "Aggressive behaviour",
  FEVER_SEPSIS: "Fever / sepsis",
  ALLERGIC_REACTION: "Allergic reaction",
  OVERDOSE_POISONING: "Overdose / poisoning",
  PREGNANCY_COMPLICATION: "Pregnancy complication",
  GENERAL_MALAISE: "General malaise",
  OTHER: "Other",
};

export function complaintLabel(value: string) {
  return COMPLAINT_LABELS[value] ?? value;
}

export function complaintList(values: string[]) {
  return values.map(complaintLabel).join(", ");
}

/** ACVPU scale labels. */
export const CONSCIOUSNESS_LABELS: Record<string, string> = {
  ALERT: "Alert",
  CONFUSION: "New confusion",
  VOICE: "Responds to voice",
  PAIN: "Responds to pain",
  UNRESPONSIVE: "Unresponsive",
};

export function consciousnessLabel(value: string) {
  return CONSCIOUSNESS_LABELS[value] ?? value;
}

export type News2Risk = {
  level: "low" | "medium" | "high";
  label: string;
  /** RCP NEWS2 clinical response for this aggregate score. */
  response: string;
  tone: Tone;
};

/** Aggregate-score bands from the RCP NEWS2 chart. */
export function news2Risk(score: number): News2Risk {
  if (score >= 7) {
    return {
      level: "high",
      label: "High",
      response: "Emergency response: immediate review by a clinical team with critical-care skills.",
      tone: "danger",
    };
  }
  if (score >= 5) {
    return {
      level: "medium",
      label: "Medium",
      response: "Urgent response: urgent review by a clinician skilled in acute illness.",
      tone: "warning",
    };
  }
  return {
    level: "low",
    label: "Low",
    response:
      score === 0
        ? "Continue routine monitoring (minimum 12-hourly)."
        : "Ward-based response: assess by a registered nurse; increase monitoring to 4–6-hourly.",
    tone: "neutral",
  };
}

export type BedStatus = "AVAILABLE" | "OCCUPIED" | "CLEANING_REQUIRED" | "MAINTENANCE";

export const BED_STATUS: Record<BedStatus, { label: string; tone: Tone }> = {
  AVAILABLE: { label: "Available", tone: "success" },
  OCCUPIED: { label: "Occupied", tone: "info" },
  CLEANING_REQUIRED: { label: "Awaiting cleaning", tone: "cleaning" },
  MAINTENANCE: { label: "Out of service", tone: "neutral" },
};

/** The four-hour emergency-care standard from admission. */
export const BREACH_WINDOW_MS = 4 * 60 * 60 * 1000;

export function breachTone(msRemaining: number): Tone {
  if (msRemaining <= 30 * 60 * 1000) return "danger";
  if (msRemaining <= 60 * 60 * 1000) return "warning";
  return "neutral";
}
