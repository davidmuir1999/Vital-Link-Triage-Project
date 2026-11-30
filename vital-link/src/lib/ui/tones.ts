/**
 * The only place status colours are defined. Components ask for a tone by
 * meaning (via src/lib/clinical.ts) and never pick raw palette colours, so
 * "high risk" or "awaiting cleaning" look identical on every screen.
 */
export type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "cleaning";

type ToneClasses = {
  /** Small status pill: tinted fill, strong text, inset hairline. */
  badge: string;
  /** Solid indicator dot. */
  dot: string;
  /** Left accent bar on a card or row. */
  accent: string;
  /** Very light surface for a whole tile. */
  surface: string;
  /** Foreground text in this tone. */
  text: string;
};

export const TONES: Record<Tone, ToneClasses> = {
  neutral: {
    badge: "bg-slate-100 text-slate-700 ring-slate-500/15",
    dot: "bg-slate-400",
    accent: "border-l-slate-300",
    surface: "bg-card",
    text: "text-slate-600",
  },
  success: {
    badge: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    dot: "bg-emerald-500",
    accent: "border-l-emerald-500",
    surface: "bg-emerald-50/50",
    text: "text-emerald-700",
  },
  warning: {
    badge: "bg-amber-50 text-amber-900 ring-amber-600/25",
    dot: "bg-amber-500",
    accent: "border-l-amber-500",
    surface: "bg-amber-50/60",
    text: "text-amber-800",
  },
  danger: {
    badge: "bg-red-50 text-red-800 ring-red-600/25",
    dot: "bg-red-600",
    accent: "border-l-red-600",
    surface: "bg-red-50/60",
    text: "text-red-700",
  },
  info: {
    badge: "bg-accent text-accent-foreground ring-primary/20",
    dot: "bg-primary",
    accent: "border-l-primary",
    surface: "bg-accent/60",
    text: "text-primary",
  },
  cleaning: {
    badge: "bg-violet-50 text-violet-800 ring-violet-600/20",
    dot: "bg-violet-500",
    accent: "border-l-violet-500",
    surface: "bg-violet-50/50",
    text: "text-violet-700",
  },
};
