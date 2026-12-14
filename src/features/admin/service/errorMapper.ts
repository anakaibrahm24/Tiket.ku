interface AdminError {
  code?: string | number;
  message?: string;
}

export const mapAdminError = (error: unknown): string => {
  const err = error as AdminError | undefined;
  const code = err?.code;
  if (code === 23503 || code === "23503") {
    return "Data masih digunakan, gagal dihapus.";
  }
  if (code === 23505 || code === "23505") {
    return "Nama kategori sudah ada.";
  }
  if (code === "42501" || code === "PGRST301" || code === "42501") {
    return "Akses ditolak: Anda bukan admin.";
  }
  if (err?.message) {
    return err.message;
  }
  return "Gagal menyimpan data. Coba lagi.";
};
