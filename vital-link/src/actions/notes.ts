"use server";

import { prisma } from "@/src/lib/db";
import { requireRole, revalidateHospitalViews } from "@/src/lib/auth";
import { z } from "zod";

const noteSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  message: z.string().trim().min(1, "Note is required").max(5000, "Note is too long"),
});

export async function addClientNote(rawPatientId: string, rawMessage: string) {
  const auth = await requireRole(["DOCTOR", "WARD_NURSE"]);
  if ("error" in auth) return { error: auth.error };

  const validateFields = noteSchema.safeParse({
    patientId: rawPatientId,
    message: rawMessage,
  });

  if (!validateFields.success) {
    return { error: validateFields.error.message };
  }

  const { patientId, message } = validateFields.data;

  try {
    await prisma.clinicalLog.create({
      data: {
        patientId,
        message,
        authorId: auth.user.id,
      },
    });
    revalidateHospitalViews();
    return { success: true };
  } catch (error) {
    console.error("Failed to save clinical note:", error);
    return { error: "Failed to save clinical note." };
  }
}
