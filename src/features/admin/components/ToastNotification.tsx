interface ToastNotificationProps {
  message: string;
  type: "success" | "error";
  visible: boolean;
}

export const ToastNotification = ({ message, type, visible }: ToastNotificationProps) => (
  <div
    className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl shadow-lg flex items-center gap-3 transition-opacity ${
      visible ? "opacity-100" : "opacity-0 pointer-events-none"
    } ${
      type === "success"
        ? "bg-light-inverse-surface text-light-inverse-on-surface"
        : "bg-admin-brand text-light-on-primary"
    }`}
    role="alert"
    aria-live="polite"
  >
    <span
      className={`material-symbols-outlined text-title-lg ${
        type === "success" ? "text-brand-sky" : "text-light-on-primary"
      }`}
      aria-hidden="true"
    >
      {type === "success" ? "check_circle" : "error"}
    </span>
    <span className="font-label text-label-lg">{message}</span>
  </div>
);

export default ToastNotification;