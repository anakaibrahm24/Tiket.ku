import React, { useRef, useEffect } from "react";

export const AdminLayout = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">{title}</h1>
    {children}
  </div>
);

export const AdminFormDialog = ({
  open,
  title,
  children,
  onClose,
  footer,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && dialogRef.current) {
      dialogRef.current.showModal();
    }
  }, [open]);

  return (
    <dialog ref={dialogRef} className="modal p-6 border border-border">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {children}
      {footer && <div className="mt-6">{footer}</div>}
      <button
        onClick={onClose}
        className="ml-auto inline-flex items-center rounded-md border border-transparent bg-brand-deep px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-brand-deep/90"
        aria-label="Batal"
      >
        Batal
      </button>
    </dialog>
  );
};
