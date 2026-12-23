import { useEffect, useRef, useState } from "react";

import { useNavigate } from "react-router-dom";

import { useSession } from "@/hooks/useSession";
import { SkipLink } from "./SkipLink";

const initialsFrom = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const Navbar = () => {
  const navigate = useNavigate();
  const { user, displayName, isAdmin, logout } = useSession();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isProfileOpen) return;
    const mouseHandler = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };
    const keyHandler = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", mouseHandler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", mouseHandler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [isProfileOpen]);

  useEffect(() => {
    if (!isProfileOpen) return;
    menuRef.current?.focus();
  }, [isProfileOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const keyHandler = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [isMobileMenuOpen]);

  const initials = initialsFrom(displayName);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <nav className="relative sticky top-0 z-50 flex h-20 w-full items-center justify-between gap-6 border-b border-light-outline-variant bg-light-surface px-6 print:hidden lg:px-8">
      <SkipLink />
      <button
        type="button"
        onClick={() => navigate("/")}
        className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg text-light-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue motion-reduce:transition-none transition-colors duration-150"
        aria-label="Beranda Tiket.ku">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-blue text-light-on-primary">
          <span
            className="material-symbols-outlined text-title-lg"
            aria-hidden="true">
            confirmation_number
          </span>
        </span>
        <span className="font-display text-title-lg">Tiket.ku</span>
      </button>

      <nav
        aria-label="Navigasi utama"
        className="hidden items-center gap-8 md:flex"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const target = e.currentTarget.querySelector(
              "button:not([aria-disabled='true'])"
            ) as HTMLButtonElement;
            target?.click();
          }
        }}>
        <button
          type="button"
          onClick={() => navigate("/events")}
          className="border-b-2 border-brand-blue py-1 font-label text-label-lg text-brand-deep cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue motion-reduce:transition-none transition-colors duration-150">
          Jadwal
        </button>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="cursor-not-allowed font-label text-label-lg text-light-outline opacity-60">
          Tentang
        </button>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="cursor-not-allowed font-label text-label-lg text-light-outline opacity-60">
          Bantuan
        </button>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          aria-label={isMobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => {
            setIsProfileOpen(false);
            setIsMobileMenuOpen((prev) => !prev);
          }}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface md:hidden">
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {isMobileMenuOpen ? "close" : "menu"}
          </span>
        </button>

        {user ? (
          <>
            <button
              type="button"
              disabled
              aria-disabled="true"
              aria-label="Notifikasi"
              className="relative inline-flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-outline opacity-60">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true">
                notifications
              </span>
              <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-brand-blue" />
            </button>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsProfileOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest py-1.5 pl-2 pr-3 transition-colors hover:bg-light-surface-container-low cursor-pointer">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-light-inverse-surface font-label text-label-md text-light-inverse-on-surface">
                  {initials}
                </span>
                <span className="hidden font-label text-label-lg text-light-on-surface sm:inline">
                  {displayName}
                </span>
                <span
                  className="material-symbols-outlined text-title-md text-light-outline"
                  aria-hidden="true">
                  expand_more
                </span>
              </button>

              {isProfileOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-2 shadow-lg">
                  <div className="mb-1 border-b border-light-outline-variant px-3 py-2">
                    <p className="font-title text-title-md text-light-on-surface">
                      {displayName}
                    </p>
                    <p className="font-body text-body-md text-light-outline">
                      {user?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate("/orders");
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 font-label text-label-lg text-light-on-surface transition-colors hover:bg-light-surface">
                    <span
                      className="material-symbols-outlined text-title-md text-light-outline"
                      aria-hidden="true">
                      receipt_long
                    </span>
                    <span>Riwayat Pemesanan</span>
                  </button>
                  {isAdmin && user && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsProfileOpen(false);
                        navigate("/admin");
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 font-label text-label-lg text-brand-deep transition-colors hover:bg-light-surface">
                      <span
                        className="material-symbols-outlined text-title-md text-brand-deep"
                        aria-hidden="true">
                        admin_panel_settings
                      </span>
                      <span>Dashboard Admin</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2.5 border-t border-light-outline-variant pt-2.5 font-label text-label-lg text-danger transition-colors hover:bg-light-surface">
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true">
                      logout
                    </span>
                    <span>Keluar</span>
                  </button>
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-light-on-surface transition-colors hover:bg-light-surface-container-high">
              Masuk
            </button>
            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-brand-blue px-5 py-2.5 font-label text-label-lg text-light-on-primary transition-colors hover:bg-brand-deep">
              Daftar
            </button>
          </>
        )}
      </div>

      {isMobileMenuOpen ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full z-50 border-b border-light-outline-variant bg-light-surface p-4 shadow-sm md:hidden print:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                navigate("/events");
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg bg-brand-tint px-3 py-2.5 text-left font-label text-label-lg text-brand-deep">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                calendar_month
              </span>
              <span>Jadwal</span>
            </button>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="flex w-full cursor-not-allowed items-center gap-2 rounded-lg px-3 py-2.5 text-left font-label text-label-lg text-light-outline opacity-60">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                info
              </span>
              <span>Tentang</span>
            </button>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="flex w-full cursor-not-allowed items-center gap-2 rounded-lg px-3 py-2.5 text-left font-label text-label-lg text-light-outline opacity-60">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                help
              </span>
              <span>Bantuan</span>
            </button>
          </div>
        </div>
      ) : null}
    </nav>
  );
};

export default Navbar;
