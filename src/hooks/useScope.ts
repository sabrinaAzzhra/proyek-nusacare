"use client";

import { useAuth } from "@/lib/auth/AuthContext";

export function useScope() {
  const { activeScope, setActiveScope, isInScope } = useAuth();

  return {
    activeScope,
    setActiveScope,
    isInScope,
  };
}
