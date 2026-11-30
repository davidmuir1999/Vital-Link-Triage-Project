"use client";

import { assignBed } from "../actions/bed-management";
import { sortBedsByLabel } from "../lib/helperFunctions/sortingBedsByLabel";
import BreachClock from "./BreachClock";
import { simulatePatientCrash } from "../actions/simulate-crash";
import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Activity, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { BedTile } from "./common/BedTile";
import { News2Badge } from "./common/News2Badge";
import { PanelSkeleton } from "./common/Skeletons";
import { Button } from "./ui/button";
import { complaintList, news2Risk } from "../lib/clinical";
import { TONES } from "../lib/ui/tones";
import { patientName } from "../lib/format";
import {
  useDraggable,
  useDroppable,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  useSensor,     
  useSensors,      
  MouseSensor,     
  TouchSensor,
  pointerWithin,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { useDemoSwitch } from "../hooks/use-demo-switch";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  news2Score: number;
  complaintCategory: string[];
  admissionDate: Date;
}

interface Bed {
  id: string;
  label: string;
  status: "AVAILABLE" | "OCCUPIED" | "CLEANING_REQUIRED" | "MAINTENANCE";
  patient?: Patient | null;
}

interface Ward {
  id: string;
  name: string;
  type: string;
  beds: Bed[];
}

interface BedBureauBoardProps {
  initialPatients: Patient[];
  initialWards: Ward[];
}

let supabaseClient: SupabaseClient | null = null;

// One shared realtime client per browser tab.
function getSupabaseClient() {
  supabaseClient ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  return supabaseClient;
}

function QueueCard({ patient, dragging = false }: { patient: Patient; dragging?: boolean }) {
  return (
    <div
      className={cn(
        "flex gap-2 rounded-md border bg-card p-3",
        dragging && "shadow-lg ring-2 ring-primary/30"
      )}
    >
      <GripVertical aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium text-foreground">
            {patientName(patient)}
          </p>
          <News2Badge score={patient.news2Score} compact />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {complaintList(patient.complaintCategory)}
        </p>
        <div className="mt-2">
          <BreachClock admissionDate={patient.admissionDate} />
        </div>
      </div>
    </div>
  );
}

function DraggablePatient({ patient }: { patient: Patient }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `patient-${patient.id}`,
    data: { patient },
  });

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-label={`${patientName(patient)}, NEWS2 ${patient.news2Score}. Drag to a free bed.`}
      className={cn(
        "cursor-grab touch-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isDragging ? "opacity-40" : "hover:[&>div]:border-primary/40"
      )}
    >
      <QueueCard patient={patient} />
    </li>
  );
}

function DroppableBed({ bed }: { bed: Bed }) {
  const isAvailable = bed.status === "AVAILABLE";

  const { isOver, setNodeRef } = useDroppable({
    id: `bed-${bed.id}`,
    data: { bedId: bed.id },
    disabled: !isAvailable,
  });

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: `patient-${bed.patient?.id}`,
    data: { patient: bed.patient, sourceBedId: bed.id },
    disabled: !bed.patient,
  });

  return (
    <BedTile
      ref={setNodeRef}
      label={bed.label}
      status={bed.status}
      patient={bed.patient}
      highlight={isOver && isAvailable}
    >
      {bed.status === "OCCUPIED" && bed.patient ? (
        <span
          ref={setDragRef}
          {...listeners}
          {...attributes}
          aria-label={`${patientName(bed.patient)} in ${bed.label}. Drag to transfer.`}
          className={cn(
            "flex cursor-grab touch-none items-center justify-between gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isDragging && "opacity-40"
          )}
        >
          <span className="truncate text-sm font-medium text-foreground">
            {bed.patient.lastName}
          </span>
          <News2Badge score={bed.patient.news2Score} scoreOnly />
        </span>
      ) : undefined}
    </BedTile>
  );
}

export default function BedBureauBoard({
  initialPatients,
  initialWards,
}: BedBureauBoardProps) {
  const router = useRouter();
  const { announce } = useDemoSwitch();
  const [unassignedPatients, setUnassignedPatients] =
    useState<Patient[]>(initialPatients);
  const [wards, setWards] = useState<Ward[]>(initialWards);

  // The server re-renders this page after revalidation or router.refresh().
  // Adopt the fresh props so the board never drifts from the database.
  const [syncedProps, setSyncedProps] = useState({ initialPatients, initialWards });
  if (
    syncedProps.initialPatients !== initialPatients ||
    syncedProps.initialWards !== initialWards
  ) {
    setSyncedProps({ initialPatients, initialWards });
    setUnassignedPatients(initialPatients);
    setWards(initialWards);
  }

  // God Mode reads the live board from its interval callback.
  const wardsRef = useRef(wards);
  useEffect(() => {
    wardsRef.current = wards;
  }, [wards]);

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 10,
    },
  });

  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 250,
      tolerance: 5,
    },
  });

  const sensors = useSensors(mouseSensor, touchSensor);

  // dnd-kit generates client-only ids, so render the board after hydration.
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [activePatient, setActivePatient] = useState<Patient | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const patientData = event.active.data.current?.patient;
    if (patientData) setActivePatient(patientData);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActivePatient(null);
    const { active, over } = event;

    if (!over) return;

    const targetBedId = (over.id as string).replace("bed-", "");
    const draggedPatient = active.data.current?.patient as Patient;
    const sourceBedId = active.data.current?.sourceBedId as string | undefined;

    if (!draggedPatient) return;

    const previousWardsSnapshot = [...wards];
    const previousUnassignedSnapshot = [...unassignedPatients];

    if (sourceBedId) {
      setWards((prevWards) =>
        prevWards.map((ward) => ({
          ...ward,
          beds: ward.beds.map((bed) => {
            if (bed.id === sourceBedId) {
              return { ...bed, status: "CLEANING_REQUIRED", patient: null };
            }
            if (bed.id === targetBedId) {
              return { ...bed, status: "OCCUPIED", patient: draggedPatient };
            }
            return bed;
          }),
        }))
      );
    } else {
      setUnassignedPatients((prev) =>
        prev.filter((p) => p.id !== draggedPatient.id)
      );
      setWards((prevWards) =>
        prevWards.map((ward) => ({
          ...ward,
          beds: ward.beds.map((bed) =>
            bed.id === targetBedId
              ? { ...bed, status: "OCCUPIED", patient: draggedPatient }
              : bed
          ),
        }))
      );
    }

    try {
      const result = await assignBed(draggedPatient.id, targetBedId);
      if (result.error) throw new Error(result.error);
      announce("Patient moved successfully", "SITE_MANAGER");
    } catch {
      setWards(previousWardsSnapshot);
      setUnassignedPatients(previousUnassignedSnapshot);
      toast.error("Couldn't move the patient. The bed may have just been taken.");
    }
  };

  const sortedTriageQueue = [...unassignedPatients].sort((a, b) => {
    const now = new Date().getTime();
    const fourHoursInMs = 4 * 60 * 60 * 1000;
    const thirtyMinutesInMs = 30 * 60 * 1000;

    const aTimeLeft = new Date(a.admissionDate).getTime() + fourHoursInMs - now;
    const bTimeLeft = new Date(b.admissionDate).getTime() + fourHoursInMs - now;

    const aIsBreaching = aTimeLeft <= thirtyMinutesInMs;
    const bIsBreaching = bTimeLeft <= thirtyMinutesInMs;

    if (aIsBreaching && !bIsBreaching) return -1;
    if (!aIsBreaching && bIsBreaching) return 1;

    if (a.news2Score !== b.news2Score) {
      return b.news2Score - a.news2Score;
    }
    return aTimeLeft - bTimeLeft;
  });

  useEffect(() => {
    const supabase = getSupabaseClient();
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    // Bed moves and new triage arrivals (possibly made by other staff) change
    // the board's shape: re-fetch it from the server, coalescing bursts such
    // as the several bed updates one transfer produces.
    const scheduleRefresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => router.refresh(), 300);
    };

    const channel = supabase
      .channel("hospital-vitals")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
        },
        (payload) => {
          const table = payload.table.toLowerCase();

          if (table === "bed" || (table === "patient" && payload.eventType === "INSERT")) {
            scheduleRefresh();
            return;
          }

          if (table === "patient" && payload.eventType === "UPDATE") {
            const updatedPatient = payload.new;

            setWards((currentWards) => {
              return currentWards.map((ward) => ({
                ...ward,
                beds: ward.beds.map((bed) => {
                  if (bed.patient && bed.patient?.id === updatedPatient.id) {
                    return {
                      ...bed,
                      patient: {
                        ...bed.patient,
                        news2Score: updatedPatient.news2Score,
                        heartRate: updatedPatient.heartRate,
                      },
                    };
                  }
                  return bed;
                }),
              }));
            });

            if (updatedPatient.news2Score >= 7) {
              toast.error(
                `${updatedPatient.lastName}: NEWS2 ${updatedPatient.news2Score}, high risk`,
                { description: "Emergency response threshold reached." }
              );
            }
          }
        }
      )
      .subscribe((status, err) => {
        if (err) console.error("📡 Supabase Connection Error:", err);
      });

    return () => {
      clearTimeout(refreshTimer);
      supabase.removeChannel(channel);
    };
  }, [router]);

  const [isSimulating, setIsSimulating] = useState(false);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const toggleSimulation = () => {
    if (isSimulating) {
      if (simulationIntervalRef.current)
        clearInterval(simulationIntervalRef.current);
      setIsSimulating(false);
      toast.info("Simulation stopped");
    } else {
      setIsSimulating(true);
      toast.info("Simulation started: a random admitted patient will deteriorate every 10 seconds.");

      simulationIntervalRef.current = setInterval(async () => {
        const admittedPatients = wardsRef.current
          .flatMap((ward) => ward.beds)
          .map((bed) => bed.patient)
          .filter(Boolean);

        if (admittedPatients.length === 0) return;

        const randomPatient =
          admittedPatients[Math.floor(Math.random() * admittedPatients.length)];

        if (randomPatient) {
          await simulatePatientCrash(randomPatient.id);
        }
      }, 10000);
    }
  };

  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current)
        clearInterval(simulationIntervalRef.current);
    };
  }, []);

  if (!isMounted) {
    return (
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]" aria-busy>
        <PanelSkeleton className="h-96" />
        <PanelSkeleton className="h-96" />
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      // Resolve the drop target from the pointer, not the dragged card's
      // footprint: the card is wider than a bed tile and would otherwise
      // land the patient in a neighbouring bed.
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
        <section
          aria-labelledby="queue-heading"
          className="flex max-h-[45vh] flex-col overflow-hidden rounded-lg border bg-card lg:sticky lg:top-20 lg:max-h-[calc(100vh-7rem)]"
        >
          <header className="border-b px-4 py-3">
            <h2 id="queue-heading" className="text-sm font-semibold text-foreground">
              Awaiting a bed{" "}
              <span className="font-normal text-muted-foreground tabular">
                ({unassignedPatients.length})
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ordered by breach risk, then NEWS2
            </p>
          </header>
          {unassignedPatients.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              No patients waiting.
            </p>
          ) : (
            <ol className="flex-1 space-y-2 overflow-y-auto p-3">
              {sortedTriageQueue.map((patient) => (
                <DraggablePatient key={patient.id} patient={patient} />
              ))}
            </ol>
          )}
        </section>

        <div className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <h2 className="text-sm font-semibold text-foreground">Capacity</h2>
              <ul aria-label="NEWS2 key" className="flex items-center gap-3 text-xs text-muted-foreground">
                {[
                  [0, "0–4 low"],
                  [5, "5–6 medium"],
                  [7, "7+ high"],
                ].map(([score, label]) => (
                  <li key={label} className="flex items-center gap-1.5">
                    <span aria-hidden className={cn("size-2 rounded-full", TONES[news2Risk(score as number).tone].dot)} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={toggleSimulation}
              title="Deteriorates a random admitted patient every 10 seconds to demonstrate live alerts"
              className={cn(isSimulating && cn("border-transparent ring-1 ring-inset", TONES.danger.badge))}
            >
              {isSimulating ? (
                <span aria-hidden className={cn("size-2 animate-pulse rounded-full", TONES.danger.dot)} />
              ) : (
                <Activity />
              )}
              {isSimulating ? "Simulation active" : "God Mode"}
            </Button>
          </div>

          {wards.map((ward) => {
            const sortedBeds = sortBedsByLabel(ward.beds);
            const free = ward.beds.filter((b) => b.status === "AVAILABLE").length;
            return (
              <section
                key={ward.id}
                aria-labelledby={`ward-${ward.id}`}
                className="rounded-lg border bg-card p-4"
              >
                <header className="mb-3 flex items-baseline justify-between gap-3">
                  <h3 id={`ward-${ward.id}`} className="text-sm font-semibold text-foreground">
                    {ward.name}
                  </h3>
                  <span className="text-xs text-muted-foreground tabular">
                    {free} of {ward.beds.length} free
                  </span>
                </header>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                  {sortedBeds.map((bed) => (
                    <DroppableBed key={bed.id} bed={bed} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <DragOverlay>
        {activePatient ? (
          <div className="w-72 cursor-grabbing">
            <QueueCard patient={activePatient} dragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
