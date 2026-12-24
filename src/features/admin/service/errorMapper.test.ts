import { describe, expect, it } from "vitest";
import { mapAdminError } from "./errorMapper";

describe("mapAdminError", () => {
  it("maps FK violation (code 23503 number) to user-friendly message", () => {
    const result = mapAdminError({ code: 23503 });
    expect(result).toBe("Data masih digunakan, gagal dihapus.");
  });

  it("maps FK violation (code 23503 string) to user-friendly message", () => {
    const result = mapAdminError({ code: "23503" });
    expect(result).toBe("Data masih digunakan, gagal dihapus.");
  });

  it("maps unique violation (code 23505 number) to user-friendly message", () => {
    const result = mapAdminError({ code: 23505 });
    expect(result).toBe("Nama kategori sudah ada.");
  });

  it("maps unique violation (code 23505 string) to user-friendly message", () => {
    const result = mapAdminError({ code: "23505" });
    expect(result).toBe("Nama kategori sudah ada.");
  });

  it("maps RLS/access violation (code 42501) to user-friendly message", () => {
    const result = mapAdminError({ code: 42501 });
    expect(result).toBe("Akses ditolak: Anda bukan admin.");
  });

  it("maps RLS/access violation (code PGRST301) to user-friendly message", () => {
    const result = mapAdminError({ code: "PGRST301" });
    expect(result).toBe("Akses ditolak: Anda bukan admin.");
  });

  it("returns generic message when no code is provided", () => {
    const result = mapAdminError({});
    expect(result).toBe("Gagal menyimpan data. Coba lagi.");
  });

  it("returns generic message when err.message exists but code does not", () => {
    // Sanitized: raw err.message should NOT be returned to user
    const result = mapAdminError({ message: "some database error detail" });
    // Should return generic message, not the raw database message
    expect(result).toBe("Gagal menyimpan data. Coba lagi.");
  });
});