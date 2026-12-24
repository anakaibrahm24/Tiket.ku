import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className }: SkeletonProps) => (
  <div
    aria-hidden="true"
    className={cn(
      "animate-pulse rounded-md bg-light-surface-container motion-reduce:animate-none",
      className,
    )}
  />
);

export default Skeleton;
