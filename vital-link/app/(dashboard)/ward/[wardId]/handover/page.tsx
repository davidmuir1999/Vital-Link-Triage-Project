import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/src/lib/db";
import PrintButton from "@/src/components/PrintButton";
import { PageHeader } from "@/src/components/common/PageHeader";
import { News2Badge } from "@/src/components/common/News2Badge";
import { complaintList, consciousnessLabel } from "@/src/lib/clinical";
import {
  ageInYears,
  formatDate,
  formatDateTime,
  formatNhsNumber,
  patientName,
} from "@/src/lib/format";

export const metadata: Metadata = { title: "Handover sheet" };

interface PageProps {
  params: Promise<{ wardId: string }>;
}

export default async function HandoverPage({ params }: PageProps) {
  const { wardId } = await params;

  const ward = await prisma.ward.findUnique({ where: { id: wardId } });

  if (!ward) {
    notFound();
  }

  const occupiedBeds = await prisma.bed.findMany({
    where: { status: "OCCUPIED", wardId },
    include: {
      patient: {
        include: {
          history: {
            take: 2,
            orderBy: { timestamp: "desc" },
            include: { author: true },
          },
        },
      },
    },
  });

  occupiedBeds.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));

  const generated = new Date().toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
    <div className="max-w-5xl">
      <PageHeader
        back={{ href: `/ward/${wardId}`, label: ward.name }}
        title={`Handover: ${ward.name}`}
        description={`Generated ${generated} · ${occupiedBeds.length} ${occupiedBeds.length === 1 ? "patient" : "patients"}`}
        actions={<PrintButton />}
      />

      {occupiedBeds.length === 0 ? (
        <p className="rounded-lg border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          No patients on this ward to hand over.
        </p>
      ) : (
        <ol className="divide-y overflow-hidden rounded-lg border bg-card print:rounded-none print:border-x-0">
          {occupiedBeds.map((bed) => {
            const patient = bed.patient;
            if (!patient) return null;

            const obs = [
              ["RR", patient.respiratoryRate, "/min"],
              ["SpO₂", `${patient.oxygenSat}%`, patient.isOnOxygen ? "on O₂" : ""],
              ["Temp", patient.temperature, "°C"],
              ["BP", patient.bpSystolic, "mmHg"],
              ["HR", patient.heartRate, "bpm"],
              ["ACVPU", consciousnessLabel(patient.consciousness), ""],
            ] as const;

            return (
              <li
                key={bed.id}
                className="grid gap-x-6 gap-y-4 p-4 break-inside-avoid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.2fr)] print:grid-cols-[1.1fr_1fr_1.2fr]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">{bed.label}</span>
                    <News2Badge score={patient.news2Score} />
                  </div>
                  <h2 className="mt-1 font-semibold text-foreground">{patientName(patient)}</h2>
                  <p className="text-xs text-muted-foreground tabular">
                    {formatNhsNumber(patient.nhsNumber)} ·{" "}
                    {formatDate(patient.dob)} ({ageInYears(patient.dob)} y)
                  </p>
                  <p className="mt-2 text-sm text-foreground">
                    {complaintList(patient.complaintCategory)}
                  </p>
                  {patient.complaintDetails && (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {patient.complaintDetails}
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-medium text-muted-foreground">Latest observations</h3>
                  <dl className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-sm tabular">
                    {obs.map(([label, value, unit]) => (
                      <div key={label} className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="text-right font-medium text-foreground">
                          {value}
                          {unit && <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span>}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs font-medium text-muted-foreground">Recent notes</h3>
                  {patient.history.length === 0 ? (
                    <p className="mt-1.5 text-sm text-muted-foreground">No notes recorded.</p>
                  ) : (
                    <ul className="mt-1.5 space-y-2">
                      {patient.history.map((note) => (
                        <li key={note.id} className="text-sm">
                          <p className="text-foreground">{note.message}</p>
                          <p className="text-xs text-muted-foreground tabular">
                            {note.author?.name ?? "System"} · {formatDateTime(note.timestamp)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <p className="mt-6 hidden text-xs text-muted-foreground print:block">
        Printed from Vital Link · {generated}
      </p>
    </div>
  );
}
