import { type ReactNode } from "react";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface AdminLayoutProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export const AdminLayout = ({
  title,
  description,
  actions,
  children,
}: AdminLayoutProps) => (
  <div className="flex min-h-screen flex-col bg-light-surface">
    <Navbar />
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-label text-heading-xl font-bold text-ink-900">{title}</h1>
            {description && (
              <p className="mt-1 font-body text-body-md text-ink-500">{description}</p>
            )}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      </div>
      {children}
    </main>
    <Footer />
  </div>
);

export default AdminLayout;
