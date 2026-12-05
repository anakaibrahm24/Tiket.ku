import { cn } from "@/lib/utiils";

import { Spinner, type SpinnerSize } from "./Spinner";

interface LoadingStateProps {
  message?: string;
  size?: SpinnerSize;
  fullPage?: boolean;
  className?: string;
}

export const LoadingState = ({
  message = "Memuat...",
  size = "md",
  fullPage = true,
  className,
}: LoadingStateProps) => (
  <main
    className={cn(
      fullPage ? "min-h-screen bg-light-surface px-6 py-10" : "flex items-center justify-center p-6",
      "text-light-on-surface",
      className,
    )}
  >
    <div className="flex flex-col items-center gap-3">
      <Spinner size={size} />
      {message ? (
        <p className="font-body text-body-md text-light-on-surface-variant">{message}</p>
      ) : null}
    </div>
  </main>
);

export default LoadingState;
