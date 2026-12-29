"use client";

import React from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Role } from "@/types/role";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";

interface RoleGuardProps {
  roles: Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RoleGuard({ roles, children, fallback }: RoleGuardProps) {
  const { role, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!roles.includes(role)) {
    return (
      fallback || (
        <PermissionDenied
          title="Akses Terbatas"
          description={`Halaman ini membutuhkan akses khusus role: ${roles.join(", ")}.`}
        />
      )
    );
  }

  return <>{children}</>;
}
