"use client";

import React from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Permission } from "@/types/role";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";

interface PermissionGuardProps {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showDeniedUI?: boolean;
}

export function PermissionGuard({
  permission,
  children,
  fallback,
  showDeniedUI = true,
}: PermissionGuardProps) {
  const { hasPermission, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  const allowed = hasPermission(permission);

  if (!allowed) {
    if (fallback) return <>{fallback}</>;
    if (showDeniedUI) {
      return (
        <PermissionDenied
          title="Izin Diperlukan"
          description={`Anda tidak memiliki izin '${permission}' untuk mengakses bagian ini.`}
        />
      );
    }
    return null;
  }

  return <>{children}</>;
}
