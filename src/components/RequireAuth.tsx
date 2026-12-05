import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import LoadingState from "@/components/LoadingState";
import { useSession } from "@/hooks/useSession";

interface RequireAuthProps {
  children: ReactNode;
}

export const RequireAuth = ({ children }: RequireAuthProps) => {
  const { isLoading, isLoggedIn } = useSession();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState overlay message="Memuat sesi..." />;
  }

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
};

export default RequireAuth;
