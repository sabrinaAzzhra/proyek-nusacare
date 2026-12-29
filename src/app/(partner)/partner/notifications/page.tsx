"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/lib/auth/AuthContext";
import { NotificationCenterView } from "@/features/notifications/components/NotificationCenterView";

export default function PartnerNotificationsPage() {
  const { user, activeScope } = useAuth();
  const partnerId = user?.id || "partner-1";

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Partner", href: "/partner" },
        { label: "Notifications" },
      ]}
    >
      <NotificationCenterView
        userId={partnerId}
        role="partner"
        title="Pusat Notifikasi Partner Lapangan"
        subtitle={`Menampilkan notifikasi penugasan, kegiatan relawan, dan informasi resmi yang sesuai permission & scope ${activeScope?.name || "Anda"}.`}
      />
    </DashboardShell>
  );
}
