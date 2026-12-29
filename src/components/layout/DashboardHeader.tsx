"use client";

import React from "react";
import { Globe, MapPin, Menu, ChevronDown } from "lucide-react";
import { Breadcrumb, BreadcrumbItem } from "@/components/ui/Breadcrumb";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/lib/auth/AuthContext";
import { useScope } from "@/hooks/useScope";
import { Scope } from "@/types/role";
import { NotificationBellButton } from "@/features/notifications/components/NotificationBellButton";

export interface DashboardHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  onMenuClick?: () => void;
}

export function DashboardHeader({ breadcrumbs = [], onMenuClick }: DashboardHeaderProps) {
  const { user, role } = useAuth();
  const { activeScope, setActiveScope } = useScope();

  // Scope options for demonstration of scope boundary
  const availableScopes: Scope[] = [
    { type: "national", name: "Nasional (Seluruh Indonesia)" },
    { type: "province", name: "Jawa Barat" },
    { type: "regency", name: "Kab. Bandung" },
  ];

  const roleBadgeLabel =
    role === "admin"
      ? "Super Admin"
      : role === "officer"
      ? "NusaCare Officer"
      : role === "partner"
      ? "Partner"
      : "User";

  const selectedScopeName =
    availableScopes.find(
      (s) => s.name === activeScope?.name || s.type === activeScope?.type
    )?.name || availableScopes[0].name;

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
      {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka Menu Navigasi"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-nc-navy shadow-xs lg:hidden hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <Breadcrumb items={breadcrumbs} />
        </div>
      </div>

      {/* Right: Scope Selector, Notifications, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Clean Non-Redundant Scope Selector */}
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/90 pl-3 pr-2.5 py-1.5 text-xs shadow-[0_1px_4px_rgba(23,37,84,0.04)] hover:border-slate-300 transition-colors">
          {activeScope?.type === "national" ? (
            <Globe className="h-3.5 w-3.5 shrink-0 text-nc-blue-500" aria-hidden="true" />
          ) : (
            <MapPin className="h-3.5 w-3.5 shrink-0 text-nc-pink-500" aria-hidden="true" />
          )}
          <span className="font-semibold text-slate-500">Scope:</span>
          <div className="relative flex items-center">
            <select
              aria-label="Pilih Scope Tugas"
              value={selectedScopeName}
              onChange={(e) => {
                const selected = availableScopes.find(
                  (s) => s.name === e.target.value
                );
                if (selected) setActiveScope(selected);
              }}
              className="cursor-pointer appearance-none bg-transparent pr-5 font-bold text-nc-navy hover:text-nc-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded"
            >
              {availableScopes.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </div>
        </div>

        {/* Notifications Shortcut */}
        <NotificationBellButton />

        {/* Profile Pill */}
        <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white pl-1.5 pr-1.5 md:pr-3 py-1 shadow-[0_1px_4px_rgba(23,37,84,0.04)]">
          <Avatar name={user?.name || "Petugas"} size="sm" status="online" />
          <div className="hidden md:block text-left leading-tight">
            <p className="text-xs font-bold text-nc-navy max-w-[110px] truncate">
              {user?.name || "Officer"}
            </p>
            <p className="text-[10px] font-medium text-nc-gray">{roleBadgeLabel}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
