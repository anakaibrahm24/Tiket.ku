import { cn } from "@/lib/utils";

const links = ["Jadwal", "Tentang", "Bantuan", "Kontak"];

export const FooterLinks = () => {
  return (
    <nav className="flex flex-wrap items-center gap-6" aria-label="Tautan footer">
      {links.map((l) => (
        <a
          key={l}
          href="#"
          className={cn(
            "font-body text-body-md text-light-on-surface-variant hover:text-brand-blue transition-colors duration-150 ease-out motion-reduce:transition-none",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-lowest rounded-sm"
          )}
        >
          {l}
        </a>
      ))}
    </nav>
  );
};