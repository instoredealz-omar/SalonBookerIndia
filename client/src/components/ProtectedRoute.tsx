import { ReactNode, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

type UserRole = "customer" | "vendor" | "admin";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

function getDefaultRedirect(role: UserRole | undefined): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "vendor":
      return "/vendor";
    case "customer":
      return "/";
    default:
      return "/login";
  }
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="space-y-4 w-full max-w-md p-8">
        <Skeleton className="h-8 w-3/4 mx-auto" />
        <Skeleton className="h-4 w-1/2 mx-auto" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}

export function ProtectedRoute({ children, allowedRoles, redirectTo }: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const shouldRedirectToLogin = !isLoading && !isAuthenticated;
  const hasWrongRole = !isLoading && isAuthenticated && user && !allowedRoles.includes(user.role);

  useEffect(() => {
    if (shouldRedirectToLogin) {
      setLocation("/login");
    } else if (hasWrongRole && user) {
      const redirect = redirectTo || getDefaultRedirect(user.role);
      setLocation(redirect);
    }
  }, [shouldRedirectToLogin, hasWrongRole, user, redirectTo, setLocation]);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (shouldRedirectToLogin || hasWrongRole) {
    return <LoadingSkeleton />;
  }

  return <>{children}</>;
}

export function PublicRoute({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function CustomerPublicRoute({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const isVendorOrAdmin = isAuthenticated && user && (user.role === "vendor" || user.role === "admin");

  useEffect(() => {
    if (isLoading) return;

    if (isVendorOrAdmin && user) {
      const redirect = getDefaultRedirect(user.role);
      setLocation(redirect);
    }
  }, [isLoading, isVendorOrAdmin, user, setLocation]);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isVendorOrAdmin) {
    return <LoadingSkeleton />;
  }

  return <>{children}</>;
}

export function AuthRedirect({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated && user) {
      const redirect = getDefaultRedirect(user.role);
      setLocation(redirect);
    }
  }, [isLoading, isAuthenticated, user, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md p-8">
          <Skeleton className="h-8 w-3/4 mx-auto" />
          <Skeleton className="h-4 w-1/2 mx-auto" />
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
