import { Skeleton } from "@/components";

export const EventCardSkeleton = () => (
  <div className="flex h-full flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
    <div>
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-col gap-2 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
    <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant px-5 py-4">
      <div className="flex flex-col gap-1">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-9 w-28" />
    </div>
  </div>
);

export default EventCardSkeleton;
