"use server";

import { prisma } from "../lib/db";
import { requireRole, revalidateHospitalViews } from "../lib/auth";
import { z } from "zod";

const cleanBedSchema = z.object({
  bedId: z.string().min(1, "Bed ID is required"),
});

export async function bedCleaned(rawBedId: string) {
  const auth = await requireRole(["CLEANER"]);
  if ("error" in auth) return { error: auth.error };

  const validateFields = cleanBedSchema.safeParse({ bedId: rawBedId });

  if (!validateFields.success) {
    return { error: validateFields.error.message };
  }

  const { bedId } = validateFields.data;

  try {
    // Only a bed that is actually awaiting cleaning can be released.
    const { count } = await prisma.bed.updateMany({
      where: {
        id: bedId,
        status: "CLEANING_REQUIRED",
      },
      data: {
        status: "AVAILABLE",
      },
    });

    if (count === 0) {
      return { error: "Bed is not awaiting cleaning. Refresh the list." };
    }

    revalidateHospitalViews();
    return { success: true };
  } catch (error) {
    console.error("Failed to mark bed clean:", error);
    return { error: "Failed to clean beds." };
  }
}
