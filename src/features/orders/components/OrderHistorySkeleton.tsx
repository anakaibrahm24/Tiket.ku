import { Skeleton } from "@/components";

const OrderHistoryCardSkeleton = () => (
  <div className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:flex-row">
    <Skeleton className="h-24 w-full shrink-0 rounded-lg sm:w-40" />
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-6 w-24" />
      </div>
      <div className="flex flex-col gap-1">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3 w-40" />
      </div>
      <Skeleton className="h-3 w-1/2" />
      <div className="flex items-end justify-between gap-3 border-t border-light-outline-variant pt-3">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  </div>
);

export const OrderHistorySkeleton = () => (
  <>
    <section className="border-b border-dark-outline-variant bg-light-inverse-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-12 lg:px-16">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-72" />
        </div>
        <div className="grid max-w-2xl grid-cols-3 gap-2 sm:gap-4">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      </div>
    </section>

    <section className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-16">
      <Skeleton className="h-11 rounded-lg" />
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <OrderHistoryCardSkeleton key={i} />
        ))}
      </div>
    </section>
  </>
);

export default OrderHistorySkeleton;
