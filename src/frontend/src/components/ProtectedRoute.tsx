import { ReactNode } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../hooks/useQueries";
import { Navigate } from "@tanstack/react-router";
import { UserType } from "../backend.d";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  requireUserType?: UserType;
  requireAdmin?: boolean;
}

export function ProtectedRoute({
  children,
  requireUserType,
  requireAdmin,
}: ProtectedRouteProps) {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();

  // Wait for auth initialization
  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!identity) {
    return <Navigate to="/login" />;
  }

  // Wait for profile to load
  if (isLoading || !isFetched) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to register if no profile
  if (!userProfile) {
    return <Navigate to="/register" />;
  }

  // Check user type requirement
  if (requireUserType && userProfile.userType !== requireUserType) {
    return <Navigate to="/" />;
  }

  // Check admin requirement (would need backend support)
  if (requireAdmin) {
    // For now, redirect non-admins
    return <Navigate to="/" />;
  }

  return <>{children}</>;
}
