import { LoadingRegion, PageHeaderSkeleton, PanelSkeleton } from "@/src/components/common/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading wards">
      <PageHeaderSkeleton />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <PanelSkeleton key={i} className="h-36" />
        ))}
      </div>
    </LoadingRegion>
  );
}
