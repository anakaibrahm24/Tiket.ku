interface DeleteConfirmDialogProps {
  open: boolean;
  title: string;
  desc: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirming: boolean;
}

export const DeleteConfirmDialog = ({
  open,
  title,
  desc,
  onConfirm,
  onCancel,
  confirming,
}: DeleteConfirmDialogProps) => {
  if (!open) return null;
  return (
    <div
      id="delete-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-light-inverse-surface/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="rounded-xl border border-admin-outline shadow-xl max-w-md w-full bg-light-surface-container-lowest text-admin-on-surface">
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-admin-brand text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                delete
              </span>
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-title-lg text-admin-on-surface">{title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">{desc}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer px-4 py-2.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirming}
              className="cursor-pointer px-4 py-2.5 rounded-lg bg-admin-brand hover:bg-danger text-light-on-primary font-label text-label-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {confirming ? "Menghapus..." : "Hapus Permanen"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmDialog;