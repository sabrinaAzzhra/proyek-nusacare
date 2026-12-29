"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { Role, Permission, CanonicalPermission, Scope } from "@/types/role";
import { AuthState, UserProfile } from "@/types/auth";
import { normalizePermission } from "@/config/permissions";

interface AuthContextValue extends AuthState {
  loginAs: (role: Role, user?: Partial<UserProfile>, token?: string) => void;
  logout: () => void;
  expireSession: () => void;
  setActiveScope: (scope: Scope) => void;
  hasPermission: (permission: Permission | string) => boolean;
  isInScope: (targetScope: Scope) => boolean;
  refreshSession: () => void;
  updateCurrentUser: (updates: Partial<UserProfile>) => void;
}

const defaultState: AuthState = {
  user: null,
  role: "guest",
  isAuthenticated: false,
  isLoading: true,
  activeScope: undefined,
};

export const defaultAuthValue: AuthContextValue = {
  ...defaultState,
  isLoading: false,
  loginAs: () => {},
  logout: () => {},
  expireSession: () => {},
  setActiveScope: () => {},
  hasPermission: () => false,
  isInScope: () => false,
  refreshSession: () => {},
  updateCurrentUser: () => {},
};

const AuthContext = createContext<AuthContextValue>(defaultAuthValue);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(defaultState);

  const refreshSession = useCallback(() => {
    try {
      const storedRole = localStorage.getItem("nc_role") as Role | null;
      const storedUser = localStorage.getItem("nc_user");
      const storedScope = localStorage.getItem("nc_scope");

      if (storedRole && storedRole !== "guest") {
        const parsedUser: UserProfile = storedUser
          ? JSON.parse(storedUser)
          : {
              id: "mock-user-1",
              name: storedRole === "user" ? "User" : `Demo ${storedRole.toUpperCase()}`,
              email: `${storedRole}@nusacare.id`,
              role: storedRole,
              permissions: getDefaultPermissionsForRole(storedRole),
              scopes: [{ type: "national", name: "Nasional" }],
              isActive: true,
            };

        // Normalize "Demo user" to "User" per user requirement
        if (
          parsedUser &&
          parsedUser.name &&
          (parsedUser.name.toLowerCase() === "demo user" ||
            parsedUser.name.toLowerCase() === "demo user" ||
            (storedRole === "user" && parsedUser.name.toLowerCase().startsWith("demo ")))
        ) {
          parsedUser.name = "User";
          try {
            localStorage.setItem("nc_user", JSON.stringify(parsedUser));
          } catch {
            // safe storage ignore
          }
        }

        setState({
          user: parsedUser,
          role: storedRole,
          isAuthenticated: true,
          isLoading: false,
          activeScope: storedScope ? JSON.parse(storedScope) : parsedUser.scopes[0],
        });
        return;
      }
    } catch {
      // Fallback on error
    }

    setState({
      user: null,
      role: "guest",
      isAuthenticated: false,
      isLoading: false,
      activeScope: undefined,
    });
  }, []);

  const updateCurrentUser = useCallback(
    (updates: Partial<UserProfile>) => {
      setState((prev) => {
        if (!prev.user) return prev;
        const updatedUser: UserProfile = {
          ...prev.user,
          ...updates,
        };
        localStorage.setItem("nc_user", JSON.stringify(updatedUser));
        if (updates.scopes && updates.scopes.length > 0) {
          localStorage.setItem("nc_scope", JSON.stringify(updates.scopes[0]));
        }
        return {
          ...prev,
          user: updatedUser,
          activeScope: updates.scopes ? updates.scopes[0] : prev.activeScope,
        };
      });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("nc_session_update"));
      }
    },
    []
  );

  useEffect(() => {
    refreshSession();

    // Sync profile & scopes from MySQL /api/auth/me when a real JWT is present
    if (typeof window !== "undefined" && typeof fetch === "function") {
      try {
        const token = localStorage.getItem("nc_token");
        if (token && token.split(".").length === 3) {
          fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          })
            .then((res) => (res.ok ? res.json() : null))
            .then((payload) => {
              if (payload?.success && payload?.data?.id) {
                const dbUser = payload.data as UserProfile;
                localStorage.setItem("nc_user", JSON.stringify(dbUser));
                localStorage.setItem("nc_role", dbUser.role);
                if (dbUser.scopes?.length) {
                  localStorage.setItem("nc_scope", JSON.stringify(dbUser.scopes[0]));
                }
                refreshSession();
              }
            })
            .catch(() => {});
        }
      } catch {
        // Safe storage ignore
      }
    }

    if (typeof window !== "undefined") {
      const handleStorage = () => refreshSession();
      window.addEventListener("storage", handleStorage);
      return () => {
        window.removeEventListener("storage", handleStorage);
      };
    }
  }, [refreshSession]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem("nc_role");
      localStorage.removeItem("nc_user");
      localStorage.removeItem("nc_scope");
      localStorage.removeItem("nc_token");
      localStorage.removeItem("nc_auth_token");
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.clear();
      }
      if (typeof window !== "undefined" && typeof fetch === "function") {
        fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => {});
      }
    } catch {
      // Safe fallback
    }
    setState({
      user: null,
      role: "guest",
      isAuthenticated: false,
      isLoading: false,
      activeScope: undefined,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("nc_session_update"));
    }
  }, []);

  const expireSession = useCallback(() => {
    logout();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("nc_session_expired", { detail: { reason: "SESSION_EXPIRED" } }));
    }
  }, [logout]);

  const loginAs = useCallback(
    (role: Role, customUser?: Partial<UserProfile>, token?: string) => {
      if (role === "guest") {
        logout();
        return;
      }

      const defaultScope: Scope = { type: "national", name: "Indonesia" };
      const user: UserProfile = {
        id: customUser?.id || `user-${Date.now()}`,
        name: customUser?.name || (role === "user" ? "User" : `Demo ${role}`),
        email: customUser?.email || `${role}@nusacare.id`,
        phone: customUser?.phone,
        role,
        permissions: customUser?.permissions || getDefaultPermissionsForRole(role),
        scopes: customUser?.scopes || [defaultScope],
        isActive: true,
      };

      localStorage.setItem("nc_role", role);
      localStorage.setItem("nc_user", JSON.stringify(user));
      localStorage.setItem("nc_scope", JSON.stringify(user.scopes[0] || defaultScope));
      if (token) {
        localStorage.setItem("nc_token", token);
        localStorage.setItem("nc_auth_token", token);
      } else {
        localStorage.setItem("nc_token", "mock-session-token");
      }

      setState({
        user,
        role,
        isAuthenticated: true,
        isLoading: false,
        activeScope: user.scopes[0] || defaultScope,
      });

      if (typeof window !== "undefined") {
        setTimeout(() => {
          window.dispatchEvent(new Event("nc_session_update"));
        }, 0);
      }
    },
    [logout]
  );

  const setActiveScope = useCallback((scope: Scope) => {
    localStorage.setItem("nc_scope", JSON.stringify(scope));
    setState((prev) => ({ ...prev, activeScope: scope }));
  }, []);

  const hasPermission = useCallback(
    (permission: Permission | string): boolean => {
      if (!state.isAuthenticated || !state.user) return false;
      // Case N: Suspended / inactive account is strictly denied
      if (state.user.isActive === false) return false;

      // Normalization / Mapping: Legacy permissions MUST NOT directly grant access
      const canonical = normalizePermission(permission, state.role);
      if (!canonical) return false; // Unknown or invalid legacy permission denied

      if (state.role === "admin") return true;

      // Direct check against user canonical permissions only
      return state.user.permissions.includes(canonical);
    },
    [state.role, state.user, state.isAuthenticated]
  );

  const isInScope = useCallback(
    (targetScope: Scope): boolean => {
      if (!state.isAuthenticated || !state.user) return false;
      // Case N: Inactive / suspended account is strictly denied
      if (state.user.isActive === false) return false;
      if (state.role === "admin") return true;

      const userScopes = state.user.scopes || (state.activeScope ? [state.activeScope] : []);
      const currentActive = state.activeScope || userScopes[0];

      // If active scope is national, user can access anything
      if (currentActive?.type === "national") return true;

      // Incident-specific scope matching (mandatory for Partner assignments)
      if (targetScope.type === "incident") {
        return userScopes.some((s) => {
          if (s.type === "national") return true;
          if (s.type === "incident") {
            if (s.id && targetScope.id) return s.id === targetScope.id;
            return s.name.toLowerCase() === targetScope.name.toLowerCase();
          }
          // Officer with province scope matches if incident is within province
          if (s.type === "province" && targetScope.name.toLowerCase().includes(s.name.toLowerCase())) {
            return true;
          }
          return false;
        });
      }

      // Province/Regency matching
      return userScopes.some((s) => {
        if (s.type === "national") return true;
        if (s.type === targetScope.type) {
          const sName = s.name.toLowerCase().trim();
          const tName = targetScope.name.toLowerCase().trim();
          return sName === tName || tName.includes(sName) || sName.includes(tName);
        }
        // Province scope covers regencies if regency address/name references the province
        if (s.type === "province" && targetScope.type === "regency") {
          return targetScope.name.toLowerCase().includes(s.name.toLowerCase().trim());
        }
        return false;
      });
    },
    [state.isAuthenticated, state.user, state.role, state.activeScope]
  );

  const contextValue = useMemo(
    () => ({
      ...state,
      loginAs,
      logout,
      expireSession,
      setActiveScope,
      hasPermission,
      isInScope,
      refreshSession,
      updateCurrentUser,
    }),
    [state, loginAs, logout, expireSession, setActiveScope, hasPermission, isInScope, refreshSession, updateCurrentUser]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  return context || defaultAuthValue;
}

export function getDefaultPermissionsForRole(role: Role): CanonicalPermission[] {
  switch (role) {
    case "admin":
      return [
        "user.manage",
        "officer.manage",
        "partner.manage",
        "permission.manage",
        "scope.manage",
        "master_data.manage",
        "system_config.manage",
        "audit.view",
        "analytics.global.view",
        "security.manage",
      ];
    case "officer":
      return [
        "report.review",
        "report.verify",
        "evidence.request",
        "incident.create",
        "incident.manage",
        "assessment.manage",
        "donation_campaign.create",
        "donation_campaign.manage",
        "donation_finance.manage",
        "volunteer_campaign.create",
        "volunteer.manage",
        "aid.manage",
        "aid_tracking.update",
        "incident_update.create",
        "emergency_alert.create",
        "forum.moderate",
        "analytics.operational.view",
        "field_task.manage",
      ];
    case "partner":
      return [
        "partner.verification",
        "partner.assessment",
        "partner.volunteer",
        "partner.distribution",
        "partner.update",
        "partner.aid_fulfillment",
      ];
    case "user":
      return [
        "report.create",
        "volunteer.apply",
        "aid_request.create",
        "forum.create",
        "forum.report",
        "incident.view",
        "campaign.view",
        "map.view",
        "notification.view",
      ];
    case "guest":
    default:
      return [];
  }
}
