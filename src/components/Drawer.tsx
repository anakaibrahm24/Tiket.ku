import { cn } from "@/lib/utiils";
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
    <div className="fixed inset-0 z-50 flex justify-end bg-night-950/40">
      <div
        className={cn(
          "flex h-full w-full max-w-md flex-col bg-surface-white shadow-lg",
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-line-soft p-5">
          <h2 className="font-title text-title-lg text-ink-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-ink-500 hover:text-ink-900"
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
