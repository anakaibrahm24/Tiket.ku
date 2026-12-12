import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { useSession } from "@/hooks/useSession";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useSession", async () => {
  const actual = await vi.importActual("@/hooks/useSession");
  return {
    ...actual,
    useSession: vi.fn(),
  };
});

import { RequireAdmin } from "./RequireAdmin";

describe("RequireAdmin", () => {
  it("renders children when user is admin", () => {
    (useSession as jest.Mock).mockReturnValue({
      isLoggedIn: true,
      isLoading: false,
      displayName: "Admin",
      user: { app_metadata: { role: "admin" } },
    });

    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );

    expect(screen.getByTestId("admin-content")).toBeInTheDocument();
  });

  it("redirects to home when user is not admin", () => {
    (useSession as jest.Mock).mockReturnValue({
      isLoggedIn: true,
      isLoading: false,
      displayName: "User",
      user: { app_metadata: { role: "user" } },
    });

    const { navigate } = render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );

    // Navigation handled internally; check navigated route
    expect(navigate).toHaveBeenCalledWith("/");
  });

  it("redirects to login when user is not logged in", () => {
    (useSession as jest.Mock).mockReturnValue({
      isLoggedIn: false,
      isLoading: false,
      displayName: "",
      user: null,
    });

    const { navigate } = render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );

    expect(navigate).toHaveBeenCalledWith("/login");
  });
});
