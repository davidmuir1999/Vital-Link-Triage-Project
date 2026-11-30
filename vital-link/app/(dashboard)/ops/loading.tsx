import { LoadingRegion, PageHeaderSkeleton, PanelSkeleton } from "@/src/components/common/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading bed board">
      <PageHeaderSkeleton />
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <PanelSkeleton className="h-96" />
        <div className="space-y-4">
          <PanelSkeleton className="h-56" />
          <PanelSkeleton className="h-56" />
        </div>
      </div>
    </LoadingRegion>
  );
}
