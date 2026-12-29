"use client";

import React from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Scope } from "@/types/role";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";

interface ScopeGuardProps {
  targetScope: Scope;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showDeniedUI?: boolean;
}

export function ScopeGuard({
  targetScope,
  children,
  fallback,
  showDeniedUI = true,
}: ScopeGuardProps) {
  const { isInScope, isLoading } = useAuth();

  if (isLoading) return null;

  const inScope = isInScope(targetScope);

  if (!inScope) {
    if (fallback) return <>{fallback}</>;
    if (showDeniedUI) {
      return (
        <PermissionDenied
          title="Di Luar Wilayah / Scope Tugas"
          description={`Data atau fitur ini berada di luar scope tugas Anda (${targetScope.name}).`}
        />
      );
    }
    return null;
  }

  return <>{children}</>;
}
