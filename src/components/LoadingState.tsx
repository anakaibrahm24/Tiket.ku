import { cn } from "@/lib/utiils";

import { Spinner, type SpinnerSize } from "./Spinner";

interface LoadingStateProps {
  message?: string;
  size?: SpinnerSize;
  fullPage?: boolean;
  overlay?: boolean;
  className?: string;
}

export const LoadingState = ({
  message = "Memuat...",
  size = "md",
  fullPage = true,
  overlay = false,
  className,
}: LoadingStateProps) => {
  if (overlay) {
    return (
      <div
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center bg-light-surface/60 px-6 backdrop-blur-sm",
          className,
        )}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-8 py-6 shadow-lg">
          <Spinner size={size} />
          {message ? (
            <p className="font-body text-body-md text-light-on-surface-variant">{message}</p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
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
};

export default LoadingState;
