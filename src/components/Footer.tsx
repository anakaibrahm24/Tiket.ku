

export const Footer = () => {
  return (
    <footer className="border-t border-light-outline bg-light-surface-container-lowest">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center lg:px-16">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-brand-blue text-light-on-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <span className="font-display text-title-md text-light-on-surface">Tiket.ku</span>
          <span className="ml-2 font-body text-body-md text-light-on-surface-variant">
            Platform resmi pemesanan tiket kawasan Stadion GBK.
          </span>
        </div>
        <p className="font-label text-label-md text-light-outline tabular-nums">
          Layanan Pelanggan 24/7 · E-Tiket Terverifikasi
        </p>
      </div>
    </footer>
  );
};
