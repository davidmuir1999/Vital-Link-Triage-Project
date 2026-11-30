import { Skeleton } from "../ui/skeleton";

export function PageHeaderSkeleton() {
  return (
    <div className="mb-6 space-y-2" aria-hidden>
      <Skeleton className="h-7 w-56" />
      <Skeleton className="h-4 w-80 max-w-full" />
    </div>
  );
}

export function PanelSkeleton({ className = "h-40" }: { className?: string }) {
  return <Skeleton className={`rounded-lg ${className}`} />;
}

/** Announces loading to assistive tech while skeletons render. */
export function LoadingRegion({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label}>
      {children}
      <span className="sr-only">{label}</span>
    </div>
  );
}
