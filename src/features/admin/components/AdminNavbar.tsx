import { Link } from "react-router-dom";
import { useSession } from "@/hooks/useSession";

interface AdminNavbarProps {
  onLogout: () => void;
  activeTab?: "events" | "categories";
}

export const AdminNavbar = ({ onLogout, activeTab = "events" }: AdminNavbarProps) => {
  const { user } = useSession();

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-admin-outline px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
      <div className="flex items-center gap-6">
        <Link to="/" className="inline-flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand-blue text-light-on-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <span className="font-display text-title-lg text-admin-on-surface">Tiket.ku</span>
          <span className="bg-admin-brand text-light-on-primary px-2.5 py-0.5 rounded-full font-label text-label-md">
            Admin
          </span>
        </Link>

        <nav aria-label="Navigasi admin" className="hidden md:flex items-center gap-6">
          <Link to="/events" className="font-label text-label-lg text-light-on-surface-variant hover:text-brand-deep transition-colors duration-state-change">
            Beranda Katalog
          </Link>
          <span className="font-label text-label-lg text-brand-deep border-b-2 border-brand-blue py-1">
            {activeTab === "categories" ? "Kategori Tribun" : "Kelola Acara"}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-admin-surface border border-admin-outline">
          <span className="w-6 h-6 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md flex items-center justify-center">
            {user?.email?.[0]?.toUpperCase() ?? "A"}
          </span>
          <span className="font-label text-label-md text-admin-on-surface">Admin GBK</span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-brand transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          Keluar
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;