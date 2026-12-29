"use client";

import React from "react";
import Link from "next/link";
import { Users, UserCheck, Building2, ShieldCheck, Key, Globe, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { usePartners } from "@/features/partners/hooks/usePartners";
import {
  useVolunteerCampaigns,
  useVolunteerApplications,
} from "@/features/volunteers/hooks/useVolunteers";

export default function AdminDashboardPage() {
  const { users, officers, auditLogs, securityPolicy } = useAdministration();
  const { partners } = usePartners();
  const { campaigns: volunteerCampaigns } = useVolunteerCampaigns();
  const { applications: volunteerApplications } = useVolunteerApplications();

  const pendingPartners = partners.filter((p) => p.status === "PENDING_VERIFICATION");
  const activeUsers = users.filter((u) => u.status === "ACTIVE");
  const activeOfficers = officers.filter((o) => o.status === "ACTIVE");
  const activePartners = partners.filter((p) => p.status === "ACTIVE");
  const activeVolunteerCampaigns = volunteerCampaigns.filter(
    (c) => c.status === "ACTIVE" || c.status === "IN_OPERATION"
  );
  const completedVolunteerCampaigns = volunteerCampaigns.filter(
    (c) => c.status === "COMPLETED" || c.status === "CLOSED"
  );

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin Governance" }]}>
      <div className="space-y-8 text-left pb-16">
        <div>
          <h1 className="text-2xl font-extrabold text-nc-navy tracking-tight sm:text-3xl">
            Tata Kelola Platform Nasional
          </h1>
          <p className="mt-1 text-sm text-nc-gray">
            Pengawasan tata kelola akun, wewenang hak akses, scope penugasan, dan integritas platform NusaCare.
          </p>
        </div>

        {/* Platform Overview KPIs from real data */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Pengguna Warga"
            value={String(users.length)}
            icon={Users}
            variant="blue"
            subtitle={`${activeUsers.length} akun warga aktif`}
          />
          <StatCard
            title="Petugas Operasional"
            value={String(officers.length)}
            icon={UserCheck}
            variant="pink"
            subtitle={`${activeOfficers.length} petugas operasional terdaftar`}
          />
          <StatCard
            title="Organisasi Mitra"
            value={String(partners.length)}
            icon={Building2}
            variant="purple"
            subtitle={`${activePartners.length} mitra aktif • ${pendingPartners.length} menunggu verifikasi`}
          />
          <StatCard
            title="Status Keamanan Platform"
            value={securityPolicy?.status || "OPTIMAL"}
            icon={ShieldCheck}
            variant="default"
            subtitle={`${auditLogs.length} audit logs tercatat aman`}
          />
        </div>

        {/* Volunteer Activity Monitoring Summary (Read-only Governance Overview) */}
        <Card className="border border-nc-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-nc-border pb-3">
            <div>
              <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                <Users className="h-4 w-4 text-nc-blue-500" />
                <span>Ringkasan Kegiatan Relawan Nasional</span>
              </CardTitle>
              <p className="text-[11px] text-nc-gray mt-0.5">
                Pemantauan lintas wilayah kegiatan relawan aktif, selesai, dan pendaftar yang masuk
              </p>
            </div>
            <Link href="/admin/volunteers" className="shrink-0 inline-flex">
              <Button
                variant="outline"
                size="sm"
                className="text-xs whitespace-nowrap"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Pantau Relawan
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="rounded-xl border border-nc-border/70 bg-nc-surface p-3">
                <span className="text-[11px] text-nc-gray block">Total Kegiatan</span>
                <span className="text-xl font-black text-nc-navy tabular-nums">
                  {volunteerCampaigns.length}
                </span>
              </div>
              <div className="rounded-xl border border-nc-border/70 bg-nc-surface p-3">
                <span className="text-[11px] text-nc-gray block">Kegiatan Aktif</span>
                <span className="text-xl font-black text-nc-blue-600 tabular-nums">
                  {activeVolunteerCampaigns.length}
                </span>
              </div>
              <div className="rounded-xl border border-nc-border/70 bg-nc-surface p-3">
                <span className="text-[11px] text-nc-gray block">Kegiatan Selesai</span>
                <span className="text-xl font-black text-emerald-700 tabular-nums">
                  {completedVolunteerCampaigns.length}
                </span>
              </div>
              <div className="rounded-xl border border-nc-border/70 bg-nc-surface p-3">
                <span className="text-[11px] text-nc-gray block">Pendaftar Tercatat</span>
                <span className="text-xl font-black text-nc-purple-600 tabular-nums">
                  {volunteerApplications.length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Governance Content */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Pending Partner Verifications */}
          <Card className="border border-nc-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-nc-border pb-3">
              <div className="min-w-0 flex-1">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 shrink-0 text-nc-purple-500" />
                  <span className="truncate">Permohonan Verifikasi Mitra Baru</span>
                </CardTitle>
                <p className="text-[11px] text-nc-gray mt-0.5 line-clamp-1">
                  Organisasi kemanusiaan menunggu peninjauan profil dan izin akses
                </p>
              </div>
              <Link href="/admin/partners" className="shrink-0 inline-flex">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs whitespace-nowrap"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Kelola Semua
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              {pendingPartners.length === 0 ? (
                <p className="text-xs text-nc-gray py-6 text-center">
                  Tidak ada permohonan kemitraan baru yang menunggu verifikasi.
                </p>
              ) : (
                <div className="divide-y divide-nc-border">
                  {pendingPartners.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-nc-navy">{p.name}</span>
                          <Badge variant="purple" size="sm">{p.type}</Badge>
                        </div>
                        <p className="text-[11px] text-nc-gray mt-0.5">
                          Kontak: {p.contactPerson} • {p.province}
                        </p>
                      </div>
                      <Link href="/admin/partners">
                        <Button size="sm" variant="primary" className="text-xs">
                          Tinjau Berkas
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Governance & Audit Trail */}
          <Card className="border border-nc-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-nc-border pb-3">
              <div className="min-w-0 flex-1">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <Key className="h-4 w-4 shrink-0 text-nc-blue-500" />
                  <span className="truncate">Audit Log Tata Kelola Terbaru</span>
                </CardTitle>
                <p className="text-[11px] text-nc-gray mt-0.5 line-clamp-1">
                  Aktivitas perubahan wewenang, scope, dan penangguhan akun
                </p>
              </div>
              <Link href="/admin/audit-log" className="shrink-0 inline-flex">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs whitespace-nowrap"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Buka Log Lengkap
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-nc-gray py-6 text-center">
                  Belum ada catatan audit tata kelola.
                </p>
              ) : (
                <div className="divide-y divide-nc-border">
                  {auditLogs.slice(0, 4).map((log) => (
                    <div key={log.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-nc-navy">{log.action}</span>
                          <Badge variant="default" size="sm">{log.objectType}</Badge>
                        </div>
                        <p className="text-[11px] text-nc-gray mt-0.5">
                          Oleh: <strong>{log.actorName}</strong> ({log.actorRole})
                        </p>
                      </div>
                      <span className="text-[10px] text-nc-gray">
                        {new Date(log.timestamp).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Links to Governance Modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/admin/users" className="block">
            <Card className="hover:border-nc-blue-500/50 transition-all p-4 border border-nc-border">
              <div className="flex items-center justify-between">
                <Users className="h-5 w-5 text-nc-blue-500" />
                <ArrowRight className="h-4 w-4 text-nc-gray" />
              </div>
              <h4 className="text-sm font-bold text-nc-navy mt-2">Manajemen Pengguna</h4>
              <p className="text-[11px] text-nc-gray mt-0.5">Kontrol status akun warga & penangguhan</p>
            </Card>
          </Link>

          <Link href="/admin/officers" className="block">
            <Card className="hover:border-nc-pink-500/50 transition-all p-4 border border-nc-border">
              <div className="flex items-center justify-between">
                <UserCheck className="h-5 w-5 text-nc-pink-500" />
                <ArrowRight className="h-4 w-4 text-nc-gray" />
              </div>
              <h4 className="text-sm font-bold text-nc-navy mt-2">Petugas NusaCare</h4>
              <p className="text-[11px] text-nc-gray mt-0.5">Penetapan wewenang & wilayah tugas petugas</p>
            </Card>
          </Link>

          <Link href="/admin/roles-permissions" className="block">
            <Card className="hover:border-nc-purple-500/50 transition-all p-4 border border-nc-border">
              <div className="flex items-center justify-between">
                <Key className="h-5 w-5 text-nc-purple-500" />
                <ArrowRight className="h-4 w-4 text-nc-gray" />
              </div>
              <h4 className="text-sm font-bold text-nc-navy mt-2">Roles & Permissions</h4>
              <p className="text-[11px] text-nc-gray mt-0.5">5 peran baku & matriks hak akses resmi</p>
            </Card>
          </Link>

          <Link href="/admin/scopes" className="block">
            <Card className="hover:border-nc-blue-500/50 transition-all p-4 border border-nc-border">
              <div className="flex items-center justify-between">
                <Globe className="h-5 w-5 text-nc-blue-500" />
                <ArrowRight className="h-4 w-4 text-nc-gray" />
              </div>
              <h4 className="text-sm font-bold text-nc-navy mt-2">Scope Management</h4>
              <p className="text-[11px] text-nc-gray mt-0.5">Wilayah nasional, provinsi, kab/kota, kasus</p>
            </Card>
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
