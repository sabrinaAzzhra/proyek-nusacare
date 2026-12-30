"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as Icons from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { Logo } from "@/components/ui/Logo";
import {
  USER_NAV_GROUPS,
  OFFICER_NAV_GROUPS,
  PARTNER_NAV_GROUPS,
  ADMIN_NAV_GROUPS,
  NavGroup,
} from "@/config/navigation";
import { cn } from "@/lib/utils";

const ROOT_DASHBOARDS = ["/app", "/officer", "/partner", "/admin"];

function checkNavActive(itemHref: string, pathname: string): boolean {
  if (!pathname) return false;

  const [itemPath, itemQuery] = itemHref.split("?");

  // If item is a root dashboard link (/app, /officer, /partner, /admin),
  // it must strictly match only the exact dashboard path.
  if (ROOT_DASHBOARDS.includes(itemPath)) {
    return pathname === itemPath || pathname === `${itemPath}/`;
  }

  // Exact path match
  if (pathname === itemPath || pathname === `${itemPath}/`) {
    if (itemQuery && typeof window !== "undefined") {
      const currentParams = new URLSearchParams(window.location.search);
      const expectedParams = new URLSearchParams(itemQuery);
      return Array.from(expectedParams.entries()).every(
        ([key, val]) => currentParams.get(key) === val
      );
    }
    return true;
  }

  // Sub-path match (e.g. /app/incidents/INC-001 or /app/reports/new)
  return pathname.startsWith(`${itemPath}/`);
}

export interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  
  const { role, hasPermission, logout, user } = useAuth();
  const effectiveNotifUserId =
    user?.id ||
    (role === "officer"
      ? "officer-1"
      : role === "partner"
      ? "partner-1"
      : role === "admin"
      ? "admin-1"
      : role === "user"
      ? "user-1"
      : "");
  const { unreadCount } = useNotifications(effectiveNotifUserId);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const drawerRef = useRef<HTMLElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  // Focus trap and Escape key listener for mobile/tablet drawer
  useEffect(() => {
    if (typeof document === "undefined") return;

    if (mobileOpen) {
      previouslyFocusedElement.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = "hidden";

      const timer = setTimeout(() => {
        if (drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length > 0) {
            focusable[0].focus();
          } else {
            drawerRef.current.focus();
          }
        }
      }, 50);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onMobileClose?.();
          return;
        }

        if (e.key === "Tab" && drawerRef.current) {
          const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length === 0) return;

          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === firstEl) {
              e.preventDefault();
              lastEl.focus();
            }
          } else {
            if (document.activeElement === lastEl) {
              e.preventDefault();
              firstEl.focus();
            }
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
        window.removeEventListener("keydown", handleKeyDown);
        if (previouslyFocusedElement.current?.focus) {
          previouslyFocusedElement.current.focus();
        }
      };
    }
  }, [mobileOpen, onMobileClose]);

  const getGroups = (): NavGroup[] => {
    switch (role) {
      case "officer":
        return OFFICER_NAV_GROUPS;
      case "partner":
        return PARTNER_NAV_GROUPS;
      case "admin":
        return ADMIN_NAV_GROUPS;
      case "user":
        return USER_NAV_GROUPS;
      default:
        return USER_NAV_GROUPS;
    }
  };

  const navGroups = getGroups();

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5">
        <Logo
          size="md"
          showText={true}
          tagline={
            role === "admin"
              ? "Super Admin"
              : role === "partner"
              ? "Partner Portal"
              : role === "officer"
              ? "Command Center"
              : "Portal Warga"
          }
          taglineClassName="text-[10px] font-extrabold uppercase tracking-[0.09em] text-nc-pink-500"
        />
        {isMobile && onMobileClose && (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Tutup Menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-nc-gray hover:bg-slate-100 hover:text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
          >
            <Icons.X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-5">
        {navGroups.map((group, gIdx) => {
          // Filter items by permission
          const visibleItems = group.items.filter((item) => {
            if (!item.requiredPermission) return true;
            return hasPermission(item.requiredPermission);
          });

          if (visibleItems.length === 0) return null;

          return (
            <div key={gIdx} className="space-y-1.5">
              {group.groupTitle && (
                <p className="px-3 text-[10.5px] font-extrabold tracking-[0.09em] text-slate-400 uppercase">
                  {group.groupTitle}
                </p>
              )}

              <nav className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isLogoutItem = item.href === "#logout";
                  const isActive = !isLogoutItem && checkNavActive(item.href, pathname || "");

                  // Dynamic icon resolution from lucide
                  const IconComponent =
                    (Icons as unknown as Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>>)[
                      item.iconName
                    ] || Icons.Circle;

                  if (isLogoutItem) {
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => {
                          if (isMobile && onMobileClose) onMobileClose();
                          handleLogout();
                        }}
                        className="group w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold text-slate-600 hover:bg-red-50 hover:text-nc-critical transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-critical"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <IconComponent
                            className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-nc-critical transition-colors"
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.title}</span>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        if (isMobile && onMobileClose) onMobileClose();
                      }}
                      className={cn(
                        "group flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                        isActive
                          ? "bg-nc-gradient text-white shadow-[0_6px_18px_rgba(168,85,247,0.22)] font-bold"
                          : "font-semibold text-slate-600 hover:bg-slate-50 hover:text-nc-navy"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <IconComponent
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive ? "text-white" : "text-slate-400 group-hover:text-nc-navy"
                          )}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.title}</span>
                      </div>
                      {(() => {
                        const dynamicBadge = item.href.endsWith("/notifications")
                          ? unreadCount > 0
                            ? unreadCount
                            : undefined
                          : item.badge;
                        if (dynamicBadge === undefined) return null;
                        return (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-nc-pink-50 text-nc-pink-600"
                            )}
                          >
                            {typeof dynamicBadge === "number" && dynamicBadge > 99 ? "99+" : dynamicBadge}
                          </span>
                        );
                      })()}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}

        {role === "user" && (
          <div className="pt-3 border-t border-slate-100 space-y-1.5">
            <p className="px-3 text-[10px] font-bold tracking-[0.08em] text-slate-400 uppercase">
              Akses Publik
            </p>
            <div className="flex flex-wrap gap-1.5 px-2">
              {[
                { label: "Disaster Map", href: "/map" },
                { label: "Campaign", href: "/campaigns" },
                { label: "Relawan Publik", href: "/volunteers" },
                { label: "Forum Publik", href: "/forum" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    if (isMobile && onMobileClose) onMobileClose();
                  }}
                  className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-nc-pink-300 hover:text-nc-pink-600 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer / User Profile section */}
      <div className="border-t border-slate-200/80 p-3.5 bg-slate-50/70">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-[0_1px_4px_rgba(23,37,84,0.03)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-nc-pink-50 via-nc-purple-50 to-nc-blue-50 border border-nc-purple-200/60 font-extrabold text-nc-purple-700 text-xs">
              {(user?.name?.toLowerCase().includes("demo user") ? "U" : user?.name?.[0]?.toUpperCase()) || "U"}
            </div>
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-nc-navy truncate">
                {user?.name?.toLowerCase().includes("demo user")
                  ? "User"
                  : user?.name || (role === "admin" ? "Super Admin NusaCare" : role === "partner" ? "Partner NusaCare" : role === "officer" ? "NusaCare Officer" : "User")}
              </p>
              <p className="text-[11px] font-medium text-nc-gray truncate">
                {role === "admin" ? "Super Admin" : role === "officer" ? "NusaCare Officer" : role === "partner" ? "Partner" : "Warga / Relawan"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar dari akun (Logout)"
            title="Keluar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:text-nc-critical hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-critical"
          >
            <Icons.LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside aria-label="Navigasi Sidebar" className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-slate-200/80 bg-white">
        {renderContent(false)}
      </aside>

      {/* Tablet & Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-nc-navy/40 backdrop-blur-xs transition-opacity"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          {/* Drawer container with focus trap and role dialog */}
          <aside
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi Menu Utama"
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-nc-surface shadow-nc-lg border-r border-nc-border animate-in slide-in-from-left duration-200 outline-none"
          >
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
