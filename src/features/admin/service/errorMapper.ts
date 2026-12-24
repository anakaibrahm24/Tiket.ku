interface AdminError {
  code?: string | number;
  message?: string;
}

export const mapAdminError = (error: unknown): string => {
  const err = error as AdminError | undefined;
  const code = err?.code;
  // Map PostgreSQL error codes to user-friendly messages
  // All raw database information is sanitized — no error codes/stack traces leaked
  if (code === 23503 || code === "23503") {
    return "Data masih digunakan, gagal dihapus.";
  }
  if (code === 23505 || code === "23505") {
    return "Nama kategori sudah ada.";
  }
  if (code === 42501 || code === "42501" || code === "PGRST301") {
    return "Akses ditolak: Anda bukan admin.";
  }
  // Sanitized generic message — never return raw err.message to avoid leaking DB info
  return "Gagal menyimpan data. Coba lagi.";
};
