"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/lib/auth/AuthContext";
import { NotificationCenterView } from "@/features/notifications/components/NotificationCenterView";

export default function OfficerNotificationsPage() {
  const { user, activeScope } = useAuth();
  const officerId = user?.id || "officer-1";

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Officer", href: "/officer" },
        { label: "Notifications" },
      ]}
    >
      <NotificationCenterView
        userId={officerId}
        role="officer"
        title="Pusat Notifikasi Operasional Officer"
        subtitle={`Menampilkan laporan masyarakat wilayah ${activeScope?.name || "Nasional"}, peringatan dini BMKG, informasi BNPB/BPBD, serta pendaftaran dan pembaruan relawan.`}
      />
    </DashboardShell>
  );
}
