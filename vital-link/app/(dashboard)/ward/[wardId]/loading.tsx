import { LoadingRegion, PageHeaderSkeleton, PanelSkeleton } from "@/src/components/common/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading ward">
      <PageHeaderSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <PanelSkeleton key={i} className="h-44" />
        ))}
      </div>
    </LoadingRegion>
  );
}
