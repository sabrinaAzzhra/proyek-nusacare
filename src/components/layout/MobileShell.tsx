"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft, Search, User } from "lucide-react";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/lib/auth/AuthContext";
import { NotificationBellButton } from "@/features/notifications/components/NotificationBellButton";

export interface MobileShellProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  fallbackHref?: string;
  children: React.ReactNode;
}

function getContextualFallback(pathname: string): string {
  if (pathname.startsWith("/app/reports")) return "/app/reports";
  if (pathname.startsWith("/app/incidents")) return "/app/incidents";
  if (pathname.startsWith("/app/aid")) return "/app/aid";
  if (pathname.startsWith("/app/alerts")) return "/app/alerts";
  if (pathname.startsWith("/app/forum")) return "/app/forum";
  if (pathname.startsWith("/app/donations")) return "/app/donations";
  if (pathname.startsWith("/app/volunteers")) return "/app/volunteers";
  if (pathname.startsWith("/officer/reports")) return "/officer/reports";
  if (pathname.startsWith("/officer/incidents")) return "/officer/incidents";
  if (pathname.startsWith("/officer/assessments")) return "/officer/assessments";
  if (pathname.startsWith("/officer/aid")) return "/officer/aid";
  if (pathname.startsWith("/partner/incidents")) return "/partner/incidents";
  if (pathname.startsWith("/partner/verification")) return "/partner/verification";
  if (pathname.startsWith("/partner/assessment")) return "/partner/assessment";
  if (pathname.startsWith("/admin/users")) return "/admin/users";
  if (pathname.startsWith("/admin/officers")) return "/admin/officers";
  if (pathname.startsWith("/admin/partners")) return "/admin/partners";
  if (pathname.startsWith("/admin/incidents")) return "/admin/incidents";
  if (pathname.startsWith("/admin/campaigns")) return "/admin/campaigns";
  return "/app";
}

export function MobileShell({
  title = "NusaCare",
  showBack = false,
  onBack,
  fallbackHref,
  children,
}: MobileShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const { user, role } = useAuth();

  const effectiveFallback = fallbackHref || getContextualFallback(pathname || "");

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== "undefined" && window.history.length > 2) {
      window.history.back();
    } else {
      router.push(effectiveFallback);
    }
  };

  return (
    <div className="min-h-screen bg-nc-bg text-nc-navy">
      {/* Desktop Sidebar (Master Spec Section 6.1) */}
      <Sidebar
        mobileOpen={mobileDrawerOpen}
        onMobileClose={() => setMobileDrawerOpen(false)}
      />

      {/* Main Panel wrapper */}
      <div className="lg:pl-64 flex flex-col min-h-screen pb-24 lg:pb-8">
        {/* Desktop Top Header (Hidden on Mobile) */}
        <header className="hidden lg:flex sticky top-0 z-20 h-16 w-full items-center justify-between border-b border-nc-border bg-nc-surface/95 px-8 backdrop-blur-md shadow-xs">
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari bencana, posko, donasi..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    router.push(`/app/explore?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                  }
                }}
                className="w-72 rounded-xl border border-nc-border bg-nc-bg py-2 pl-9 pr-4 text-xs text-nc-navy placeholder-nc-gray focus:border-nc-pink-500 focus:outline-none focus:ring-1 focus:ring-nc-pink-500 transition-all"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-nc-gray" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBellButton targetHref="/app/notifications" />

            {/* Profile pill */}
            <Link
              href="/app/profile"
              className="flex items-center gap-2.5 rounded-xl border border-nc-border bg-nc-surface px-3 py-1.5 shadow-nc-sm hover:border-nc-pink-300 transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-nc-pink-50 text-nc-pink-500 font-bold text-xs">
                {(user?.name?.toLowerCase().includes("demo user") ? "U" : user?.name?.[0]) || <User className="h-3.5 w-3.5" />}
              </div>
              <div className="text-left text-xs">
                <p className="font-bold text-nc-navy leading-none truncate max-w-[120px]">
                  {user?.name?.toLowerCase().includes("demo user") ? "User" : (user?.name || "User")}
                </p>
                <p className="text-[10px] text-nc-gray uppercase font-semibold">
                  {role === "user" ? "Warga" : role}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* Mobile Top Header (Hidden on Desktop) */}
        <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-nc-border bg-nc-surface/95 px-4 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            {showBack ? (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Kembali"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-nc-navy hover:text-nc-blue-500 hover:bg-nc-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <Link href="/app" className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded-xl">
                <Logo size="sm" showText={false} />
              </Link>
            )}
            <h1 className="text-body font-bold text-nc-navy tracking-tight truncate max-w-[200px]">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBellButton targetHref="/app/notifications" />
          </div>
        </header>

        {/* Main Content Area */}
        <main
          id="main-content"
          className="flex-1 px-4 py-5 max-w-md mx-auto w-full lg:max-w-7xl lg:px-8 lg:py-6"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Hidden on Desktop) */}
      <BottomNav />
    </div>
  );
}

