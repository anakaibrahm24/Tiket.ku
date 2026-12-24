import { Skeleton } from "@/components";

export const CheckoutSkeleton = () => (
  <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 lg:px-16">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="hidden h-8 w-96 sm:block" />
    </div>
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-7">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  </div>
);

export default CheckoutSkeleton;
