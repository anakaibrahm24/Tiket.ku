import { Skeleton } from "@/components";

export const AdminDashboardSkeleton = () => (
  <div className="overflow-hidden rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
    <div className="flex items-center gap-4 border-b border-admin-outline bg-admin-surface px-4 py-3.5">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-4 w-20" />
      <Skeleton className="ml-auto h-4 w-12" />
    </div>
    {Array.from({ length: 4 }).map((_, i) => (
      <div
        key={i}
        className="flex items-center gap-4 border-b border-admin-outline px-4 py-4 last:border-b-0"
      >
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="ml-auto h-4 w-12" />
      </div>
    ))}
  </div>
);

export default AdminDashboardSkeleton;
