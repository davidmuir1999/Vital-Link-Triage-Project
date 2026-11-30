import { LoadingRegion, PageHeaderSkeleton, PanelSkeleton } from "@/src/components/common/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading cleaning list">
      <div className="max-w-3xl">
        <PageHeaderSkeleton />
        <div className="space-y-4">
          <PanelSkeleton className="h-32" />
          <PanelSkeleton className="h-32" />
        </div>
      </div>
    </LoadingRegion>
  );
}
