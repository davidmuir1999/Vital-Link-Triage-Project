"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { BREACH_WINDOW_MS, breachTone } from "../lib/clinical";
import { TONES } from "../lib/ui/tones";

/** Time left until the four-hour emergency-care standard is breached. */
export default function BreachClock({ admissionDate }: { admissionDate: Date }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 30_000);
    return () => clearInterval(interval);
  }, []);

  if (now === null) {
    return <span className="text-xs text-muted-foreground">–</span>;
  }

  const remaining = new Date(admissionDate).getTime() + BREACH_WINDOW_MS - now;
  const tone = breachTone(remaining);
  const minutes = Math.floor(Math.abs(remaining) / 60_000);
  const span = `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs tabular",
        tone === "neutral" ? "text-muted-foreground" : TONES[tone].text,
        tone !== "neutral" && "font-medium"
      )}
    >
      <Clock aria-hidden className="size-3.5" />
      {remaining > 0 ? `${span} to breach` : `Breached ${span} ago`}
    </span>
  );
}
