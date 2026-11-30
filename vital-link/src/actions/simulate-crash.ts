"use server";

import { after } from "next/server";
import { prisma } from "../lib/db";
import { requireRole, revalidateHospitalViews } from "../lib/auth";
import { calculateNEWS2 } from "../lib/calculators/news2";
import { z } from "zod";

const simulateCrashSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
});

// Tachycardic, tachypnoeic and desaturating: a classic deteriorating patient.
const CRASH_VITALS = {
  heartRate: 145,
  respiratoryRate: 26,
  oxygenSat: 89,
} as const;

const RECOVERY_DELAY_MS = 10_000;

type Consciousness = Parameters<typeof calculateNEWS2>[0]["consciousness"];

export async function simulatePatientCrash(rawPatientId: string) {
  const auth = await requireRole(["SITE_MANAGER"]);
  if ("error" in auth) return { error: auth.error };

  const validateFields = simulateCrashSchema.safeParse({
    patientId: rawPatientId,
  });

  if (!validateFields.success) {
    return { error: validateFields.error.message };
  }

  const { patientId } = validateFields.data;

  try {
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient || patient.status !== "ACTIVE") {
      return { error: "Patient is not currently admitted." };
    }

    // Already mid-crash: don't capture crash values as the "baseline".
    if (patient.heartRate === CRASH_VITALS.heartRate) {
      return { success: true };
    }

    const baseline = {
      heartRate: patient.heartRate,
      respiratoryRate: patient.respiratoryRate,
      oxygenSat: patient.oxygenSat,
      news2Score: patient.news2Score,
    };

    const crashScore = calculateNEWS2({
      ...patient,
      ...CRASH_VITALS,
      consciousness: patient.consciousness as Consciousness,
    });

    await prisma.patient.update({
      where: { id: patientId },
      data: { ...CRASH_VITALS, news2Score: crashScore },
    });

    // setTimeout is not reliable on serverless hosts (the function is frozen
    // once the response is sent). after() keeps the invocation alive.
    after(async () => {
      await new Promise((resolve) => setTimeout(resolve, RECOVERY_DELAY_MS));
      try {
        // Only restore if the simulated crash values are still in place, so
        // a clinician's real vitals update in the meantime is never overwritten.
        await prisma.patient.updateMany({
          where: {
            id: patientId,
            ...CRASH_VITALS,
            news2Score: crashScore,
          },
          data: baseline,
        });
        // No revalidation needed: the bed board receives this via Realtime
        // and the ward pages are rendered dynamically on each visit.
      } catch (error) {
        console.error("Failed to auto-recover patient", error);
      }
    });

    revalidateHospitalViews();
    return { success: true };
  } catch (error) {
    console.error("Failed to simulate patient crash", error);
    return { error: "Failed to simulate patient crash" };
  }
}
