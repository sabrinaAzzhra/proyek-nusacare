"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import { Permission } from "@/types/role";

export function usePermission(permission?: Permission) {
  const { hasPermission, role } = useAuth();

  const isAllowed = permission ? hasPermission(permission) : true;

  return {
    isAllowed,
    role,
    hasPermission,
  };
}
