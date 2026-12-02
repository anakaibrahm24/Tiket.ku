const links = ["Jadwal", "Tentang", "Bantuan", "Kontak"];

export const FooterLinks = () => {
  return (
    <nav className="flex flex-wrap items-center gap-6" aria-label="Tautan footer">
      {links.map((l) => (
        <a
          key={l}
          href="#"
          className="cursor-pointer text-sm text-ink-600 hover:text-brand-blue"
        >
          {l}
        </a>
      ))}
    </nav>
  );
};