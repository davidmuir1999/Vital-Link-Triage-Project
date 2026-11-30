import type { Metadata } from "next";
import CleanBedsList from "@/src/components/CleanBedsList";
import { PageHeader } from "@/src/components/common/PageHeader";
import { prisma } from "@/src/lib/db";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Cleaning" };

export default async function CleaningPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const wardsWithDirtyBeds = await prisma.ward.findMany({
    where: {
      beds: {
        some: {
          status: "CLEANING_REQUIRED"
        }
      }
    },
    include: {
      beds: {
        where: {
          status: "CLEANING_REQUIRED"
        },
        orderBy: {
          label: "asc"
        }
      }
    }
  });

  const totalBeds = wardsWithDirtyBeds.reduce((n, w) => n + w.beds.length, 0);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Cleaning"
        description={
          totalBeds === 0
            ? "Beds vacated after a discharge or transfer appear here."
            : `${totalBeds} ${totalBeds === 1 ? "bed is" : "beds are"} waiting to be cleaned. Marking a bed clean releases it to the bed board.`
        }
      />
      <CleanBedsList dirtyWards={wardsWithDirtyBeds} />
    </div>
  );
}
