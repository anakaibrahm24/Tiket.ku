import { Skeleton } from "@/components";

export const AdminEventDetailSkeleton = () => (
  <div className="flex flex-col gap-6">
    {/* Back-link row */}
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="hidden h-4 w-72 sm:block" />
    </div>

    {/* Event summary banner card */}
    <div className="flex h-32 items-center gap-5 rounded-xl bg-light-surface-container-lowest border border-admin-outline p-6 shadow-sm">
      <Skeleton className="h-14 w-20 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-col gap-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>

    {/* KPI strip */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
    </div>

    {/* Category table */}
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="overflow-hidden rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
        <div className="flex items-center gap-4 border-b border-admin-outline bg-admin-surface px-4 py-3.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="ml-auto h-4 w-12" />
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-admin-outline px-4 py-4 last:border-b-0"
          >
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="ml-auto h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AdminEventDetailSkeleton;
