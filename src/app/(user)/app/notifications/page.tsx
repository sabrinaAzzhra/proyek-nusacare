"use client";

import React from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { useAuth } from "@/lib/auth/AuthContext";
import { NotificationCenterView } from "@/features/notifications/components/NotificationCenterView";

export default function UserNotificationsPage() {
  const { user } = useAuth();
  const userId = user?.id || "user-1";

  return (
    <MobileShell title="Notifikasi" showBack>
      <div className="mx-auto max-w-6xl py-1 sm:py-2">
        <NotificationCenterView
          userId={userId}
          role="user"
          title="Notifikasi & Peringatan Warga"
          subtitle="Pantau peringatan dini BMKG, informasi BNPB/BPBD, pembaruan kegiatan relawan, dan status laporan Anda."
        />
      </div>
    </MobileShell>
  );
}
