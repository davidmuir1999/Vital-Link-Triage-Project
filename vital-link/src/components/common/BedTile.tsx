import { cn } from "@/lib/utils";
import { BED_STATUS, news2Risk, type BedStatus } from "@/src/lib/clinical";
import { TONES } from "@/src/lib/ui/tones";
import { News2Badge } from "./News2Badge";

type TilePatient = { lastName: string; news2Score: number };

/**
 * Compact bed tile used on the bed bureau board (and the landing preview).
 * The left accent shows what matters at a glance: free capacity, cleaning
 * backlog, or an occupied bed's NEWS2 risk.
 */
export function BedTile({
  label,
  status,
  patient,
  highlight = false,
  className,
  children,
  ref,
  ...rest
}: {
  label: string;
  status: BedStatus;
  patient?: TilePatient | null;
  /** Valid drop target under the pointer. */
  highlight?: boolean;
  className?: string;
  children?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "children">) {
  const occupied = status === "OCCUPIED" && patient;
  const tone = occupied ? news2Risk(patient.news2Score).tone : BED_STATUS[status].tone;

  return (
    <div
      ref={ref}
      data-bed-label={label}
      data-bed-status={status}
      className={cn(
        "flex h-[4.5rem] flex-col justify-between rounded-md border px-2.5 py-2 transition-colors",
        // Free beds are the quiet state; accents are for things needing attention.
        status === "AVAILABLE"
          ? "border-dashed border-input bg-card"
          : cn("border-l-[3px]", TONES[tone].accent),
        status === "OCCUPIED" && "bg-card",
        status === "CLEANING_REQUIRED" && TONES.cleaning.surface,
        status === "MAINTENANCE" && "bg-muted text-muted-foreground",
        highlight && "border-solid border-primary bg-accent ring-2 ring-primary/30",
        className
      )}
      {...rest}
    >
      <span className="text-xs text-muted-foreground tabular">{label}</span>
      {children ??
        (occupied ? (
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium text-foreground">
              {patient.lastName}
            </span>
            <News2Badge score={patient.news2Score} scoreOnly />
          </span>
        ) : (
          <span className={cn("text-xs font-medium", TONES[tone].text)}>
            {BED_STATUS[status].label}
          </span>
        ))}
    </div>
  );
}
