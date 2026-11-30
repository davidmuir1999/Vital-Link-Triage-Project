import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shared empty / error / restricted state. */
export function StatePanel({
  icon: Icon,
  title,
  children,
  action,
  tone = "neutral",
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  tone?: "neutral" | "danger";
  className?: string;
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed bg-card px-6 py-14 text-center",
        className
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "mb-3 size-6",
          tone === "danger" ? "text-destructive" : "text-muted-foreground"
        )}
      />
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {children && (
        <div className="mt-1 max-w-md text-sm text-muted-foreground">
          {children}
        </div>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
