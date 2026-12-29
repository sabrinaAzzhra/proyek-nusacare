"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  useVolunteerCampaigns,
  useVolunteerApplications,
} from "@/features/volunteers/hooks/useVolunteers";
import { Activity, CheckCircle2, ShieldCheck, Users } from "lucide-react";

export default function AdminVolunteersMonitoringPage() {
  const { role, hasPermission } = useAuth();
  const { campaigns, isLoading } = useVolunteerCampaigns();
  const { applications } = useVolunteerApplications();

  const canMonitor =
    role === "admin" ||
    hasPermission("analytics.global.view") ||
    hasPermission("audit.view");

  if (!canMonitor) {
    return (
      <DashboardShell
        breadcrumbs={[
          { label: "Super Admin", href: "/admin" },
          { label: "Pemantauan Relawan" },
        ]}
      >
        <div className="py-12">
          <PermissionDenied
            title="Akses Terbatas"
            description="Halaman pemantauan kegiatan relawan hanya tersedia untuk Super Admin."
          />
        </div>
      </DashboardShell>
    );
  }

  const activeCount = campaigns.filter(
    (c) => c.status === "ACTIVE" || c.status === "IN_OPERATION"
  ).length;
  const completedCount = campaigns.filter(
    (c) => c.status === "COMPLETED" || c.status === "CLOSED"
  ).length;

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Super Admin", href: "/admin" },
        { label: "Pemantauan Relawan" },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        <div>
          <h1 className="text-2xl font-extrabold text-nc-navy tracking-tight">
            Pemantauan Kegiatan Relawan Nasional
          </h1>
          <p className="mt-1 text-sm text-nc-gray">
            Ringkasan tata kelola dan pemantauan seluruh kegiatan relawan, status pelaksanaan, dan jumlah pendaftar tanpa mengambil alih operasional petugas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Kegiatan Relawan"
            value={String(campaigns.length)}
            icon={Users}
            variant="blue"
            subtitle="Seluruh wilayah Indonesia"
          />
          <StatCard
            title="Kegiatan Aktif"
            value={String(activeCount)}
            icon={Activity}
            variant="pink"
            subtitle="Sedang beroperasi / terbuka"
          />
          <StatCard
            title="Kegiatan Selesai"
            value={String(completedCount)}
            icon={CheckCircle2}
            variant="purple"
            subtitle="Status COMPLETED & CLOSED"
          />
          <StatCard
            title="Total Pendaftar Masuk"
            value={String(applications.length)}
            icon={ShieldCheck}
            variant="default"
            subtitle="Data agregat backend"
          />
        </div>

        <Card className="rounded-[20px] border border-nc-border shadow-xs">
          <CardHeader className="border-b border-nc-border pb-3">
            <CardTitle className="text-sm font-bold text-nc-navy">
              Daftar Kegiatan Relawan (Mode Pemantauan)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {isLoading ? (
              <p className="text-xs text-nc-gray py-8 text-center">Memuat data kegiatan...</p>
            ) : campaigns.length === 0 ? (
              <p className="text-xs text-nc-gray py-8 text-center">
                Belum ada kegiatan relawan tercatat.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-nc-border text-nc-gray uppercase text-[10px]">
                      <th className="py-2.5 pr-3">ID & Nama Kegiatan</th>
                      <th className="py-2.5 pr-3">Kejadian / Kategori</th>
                      <th className="py-2.5 pr-3">Lokasi</th>
                      <th className="py-2.5 pr-3">Kebutuhan / Pendaftar</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-nc-border/70">
                    {campaigns.map((camp) => (
                      <tr key={camp.id}>
                        <td className="py-3 pr-3">
                          <span className="font-mono text-[10px] text-nc-gray block">
                            {camp.id}
                          </span>
                          <span className="font-bold text-nc-navy">{camp.title}</span>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge variant="neutral" size="sm" className="text-[10px]">
                            {camp.isGeneralActivity ? "Kegiatan Umum" : camp.incidentTitle}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 text-nc-slate">
                          {camp.location || "Indonesia"}
                        </td>
                        <td className="py-3 pr-3 tabular-nums">
                          {camp.totalApproved}/{camp.totalNeeded} disetujui ·{" "}
                          <strong>{camp.totalApplied}</strong> pendaftar
                        </td>
                        <td className="py-3">
                          <StatusBadge status={camp.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

