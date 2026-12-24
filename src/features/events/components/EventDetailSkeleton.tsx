import { Skeleton } from "@/components";

export const EventDetailSkeleton = () => (
  <>
    <Skeleton className="h-8 w-48" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-7">
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  </>
);

export default EventDetailSkeleton;
