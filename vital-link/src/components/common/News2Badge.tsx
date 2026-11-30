import { cn } from "@/lib/utils";
import { news2Risk } from "@/src/lib/clinical";
import { TONES } from "@/src/lib/ui/tones";

/**
 * The one way a NEWS2 score is shown anywhere in the app.
 * compact: "NEWS2 8"; default adds the risk band: "NEWS2 8 · High".
 */
export function News2Badge({
  score,
  compact = false,
  scoreOnly = false,
  className,
}: {
  score: number;
  compact?: boolean;
  /** Just the number, for dense boards (pair with a NEWS2 legend). */
  scoreOnly?: boolean;
  className?: string;
}) {
  const risk = news2Risk(score);
  const description = `NEWS2 ${score}, ${risk.label.toLowerCase()} risk`;

  if (scoreOnly) {
    return (
      <span
        title={description}
        aria-label={description}
        className={cn(
          "inline-flex min-w-6 justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold ring-1 ring-inset tabular",
          TONES[risk.tone].badge,
          className
        )}
      >
        {score}
      </span>
    );
  }

  return (
    <span
      title={description}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset tabular",
        TONES[risk.tone].badge,
        className
      )}
    >
      <span className="opacity-70">NEWS2</span>
      <span className="font-semibold">{score}</span>
      {!compact && (
        <>
          <span aria-hidden className="opacity-40">
            ·
          </span>
          {risk.label}
        </>
      )}
    </span>
  );
}
