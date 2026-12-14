type AdminTab = "events" | "categories";

interface AdminSidebarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
}

export const AdminSidebar = ({ activeTab, onTabChange }: AdminSidebarProps) => (
  <aside className="hidden lg:flex lg:col-span-3 bg-light-surface-container-lowest border border-admin-outline rounded-xl p-4 flex-col gap-6 shadow-sm">
    <div className="flex flex-col gap-1 px-2 pt-1">
      <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
        Menu Manajemen
      </span>
    </div>

    <nav aria-label="Menu sidebar admin" className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => onTabChange("events")}
        className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change cursor-pointer text-left ${
          activeTab === "events"
            ? "bg-brand-tint text-brand-deep"
            : "text-light-on-surface-variant hover:bg-admin-surface hover:text-admin-on-surface"
        }`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          event
        </span>
        Acara
      </button>

      <button
        type="button"
        onClick={() => onTabChange("categories")}
        className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change cursor-pointer text-left ${
          activeTab === "categories"
            ? "bg-brand-tint text-brand-deep"
            : "text-light-on-surface-variant hover:bg-admin-surface hover:text-admin-on-surface"
        }`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          confirmation_number
        </span>
        Kategori Tribun
      </button>
    </nav>

    <div className="border-t border-admin-outline pt-4 px-2 flex flex-col gap-1">
      <span className="font-label text-label-md text-admin-on-surface">
        Kawasan Gelora Bung Karno
      </span>
      <span className="font-body text-body-md text-light-on-surface-variant">
        Akses terlindungi · Role Admin
      </span>
    </div>
  </aside>
);

export default AdminSidebar;