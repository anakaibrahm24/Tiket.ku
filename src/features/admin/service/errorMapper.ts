export const mapAdminError = (error: unknown): string => {
  const err = error as { code?: number; message?: string };
  switch (err.code) {
    case 23503:
      return "DataReferencedError: data masih digunakan, gagal dihapus.";
    case 23505:
      return "DuplicateError: nama kategori sudah ada.";
    case "42501":
    case "PGRST301":
      return "Akses ditolak: Anda bukan admin.";
    default:
      return "Gagal menyimpan data. Coba lagi.";
  }
};
