import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import { useSession } from "@/hooks/useSession";

vi.mock("@/features/auth/service/authService", () => ({
  getSession: () => new Promise(() => {}),
  onAuthStateChange: () => ({
    data: { subscription: { unsubscribe: vi.fn() } },
  }),
  signOut: vi.fn(),
}));

describe("useSession", () => {
  it("returns default state", () => {
    const { result } = renderHook(() => useSession());

    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.displayName).toBe("Pengguna");
  });
});
