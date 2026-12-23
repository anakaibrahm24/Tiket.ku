import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface DrawerProps {
  open: boolean;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
  className?: string;
}

export const Drawer = ({ open, title, children, footer, onClose, className = "" }: DrawerProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-light-inverse/40 motion-reduce:transition-none">
      <div
        className={cn(
          "flex h-full w-full max-w-md flex-col bg-light-surface-container-lowest shadow-lg transition-transform duration-200 ease-out motion-reduce:transition-none",
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "drawer-title" : undefined}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant p-5">
          <h2 id="drawer-title" className="font-title text-title-lg text-light-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-lowest text-light-outline hover:text-light-on-surface transition-colors duration-150 ease-out motion-reduce:transition-none"
            aria-label="Tutup"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer}
      </div>
    </div>
  );
};

export default Drawer;
