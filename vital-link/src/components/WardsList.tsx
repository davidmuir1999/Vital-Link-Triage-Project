import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { BED_STATUS, news2Risk, type BedStatus } from "../lib/clinical";
import { TONES } from "../lib/ui/tones";
import { StatusBadge } from "./common/StatusBadge";

type Ward = {
  id: string;
  name: string;
  type: string;
  beds: { status: string; patient: { news2Score: number } | null }[];
};

// Free beds are the empty track, so the bar shows how full the ward is.
const SEGMENTS: BedStatus[] = ["OCCUPIED", "CLEANING_REQUIRED", "MAINTENANCE"];

function capacity(available: number, total: number) {
  if (total === 0) return { label: "No beds", tone: "neutral" as const };
  if (available === 0) return { label: "Full", tone: "danger" as const };
  if ((total - available) / total >= 0.85) return { label: "Near capacity", tone: "warning" as const };
  return { label: "Accepting", tone: "success" as const };
}

export default function WardsList({ wards }: { wards: Ward[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {wards.map((ward) => {
        const total = ward.beds.length;
        const count = (status: BedStatus) =>
          ward.beds.filter((b) => b.status === status).length;
        const available = count("AVAILABLE");
        const occupied = count("OCCUPIED");
        const highRisk = ward.beds.filter(
          (b) => b.patient && news2Risk(b.patient.news2Score).level === "high"
        ).length;
        const status = capacity(available, total);

        return (
          <li key={ward.id}>
            <Link
              href={`/ward/${ward.id}`}
              className="group flex h-full flex-col rounded-lg border bg-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold text-foreground">{ward.name}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{ward.type}</p>
                </div>
                {status.tone !== "success" && (
                  <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                )}
              </div>

              <p className="mt-5 text-sm text-foreground tabular">
                <span className="font-semibold">{occupied}</span>
                <span className="text-muted-foreground"> of {total} beds occupied</span>
              </p>

              <div
                aria-hidden
                className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-secondary"
              >
                {SEGMENTS.map((s) => (
                  <div
                    key={s}
                    className={TONES[BED_STATUS[s].tone].dot}
                    style={{ width: `${total ? (count(s) / total) * 100 : 0}%` }}
                  />
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-3 text-sm">
                <span className={cn(highRisk ? TONES.danger.text : "text-muted-foreground", "tabular")}>
                  {highRisk === 0
                    ? "No high-risk patients"
                    : `${highRisk} high-risk ${highRisk === 1 ? "patient" : "patients"}`}
                </span>
                <span className="flex items-center gap-0.5 text-muted-foreground group-hover:text-foreground">
                  {available} free <ChevronRight className="size-4" />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
