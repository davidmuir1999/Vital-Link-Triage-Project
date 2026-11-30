import type { Metadata } from "next";
import { prisma } from "@/src/lib/db";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import WardsList from "@/src/components/WardsList";
import { PageHeader } from "@/src/components/common/PageHeader";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const metadata: Metadata = { title: "Wards" };

export default async function WardIndexPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const wards = await prisma.ward.findMany({
    orderBy: { name: "asc" },
    include: {
      beds: {
        select: {
          status: true,
          patient: { select: { news2Score: true } },
        },
      },
    },
  });

  return (
    <>
      <PageHeader
        title="Wards"
        description="Choose a ward to review its patients and beds."
      />
      <WardsList wards={wards} />
    </>
  );
}
