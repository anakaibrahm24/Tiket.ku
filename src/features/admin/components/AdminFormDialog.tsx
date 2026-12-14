import { useEffect, useRef, type ReactNode } from "react";

interface AdminFormDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
}

export const AdminFormDialog = ({
  open,
  title,
  children,
  onClose,
  footer,
}: AdminFormDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (event: Event) => {
      if (dialog.returnValue === "") {
        event.preventDefault();
        onClose();
      }
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleRef.current?.id ?? "admin-dialog-title"}
      className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-line-soft bg-surface-white p-6 shadow-lg"
    >
      <h2
        ref={titleRef}
        id="admin-dialog-title"
        className="mb-4 font-label text-heading-md font-bold text-ink-900"
      >
        {title}
      </h2>
      {children}
      {footer && <div className="mt-6">{footer}</div>}
    </dialog>
  );
};

export default AdminFormDialog;
