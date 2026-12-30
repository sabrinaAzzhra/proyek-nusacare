"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Clock, Bell, User, PlusCircle } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const { user, role } = useAuth();
  const effectiveUserId = user?.id || (role === "user" ? "user-1" : "");
  const { unreadCount } = useNotifications(effectiveUserId);

  const navItems = [
    { label: "Home", href: "/app", altHref: "/user", icon: Home },
    { label: "Explore", href: "/app/explore", altHref: "/user/explore", icon: Compass },
    { label: "Activity", href: "/app/activity", altHref: "/user/activity", icon: Clock },
    { label: "Notifikasi", href: "/app/notifications", altHref: "/user/notifications", icon: Bell, badge: unreadCount > 0 ? unreadCount : undefined },
    { label: "Profil", href: "/app/profile", altHref: "/user/profile", icon: User },
  ];

  return (
    <nav
      aria-label="Navigasi Utama Mobile"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-nc-border bg-nc-surface/95 px-2 pb-safe backdrop-blur-md md:hidden"
    >
      <div className="relative mx-auto flex h-16 max-w-md items-center justify-around">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            pathname === item.altHref ||
            (item.href !== "/app" && (pathname?.startsWith(item.href) || pathname?.startsWith(item.altHref)));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center py-1 text-center transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-pink-500 rounded-xl",
                isActive
                  ? "text-nc-pink-500 font-bold"
                  : "text-nc-gray hover:text-nc-navy"
              )}
            >
              <div className="relative">
                <Icon className={cn("h-5 w-5", isActive && "scale-110")} aria-hidden="true" />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-nc-pink-500 text-[10px] font-bold text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-1 text-[11px] leading-none tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Floating Center Report Action according to Section 14 of Design System */}
      <div className="fixed bottom-20 right-5 z-40 md:hidden">
        <Link
          href="/app/reports/new"
          aria-label="Laporkan Bencana"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-nc-gradient text-white shadow-nc-pink hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-nc-pink-500"
        >
          <PlusCircle className="h-7 w-7" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
