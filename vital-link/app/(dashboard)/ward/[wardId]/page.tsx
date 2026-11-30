import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { prisma } from "@/src/lib/db";
import BedOptions from "@/src/components/BedOptions";
import { PageHeader } from "@/src/components/common/PageHeader";
import { News2Badge } from "@/src/components/common/News2Badge";
import { StatusBadge } from "@/src/components/common/StatusBadge";
import { Button } from "@/src/components/ui/button";
import { sortBedsByLabel } from "@/src/lib/helperFunctions/sortingBedsByLabel";
import { BED_STATUS, complaintList, news2Risk } from "@/src/lib/clinical";
import { formatTime, patientName } from "@/src/lib/format";
import { TONES } from "@/src/lib/ui/tones";

interface PageProps {
  params: Promise<{ wardId: string }>;
}

async function getWard(wardId: string) {
  return prisma.ward.findUnique({
    where: { id: wardId },
    include: {
      beds: {
        orderBy: { label: "asc" },
        include: {
          patient: {
            include: {
              history: {
                orderBy: { timestamp: "desc" },
                include: { author: true },
              },
            },
          },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { wardId } = await params;
  const ward = await prisma.ward.findUnique({ where: { id: wardId }, select: { name: true } });
  return { title: ward?.name ?? "Ward" };
}

export default async function WardPage({ params }: PageProps) {
  const { wardId } = await params;
  const ward = await getWard(wardId);

  if (!ward) {
    notFound();
  }

  const beds = sortBedsByLabel(ward.beds);
  const occupied = beds.filter((b) => b.status === "OCCUPIED").length;

  return (
    <>
      <PageHeader
        back={{ href: "/ward", label: "Wards" }}
        title={ward.name}
        description={`${ward.type} · ${occupied} of ${beds.length} beds occupied`}
        actions={
          <Button asChild variant="outline">
            <Link href={`/ward/${wardId}/handover`}>
              <FileText /> Handover sheet
            </Link>
          </Button>
        }
      />

      {beds.length === 0 ? (
        <p className="text-sm text-muted-foreground">No beds are configured for this ward.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {beds.map((bed) => {
            const patient = bed.status === "OCCUPIED" ? bed.patient : null;
            const tone = patient
              ? news2Risk(patient.news2Score).tone
              : BED_STATUS[bed.status].tone;

            return (
              <li key={bed.id}>
                <article
                  aria-label={bed.label}
                  data-bed-label={bed.label}
                  data-bed-status={bed.status}
                  className={cn(
                    "flex h-full flex-col rounded-lg border p-4",
                    patient && "min-h-40",
                    !patient && "sm:min-h-40",
                    bed.status === "AVAILABLE"
                      ? "border-dashed border-input bg-card"
                      : cn("border-l-[3px]", TONES[tone].accent),
                    bed.status === "CLEANING_REQUIRED" && TONES.cleaning.surface,
                    bed.status === "MAINTENANCE" && "bg-muted",
                    bed.status === "OCCUPIED" && "bg-card"
                  )}
                >
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-medium text-muted-foreground">{bed.label}</h2>
                    {!patient && bed.status !== "AVAILABLE" && (
                      <StatusBadge tone={BED_STATUS[bed.status].tone}>
                        {BED_STATUS[bed.status].label}
                      </StatusBadge>
                    )}
                  </header>

                  {patient ? (
                    <>
                      <div className="mt-2 min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {patientName(patient)}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                          {complaintList(patient.complaintCategory)}
                        </p>
                      </div>
                      <footer className="mt-auto flex items-center justify-between gap-2 pt-4">
                        <News2Badge score={patient.news2Score} />
                        <BedOptions bed={bed} />
                      </footer>
                    </>
                  ) : bed.status === "OCCUPIED" ? (
                    <p className="mt-auto text-sm text-destructive">
                      Marked occupied but no patient is linked.
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground tabular sm:mt-auto">
                      {bed.status === "AVAILABLE" && "Available"}
                      {bed.status === "CLEANING_REQUIRED" &&
                        `Flagged at ${formatTime(bed.updatedAt)}`}
                      {bed.status === "MAINTENANCE" && "Not available for patients"}
                    </p>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
