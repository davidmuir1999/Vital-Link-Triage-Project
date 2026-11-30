"use client";

import { Prisma } from "@prisma/client";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { bedCleaned } from "../actions/bed-cleaned";
import { useDemoSwitch } from "../hooks/use-demo-switch";
import { formatTime } from "../lib/format";
import { StatePanel } from "./common/StatePanel";
import { StatusBadge } from "./common/StatusBadge";
import { Button } from "./ui/button";

type WardWithDirtyBeds = Prisma.WardGetPayload<{
  include: {
    beds: {
      where: { status: "CLEANING_REQUIRED" };
    };
  };
}>;

export default function CleanBedsList({
  dirtyWards,
}: {
  dirtyWards: WardWithDirtyBeds[];
}) {
  const [cleanedBedIds, setCleanedBedIds] = useState<Set<string>>(new Set());
  const { announce } = useDemoSwitch();

  const restore = (bedId: string) =>
    setCleanedBedIds((prev) => {
      const next = new Set(prev);
      next.delete(bedId);
      return next;
    });

  const handleMarkClean = async (bedId: string) => {
    setCleanedBedIds((prev) => new Set(prev).add(bedId));
    const toastId = toast.loading("Updating bed…");

    try {
      const result = await bedCleaned(bedId);
      if (result.error) {
        restore(bedId);
        toast.error(result.error, { id: toastId });
        return;
      }
      announce("Bed marked as available", "CLEANER", { id: toastId });
    } catch {
      restore(bedId);
      toast.error("Network error. Please try again.", { id: toastId });
    }
  };

  const wards = dirtyWards
    .map((ward) => ({
      ...ward,
      beds: ward.beds.filter((b) => !cleanedBedIds.has(b.id)),
    }))
    .filter((ward) => ward.beds.length > 0);

  if (wards.length === 0) {
    return (
      <StatePanel icon={Sparkles} title="No beds waiting">
        Every vacated bed has been cleaned and released.
      </StatePanel>
    );
  }

  return (
    <div className="space-y-4">
      {wards.map((ward) => (
        <section
          key={ward.id}
          aria-labelledby={`ward-${ward.id}`}
          className="overflow-hidden rounded-lg border bg-card"
        >
          <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
            <h2 id={`ward-${ward.id}`} className="text-sm font-semibold text-foreground">
              {ward.name}
            </h2>
            <StatusBadge tone="cleaning">
              {ward.beds.length} waiting
            </StatusBadge>
          </header>
          <ul className="divide-y">
            {ward.beds.map((bed) => (
              <li
                key={bed.id}
                data-bed-label={bed.label}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{bed.label}</p>
                  <p className="text-xs text-muted-foreground tabular">
                    Flagged at {formatTime(bed.updatedAt)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={`Mark ${bed.label} clean`}
                  onClick={() => handleMarkClean(bed.id)}
                >
                  <Sparkles /> Mark clean
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
