import { Skeleton } from "@/components";

export const TicketSkeleton = () => (
  <>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-56" />
      </div>
      <Skeleton className="h-4 w-32" />
    </div>

    <section className="flex flex-col gap-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm lg:p-8">
      <div className="flex flex-wrap items-start gap-4">
        <Skeleton className="h-16 w-24 shrink-0" />
        <div className="flex flex-col gap-1">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-64 w-64 rounded-lg" />
        <Skeleton className="h-4 w-72" />
      </div>

      <Skeleton className="h-11 w-full" />
    </section>
  </>
);

export default TicketSkeleton;
