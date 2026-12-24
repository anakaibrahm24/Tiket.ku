import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import LoadingState from "@/components/LoadingState";
import { useSession } from "@/hooks/useSession";

const RequireAdmin = ({ children }: { children: ReactNode }) => {
  const { isLoading, isLoggedIn, isAdmin } = useSession();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState overlay message="Memuat sesi..." />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export { RequireAdmin };
export default RequireAdmin;
