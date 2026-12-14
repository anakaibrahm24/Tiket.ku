import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Navigate } from "react-router-dom";
import { useSession } from "@/hooks/useSession";

vi.mock("react-router-dom", () => ({
  Navigate: (props: { to: string }) => (
    <div data-testid="navigate" data-to={props.to} />
  ),
  useLocation: () => ({ pathname: "/", search: "" }),
}));

vi.mock("@/hooks/useSession", () => ({ useSession: vi.fn() }));

import { RequireAdmin } from "./RequireAdmin";

const mockSession = (partial: Partial<ReturnType<typeof useSession>>) => {
  vi.mocked(useSession).mockReturnValue({
    isLoggedIn: false,
    isLoading: false,
    isAdmin: false,
    ...partial,
  } as ReturnType<typeof useSession>);
};

describe("RequireAdmin", () => {
  it("renders children when user is admin", () => {
    mockSession({ isLoggedIn: true, isAdmin: true });
    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );
    expect(screen.getByTestId("admin-content")).toBeInTheDocument();
  });

  it("redirects to home when user is not admin", () => {
    mockSession({ isLoggedIn: true, isAdmin: false });
    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );
    expect(screen.queryByTestId("admin-content")).toBeNull();
    expect(screen.getByTestId("navigate")).toHaveAttribute("data-to", "/");
  });

  it("redirects to login when not logged in", () => {
    mockSession({ isLoggedIn: false });
    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );
    expect(screen.queryByTestId("admin-content")).toBeNull();
    expect(screen.getByTestId("navigate")).toHaveAttribute("data-to", "/login");
  });

  it("shows loading overlay while session is loading", () => {
    mockSession({ isLoading: true });
    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Area</div>
      </RequireAdmin>,
    );
    expect(screen.getByText("Memuat sesi...")).toBeInTheDocument();
  });
});
