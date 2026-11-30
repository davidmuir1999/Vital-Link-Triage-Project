import { z } from "zod";

// We mirror the Prisma Enum here for validation
export const ComplaintCategoryEnum = z.enum([
  "CHEST_PAIN",
  "PALPITATIONS",
  "HYPERTENSION",
  "CARDIAC_ARREST",
  "SHORTNESS_OF_BREATH",
  "ASTHMA_COPD_FLARE",
  "RESPIRATORY_ARREST",
  "COUGH_HEMOPTYSIS",
  "HEADACHE",
  "SEIZURE",
  "STROKE_CVA",
  "LOSS_OF_CONSCIOUSNESS",
  "CONFUSION_ALTERED_STATE",
  "DIZZINESS_VERTIGO",
  "ABDOMINAL_PAIN",
  "NAUSEA_VOMITING",
  "GI_BLEED",
  "DIARRHEA",
  "TRAUMA_FALL",
  "TRAUMA_ROAD_ACCIDENT",
  "TRAUMA_ASSAULT",
  "BURN",
  "LACERATION_CUT",
  "HEAD_INJURY",
  "FRACTURE_DISLOCATION",
  "SUICIDAL_IDEATION",
  "SELF_HARM",
  "PSYCHOSIS_MANIA",
  "ANXIETY_PANIC",
  "AGGRESSIVE_BEHAVIOR",
  "FEVER_SEPSIS",
  "ALLERGIC_REACTION",
  "OVERDOSE_POISONING",
  "PREGNANCY_COMPLICATION",
  "GENERAL_MALAISE",
  "OTHER",
]);

/** A required number field with consistent "Enter…" / range messages. */
function measurement(label: string, min: number, max: number, unit = "") {
  const name = label[0].toUpperCase() + label.slice(1);
  const range = `${name} must be between ${min} and ${max}${unit}`;
  return z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z.number({ error: `Enter ${label}` }).min(min, range).max(max, range)
  );
}

export const TriageSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "Enter a first name")
    .min(2, "First name must be at least 2 characters"),
  lastName: z
    .string()
    .trim()
    .min(1, "Enter a last name")
    .min(2, "Last name must be at least 2 characters"),

  dob: z.preprocess(
    (val) =>
      val === "" || val === undefined ? undefined : new Date(val as string),
    z.date({ error: "Enter date of birth" })
  ),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], {
    error: () => "Select gender",
  }),
  nhsNumber: z
    .string()
    .transform((val) => val.replace(/\s/g, ""))
    .pipe(z.string().length(10, "Enter a 10-digit NHS number")),

  respiratoryRate: measurement("respiratory rate", 0, 100),
  oxygenSat: measurement("SpO₂", 0, 100, "%"),
  isOnOxygen: z.boolean().default(false),
  hypercapnicFailure: z.boolean().default(false),
  temperature: measurement("temperature", 20, 45, "°C"),
  bpSystolic: measurement("systolic BP", 0, 300),
  heartRate: measurement("heart rate", 0, 300),

  consciousness: z.enum(["ALERT", "CONFUSION", "VOICE", "PAIN", "UNRESPONSIVE"], {
    error: () => "Select consciousness level",
  }),

  complaintCategory: z
    .array(ComplaintCategoryEnum)
    .min(1, "Select at least one complaint"),
  complaintDetails: z.string().optional(),
});

export type TriageFormData = z.infer<typeof TriageSchema>;
