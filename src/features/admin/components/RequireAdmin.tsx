import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useSession } from "@/hooks/useSession";

const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedIn, isLoading, user } = useSession();
  const location = useLocation();

  if (isLoading) {
    return <Navigate to="/loading" state={{ from: location }} replace />;
  }

  if (!isLoggedIn || !user?.app_metadata?.role) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.app_metadata.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet>{children}</Outlet>;
};

export { RequireAdmin };
