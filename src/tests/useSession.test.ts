import { describe, it, expect } from "vitest";
import { useSession } from "@/hooks/useSession";

describe("useSession", () => {
  it("returns default state", () => {
    const { isLoggedIn, isLoading, displayName } = useSession();
    expect(isLoggedIn).toBe(false);
    expect(isLoading).toBe(true);
    expect(displayName).toBe("Pengguna");
  });
});
