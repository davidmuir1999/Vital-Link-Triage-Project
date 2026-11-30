"use client";

import { Prisma } from "@prisma/client";
import { EllipsisVertical, Pencil } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { dischargePatient } from "../actions/bed-management";
import { updatePatientVitals } from "../actions/clinical-actions";
import { useDemoSwitch } from "../hooks/use-demo-switch";
import {
  CONSCIOUSNESS_LABELS,
  complaintList,
  consciousnessLabel,
  news2Risk,
} from "../lib/clinical";
import {
  ageInYears,
  formatDate,
  formatDateTime,
  formatNhsNumber,
  patientName,
} from "../lib/format";
import { TONES } from "../lib/ui/tones";
import ClinicalNotesFeed from "./ClinicalNotesFeed";
import { News2Badge } from "./common/News2Badge";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

const clientVitalsSchema = z.object({
  heartRate: z.number().min(10, "Too low").max(300, "Too high"),
  bpSystolic: z.number().min(30, "Too low").max(300, "Too high"),
  respiratoryRate: z.number().min(0).max(100),
  oxygenSat: z.number().min(0).max(100),
  temperature: z.number().min(25).max(45),
  isOnOxygen: z.boolean(),
  hypercapnicFailure: z.boolean(),
  consciousness: z.enum(["ALERT", "CONFUSION", "VOICE", "PAIN", "UNRESPONSIVE"]),
});

type VitalsFormValues = z.infer<typeof clientVitalsSchema>;

type BedWithPatientData = Prisma.BedGetPayload<{
  include: {
    patient: {
      include: {
        history: {
          include: { author: true };
        };
      };
    };
  };
}>;

const fieldClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm tabular outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";

const VITAL_FIELDS = [
  { name: "respiratoryRate", label: "Respiratory rate", unit: "/min" },
  { name: "oxygenSat", label: "SpO₂", unit: "%" },
  { name: "temperature", label: "Temperature", unit: "°C", step: "0.1" },
  { name: "bpSystolic", label: "Systolic BP", unit: "mmHg" },
  { name: "heartRate", label: "Heart rate", unit: "bpm" },
] as const;

export default function BedOptions({ bed }: { bed: BedWithPatientData }) {
  const patient = bed.patient;
  const [isPending, startTransition] = useTransition();
  const [isEditingVitals, setIsEditingVitals] = useState(false);
  const [confirmDischarge, setConfirmDischarge] = useState(false);
  const { announce } = useDemoSwitch();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<VitalsFormValues>({
    resolver: zodResolver(clientVitalsSchema),
    mode: "onChange",
    defaultValues: {
      heartRate: patient?.heartRate || 0,
      bpSystolic: patient?.bpSystolic || 0,
      respiratoryRate: patient?.respiratoryRate || 0,
      oxygenSat: patient?.oxygenSat || 0,
      temperature: patient?.temperature || 0,
      isOnOxygen: patient?.isOnOxygen || false,
      hypercapnicFailure: patient?.hypercapnicFailure || false,
      consciousness:
        (patient?.consciousness as VitalsFormValues["consciousness"]) || "ALERT",
    },
  });

  if (!patient) return null;

  const name = patientName(patient);
  const risk = news2Risk(patient.news2Score);

  const handleDischarge = () => {
    startTransition(async () => {
      const result = await dischargePatient(patient.id, bed.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setConfirmDischarge(false);
      announce(`${patient.firstName} ${patient.lastName} discharged.`, "DOCTOR");
    });
  };

  const onSubmit: SubmitHandler<VitalsFormValues> = (data) => {
    const formData = new FormData();
    formData.append("heartRate", data.heartRate.toString());
    formData.append("bpSystolic", data.bpSystolic.toString());
    formData.append("respiratoryRate", data.respiratoryRate.toString());
    formData.append("oxygenSat", data.oxygenSat.toString());
    formData.append("temperature", data.temperature.toString());
    formData.append("consciousness", data.consciousness);
    if (data.isOnOxygen) formData.append("isOnOxygen", "on");
    if (data.hypercapnicFailure) formData.append("hypercapnicFailure", "on");

    startTransition(async () => {
      const result = await updatePatientVitals(patient.id, formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`Vitals saved. NEWS2 is now ${result.news2Score}.`);
        setIsEditingVitals(false);
      }
    });
  };

  const observations = [
    { label: "Respiratory rate", value: patient.respiratoryRate, unit: "/min" },
    {
      label: "SpO₂",
      value: patient.oxygenSat,
      unit: "%",
      note: [patient.isOnOxygen && "on O₂", patient.hypercapnicFailure && "Scale 2"]
        .filter(Boolean)
        .join(" · "),
    },
    { label: "Temperature", value: patient.temperature, unit: "°C" },
    { label: "Systolic BP", value: patient.bpSystolic, unit: "mmHg" },
    { label: "Heart rate", value: patient.heartRate, unit: "bpm" },
    { label: "Consciousness", value: consciousnessLabel(patient.consciousness) },
  ];

  return (
    <>
      <div className="flex items-center gap-1">
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" aria-label={`Open record for ${name}`}>
              Open
            </Button>
          </DialogTrigger>

          <DialogContent
            aria-describedby={undefined}
            className="flex h-[100dvh] max-w-none flex-col gap-0 overflow-hidden rounded-none p-0 sm:h-[85vh] sm:max-w-5xl sm:rounded-lg"
          >
            <DialogHeader className="border-b px-6 py-4 pr-12 text-left">
              <div className="flex flex-wrap items-center gap-3">
                <DialogTitle className="text-xl font-semibold">{name}</DialogTitle>
                <News2Badge score={patient.news2Score} />
              </div>
              <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <div className="flex gap-1.5">
                  <dt>NHS</dt>
                  <dd className="text-foreground tabular">
                    {formatNhsNumber(patient.nhsNumber)}
                  </dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>Born</dt>
                  <dd className="text-foreground tabular">
                    {formatDate(patient.dob)} ({ageInYears(patient.dob)} y)
                  </dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="sr-only">Location</dt>
                  <dd className="text-foreground">{bed.label}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>Admitted</dt>
                  <dd className="text-foreground tabular">
                    {formatDateTime(patient.admissionDate)}
                  </dd>
                </div>
              </dl>
            </DialogHeader>

            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1fr_22rem] lg:overflow-hidden">
              <div className="space-y-8 px-6 py-5 lg:overflow-y-auto">
                <section aria-labelledby="presenting">
                  <h3 id="presenting" className="text-sm font-semibold text-foreground">
                    Presenting complaint
                  </h3>
                  <p className="mt-1 text-sm text-foreground">
                    {complaintList(patient.complaintCategory)}
                  </p>
                  {patient.complaintDetails && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {patient.complaintDetails}
                    </p>
                  )}
                </section>

                <section aria-labelledby="observations">
                  <div className="flex items-center justify-between">
                    <h3 id="observations" className="text-sm font-semibold text-foreground">
                      Observations
                    </h3>
                    {!isEditingVitals && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsEditingVitals(true)}
                      >
                        <Pencil /> Update vitals
                      </Button>
                    )}
                  </div>

                  {isEditingVitals ? (
                    <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-4">
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {VITAL_FIELDS.map((f) => (
                          <label key={f.name} className="space-y-1.5">
                            <span className="flex items-baseline justify-between text-sm font-medium text-foreground">
                              {f.label}
                              <span className="text-xs font-normal text-muted-foreground">
                                {errors[f.name]?.message ?? f.unit}
                              </span>
                            </span>
                            <input
                              {...register(f.name, { valueAsNumber: true })}
                              type="number"
                              step={"step" in f ? f.step : undefined}
                              aria-invalid={!!errors[f.name]}
                              className={fieldClass}
                            />
                          </label>
                        ))}
                        <label className="space-y-1.5">
                          <span className="block text-sm font-medium text-foreground">
                            Consciousness
                          </span>
                          <select {...register("consciousness")} className={fieldClass}>
                            {Object.entries(CONSCIOUSNESS_LABELS).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-2.5 text-sm text-foreground">
                          <input
                            {...register("isOnOxygen")}
                            type="checkbox"
                            className="size-4 accent-primary"
                          />
                          Receiving supplemental oxygen
                        </label>
                        <label className="flex items-center gap-2.5 text-sm text-foreground">
                          <input
                            {...register("hypercapnicFailure")}
                            type="checkbox"
                            className="size-4 accent-primary"
                          />
                          Use SpO₂ Scale 2 (target 88–92%)
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-4">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setIsEditingVitals(false)}
                          disabled={isPending}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" disabled={isPending || !isValid}>
                          {isPending ? "Saving…" : "Save vitals"}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3">
                        {observations.map((o) => (
                          <div key={o.label} className="bg-card px-4 py-3">
                            <dt className="text-xs text-muted-foreground">{o.label}</dt>
                            <dd className="mt-1 text-foreground tabular">
                              <span className="text-lg font-semibold">{o.value}</span>
                              {"unit" in o && o.unit && (
                                <span className="ml-1 text-xs text-muted-foreground">{o.unit}</span>
                              )}
                              {"note" in o && o.note && (
                                <span className="ml-2 text-xs text-muted-foreground">{o.note}</span>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p
                        className={cn(
                          "mt-3 rounded-md border-l-[3px] px-3 py-2 text-sm",
                          TONES[risk.tone].accent,
                          TONES[risk.tone].surface === "bg-card" ? "bg-muted" : TONES[risk.tone].surface
                        )}
                      >
                        <span className="font-medium text-foreground">{risk.label} risk. </span>
                        <span className="text-muted-foreground">{risk.response}</span>
                      </p>
                    </>
                  )}
                </section>
              </div>

              <section
                aria-labelledby="notes"
                className="flex min-h-96 flex-col border-t bg-background lg:min-h-0 lg:border-t-0 lg:border-l"
              >
                <h3 id="notes" className="border-b px-5 py-3 text-sm font-semibold text-foreground">
                  Notes
                </h3>
                <ClinicalNotesFeed
                  patientId={patient.id}
                  initialNotes={[...patient.history]
                    .map((note) => ({
                      ...note,
                      author: note.author || { name: "System", role: "SYSTEM" },
                    }))
                    .sort(
                      (a, b) =>
                        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
                    )}
                />
              </section>
            </div>
          </DialogContent>
        </Dialog>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${bed.label}`}>
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>Flag cleaning required</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDischarge(true)}>
              Discharge patient
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={confirmDischarge} onOpenChange={setConfirmDischarge}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Discharge {patient.firstName} {patient.lastName}?
            </DialogTitle>
            <DialogDescription>
              {bed.label} will be released and sent to housekeeping for cleaning.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" disabled={isPending}>
                Cancel
              </Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDischarge} disabled={isPending}>
              {isPending ? "Discharging…" : "Discharge"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
