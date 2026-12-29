"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/lib/auth/AuthContext";
import { NotificationCenterView } from "@/features/notifications/components/NotificationCenterView";

export default function AdminNotificationsPage() {
  const { user } = useAuth();
  const adminId = user?.id || "admin-1";

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Super Admin", href: "/admin" },
        { label: "Notifications & Logs" },
      ]}
    >
      <NotificationCenterView
        userId={adminId}
        role="admin"
        title="System Notifications & Integration Logs"
        subtitle="Pantau peringatan sistem prioritas tinggi, kegagalan pengiriman email, serta status sinkronisasi BMKG / BNPB / BPBD."
      />
    </DashboardShell>
  );
}
