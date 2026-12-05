import { Navigate, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSession } from "@/hooks/useSession";

const ProtectedAdminRoute = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { isLoggedIn, isLoading, session } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    // Check if user is logged in and has admin role
    const checkAdmin = async () => {
      if (isLoading) return;

      if (!isLoggedIn) {
        // Not logged in, redirect to login
        setHasChecked(true);
        navigate("/login", { replace: true });
      } else if (session?.user?.user_metadata?.role !== "admin") {
        // Logged in but not admin, redirect to events
        setHasChecked(true);
        navigate("/events", { replace: true });
      } else {
        // Admin user, allow access
        setHasChecked(true);
      }
    };

    checkAdmin();
  }, [isLoggedIn, isLoading, session, navigate]);

  // Show spinner while checking
  if (!hasChecked && isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Memeriksa akses...</div>;
  }

  // If not admin and not checked yet, show loading
  if (!hasChecked) {
    return null;
  }

  // Always allow access if user is on login page regardless of role
  if (location.pathname === "/login") {
    return children;
  }

  // Check if user is trying to access admin routes
  if (location.pathname.startsWith("/admin")) {
    if (!isLoggedIn || session?.user?.user_metadata?.role !== "admin") {
      navigate("/events", { replace: true });
      return null;
    }
  }

  return children;
};

export default ProtectedAdminRoute;