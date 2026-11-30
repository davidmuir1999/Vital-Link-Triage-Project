import { prisma } from "@/src/lib/db";
import type { Metadata } from "next";
import BedBureauBoard from "@/src/components/BedBureauBoard";
import { PageHeader } from "@/src/components/common/PageHeader";

export const metadata: Metadata = { title: "Bed bureau" };

export default async function BedBureauPage() {
  const unassignedPatients = await prisma.patient.findMany({
    where: {
      bed: null,
      status: "ACTIVE",
    },
    orderBy: {
      admissionDate: "asc",
    },
  });

  const wards = await prisma.ward.findMany({
    include: {
      beds: {
        include: {
          patient: true,
        },
      },
    },
  });

  return (
    <>
      <PageHeader
        title="Bed bureau"
        description="Drag a patient from the queue onto a free bed. Drag an admitted patient to another bed to transfer them."
      />
      <BedBureauBoard initialPatients={unassignedPatients} initialWards={wards} />
    </>
  );
}
