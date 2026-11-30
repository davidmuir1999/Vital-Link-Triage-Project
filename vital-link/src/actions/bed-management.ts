"use server";

import { prisma } from "@/src/lib/db";
import { requireRole, revalidateHospitalViews } from "@/src/lib/auth";
import { z } from "zod";

const bedManagementSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  bedId: z.string().min(1, "Bed ID is required"),
});

class BedUnavailableError extends Error {}

export async function assignBed(rawPatientId: string, rawBedId: string) {
  const auth = await requireRole(["SITE_MANAGER"]);
  if ("error" in auth) return { error: auth.error };

  const validateFields = bedManagementSchema.safeParse({
    patientId: rawPatientId,
    bedId: rawBedId,
  });

  if (!validateFields.success) {
    return { error: validateFields.error.message };
  }

  const { patientId, bedId } = validateFields.data;

  try {
    await prisma.$transaction(async (tx) => {
      const previousBed = await tx.bed.findFirst({
        where: { patientId },
        include: { ward: true },
      });

      // Release the patient's current bed first (Bed.patientId is unique).
      await tx.bed.updateMany({
        where: { patientId, NOT: { id: bedId } },
        data: {
          status: "CLEANING_REQUIRED",
          patientId: null,
        },
      });

      // Atomically claim the target bed: the status condition is checked
      // and written in a single statement, so two managers dropping onto
      // the same bed cannot both succeed.
      const { count } = await tx.bed.updateMany({
        where: { id: bedId, status: "AVAILABLE" },
        data: {
          status: "OCCUPIED",
          patientId,
          version: { increment: 1 },
        },
      });

      if (count === 0) {
        // Throwing rolls back the release above.
        throw new BedUnavailableError();
      }

      const targetBed = await tx.bed.findUniqueOrThrow({
        where: { id: bedId },
        include: { ward: true },
      });
      const target = `${targetBed.ward.name}, ${targetBed.label}`;

      await tx.clinicalLog.create({
        data: {
          patientId,
          authorId: auth.user.id,
          message: previousBed
            ? `Transferred from ${previousBed.ward.name}, ${previousBed.label} to ${target}. Previous bed flagged for cleaning.`
            : `Admitted to ${target}.`,
        },
      });
    });

    revalidateHospitalViews();
    return { success: true };
  } catch (error) {
    if (error instanceof BedUnavailableError) {
      return { error: "Bed is no longer available. Refresh the board." };
    }
    console.error("Transaction failed:", error);
    return { error: "Database transaction failed." };
  }
}

export async function dischargePatient(rawPatientId: string, rawBedId: string) {
  const auth = await requireRole(["DOCTOR", "WARD_NURSE"]);
  if ("error" in auth) return { error: auth.error };

  const validateFields = bedManagementSchema.safeParse({
    patientId: rawPatientId,
    bedId: rawBedId,
  });

  if (!validateFields.success) {
    return { error: validateFields.error.message };
  }

  const { patientId, bedId } = validateFields.data;

  try {
    await prisma.$transaction([
      prisma.bed.update({
        // Scoping by patientId ensures the bed actually belongs to this patient.
        where: { id: bedId, patientId },
        data: {
          status: "CLEANING_REQUIRED",
          patient: { disconnect: true },
        },
      }),

      prisma.patient.update({
        where: { id: patientId },
        data: {
          status: "DISCHARGED",
        },
      }),

      prisma.clinicalLog.create({
        data: {
          patientId,
          message: "Patient discharged. Bed flagged for cleaning.",
          authorId: auth.user.id,
        },
      }),
    ]);

    revalidateHospitalViews();
    return { success: true };
  } catch (error) {
    console.error("Discharge failed:", error);
    return { error: "Failed to discharge patient." };
  }
}
