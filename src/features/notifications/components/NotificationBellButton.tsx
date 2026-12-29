"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { NotificationItem } from "@/types/notifications";

function getNotificationsRouteForRole(role?: string): string {
  switch (role) {
    case "officer":
      return "/officer/notifications";
    case "partner":
      return "/partner/notifications";
    case "admin":
      return "/admin/notifications";
    default:
      return "/app/notifications";
  }
}

export function NotificationBellButton({ targetHref }: { targetHref?: string }) {
  const { user, role } = useAuth();
  const effectiveUserId =
    user?.id ||
    (role === "officer"
      ? "officer-1"
      : role === "partner"
      ? "partner-1"
      : role === "admin"
      ? "admin-1"
      : "user-1");
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications(effectiveUserId);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const notificationsHref = targetHref || getNotificationsRouteForRole(role);
  const previewItems = notifications.filter((n) => n.status !== "ARCHIVED").slice(0, 5);

  useEffect(() => {
    const onOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          unreadCount > 0 ? `Lihat notifikasi, ${unreadCount} belum dibaca` : "Lihat notifikasi"
        }
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-nc-navy hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">
          {unreadCount > 0 ? "Ada notifikasi baru" : "Tidak ada notifikasi"}
        </span>
        {unreadCount > 0 && (
          <span
            data-testid="notification-bell-badge"
            className="absolute -top-1 -right-1 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-nc-pink-500 px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pratinjau Pusat Notifikasi"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-[0_12px_32px_rgba(23,37,84,0.10)] z-50 overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-nc-navy">Notifikasi</p>
              <p className="text-[11px] text-slate-500">
                {unreadCount > 0
                  ? `${unreadCount} notifikasi belum dibaca`
                  : "Semua notifikasi telah terbaca"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void markAllAsRead()}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-nc-navy hover:bg-slate-100 transition-colors"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Tandai Dibaca
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {previewItems.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                Belum ada notifikasi pada akun Anda.
              </div>
            ) : (
              previewItems.map((item: NotificationItem) => (
                <Link
                  key={item.id}
                  href={item.deepLink || notificationsHref}
                  onClick={() => {
                    if (item.status === "UNREAD") void markAsRead(item.id);
                    setOpen(false);
                  }}
                  className={`flex items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                    item.status === "UNREAD" ? "bg-slate-50/70" : ""
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.status === "UNREAD" ? "bg-nc-pink-500" : "bg-transparent"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-[10.5px] font-semibold text-slate-500">
                      {item.category}
                    </span>
                    <p className="truncate text-xs font-semibold text-nc-navy mt-0.5">
                      {item.title}
                    </p>
                    <p className="line-clamp-2 text-[11px] text-slate-500 mt-0.5">
                      {item.message}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2.5">
            <Link
              href={notificationsHref}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between text-xs font-semibold text-nc-navy hover:text-nc-pink-600 transition-colors"
            >
              <span>Buka Pusat Notifikasi Lengkap</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
