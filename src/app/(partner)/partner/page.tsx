"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/AuthContext";
import { useReports } from "@/features/reports/hooks/useReports";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { usePartners } from "@/features/partners/hooks/usePartners";
import { useFieldOperations } from "@/features/field-operations/hooks/useFieldOperations";
import {
  Handshake,
  FileCheck,
  ClipboardList,
  AlertTriangle,
  Users,
  PackageCheck,
  Share2,
} from "lucide-react";

export default function PartnerDashboardPage() {
  const { hasPermission, isInScope } = useAuth();
  const { allReports } = useReports();
  const { allIncidents } = useIncidents();
  const { assignments } = usePartners();
  const { tasks: fieldTasks } = useFieldOperations();

  // Partner sees only in-scope assigned items
  const scopedReports = allReports.filter((r) => isInScope(r.scope));
  const scopedIncidents = allIncidents.filter((i) => isInScope(i.scope));

  // Partner permissions
  const canVerify = hasPermission("partner.verification") || hasPermission("verification");
  const canAssess = hasPermission("partner.assessment") || hasPermission("assessment");
  const canVolunteer = hasPermission("partner.volunteer") || hasPermission("volunteer_management");
  const canDistribute = hasPermission("partner.distribution") || hasPermission("aid_management");
  const canUpdate = hasPermission("partner.update") || hasPermission("field_operations");

  // Specific assignment queues
  const activeAssignments = assignments.filter((a) => a.status === "ASSIGNED" || a.status === "IN_PROGRESS");
  const volunteerTasks = activeAssignments.filter((a) => a.taskType === "VOLUNTEER");
  const distributionTasks = activeAssignments.filter((a) => a.taskType === "DISTRIBUTION");
  const pendingFieldUpdates = fieldTasks.filter(
    (t) => t.status === "ACCEPTED" || t.status === "IN_PROGRESS"
  );

  return (
    <DashboardShell breadcrumbs={[{ label: "Portal Mitra (Partner)" }]}>
      <div className="space-y-8 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <Handshake className="h-6 w-6 text-nc-blue-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Portal Kolaborasi Mitra (Partner)
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Mandat operasional berbasis penugasan resmi, verifikasi lapangan, asesmen, dan koordinasi bantuan terpadu.
          </p>
        </div>

        {/* 6 Key Operational Metric Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Insiden Ditugaskan"
            value={String(scopedIncidents.length)}
            icon={AlertTriangle}
            variant="blue"
            subtitle="Sesuai penugasan & scope wilayah"
          />
          <StatCard
            title="Tugas Verifikasi Lapangan"
            value={canVerify ? String(scopedReports.filter((r) => r.status === "UNDER_VERIFICATION").length) : "0"}
            icon={FileCheck}
            variant="pink"
            subtitle={canVerify ? "Menunggu observasi mitra" : "Perlu izin partner.verification"}
          />
          <StatCard
            title="Asesmen Kebutuhan Bersama"
            value={canAssess ? String(scopedIncidents.filter((i) => i.assessmentStatus !== "COMPLETED").length) : "0"}
            icon={ClipboardList}
            variant="purple"
            subtitle={canAssess ? "Dalam proses penilaian" : "Perlu izin partner.assessment"}
          />
          <StatCard
            title="Dukungan Relawan"
            value={canVolunteer ? String(volunteerTasks.length) : "0"}
            icon={Users}
            variant="blue"
            subtitle={canVolunteer ? "Kloter relawan aktif dikoordinasikan" : "Perlu izin partner.volunteer"}
          />
          <StatCard
            title="Penyaluran Bantuan"
            value={canDistribute ? String(distributionTasks.length) : "0"}
            icon={PackageCheck}
            variant="pink"
            subtitle={canDistribute ? "Tugas distribusi logistik berjalan" : "Perlu izin partner.distribution"}
          />
          <StatCard
            title="Laporan Lapangan Aktif"
            value={canUpdate ? String(pendingFieldUpdates.length) : "0"}
            icon={Share2}
            variant="purple"
            subtitle={canUpdate ? "Pembaruan berkala posko & lapangan" : "Perlu izin partner.update"}
          />
        </div>

        {/* Operational Queues Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. Assigned Incidents */}
          <Card className="border border-nc-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-nc-border pb-3">
              <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-nc-blue-500" /> Insiden Dalam Penugasan
              </CardTitle>
              <Link href="/partner/incidents" className="text-xs font-bold text-nc-blue-500 hover:underline">
                Buka Semua →
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              {scopedIncidents.length === 0 ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Tidak ada penugasan insiden aktif dalam lingkup wilayah Anda.
                </p>
              ) : (
                <div className="divide-y divide-nc-border">
                  {scopedIncidents.slice(0, 3).map((inc) => (
                    <div key={inc.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-nc-navy">{inc.id}</span>
                          <Badge variant="blue" size="sm">{inc.disasterType}</Badge>
                        </div>
                        <p className="text-xs font-bold text-nc-navy mt-0.5">{inc.title}</p>
                        <p className="text-[11px] text-nc-gray truncate max-w-xs">{inc.address}</p>
                      </div>
                      <Link href={`/partner/incidents/${inc.id}`}>
                        <Button size="sm" variant="outline" className="text-xs">
                          Buka Detail
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2. Verification Tasks */}
          <Card className="border border-nc-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-nc-border pb-3">
              <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                <FileCheck className="h-4 w-4 text-nc-pink-500" /> Tugas Verifikasi Lapangan
              </CardTitle>
              {canVerify && (
                <Link href="/partner/verification" className="text-xs font-bold text-nc-pink-500 hover:underline">
                  Antrean Verifikasi →
                </Link>
              )}
            </CardHeader>
            <CardContent className="pt-3">
              {!canVerify ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Akun mitra belum memiliki permission <code>partner.verification</code>.
                </p>
              ) : scopedReports.length === 0 ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Tidak ada laporan bencana baru dalam wilayah tugas Anda.
                </p>
              ) : (
                <div className="divide-y divide-nc-border">
                  {scopedReports.slice(0, 3).map((r) => (
                    <div key={r.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-nc-navy">{r.id}</span>
                          <Badge variant="purple" size="sm">{r.disasterType}</Badge>
                        </div>
                        <p className="text-[11px] text-nc-gray truncate max-w-xs">{r.address}</p>
                      </div>
                      <Link href={`/partner/verification/${r.id}`}>
                        <Button size="sm" variant="outline" className="text-xs">
                          Observasi
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 3. Assessment Tasks */}
          <Card className="border border-nc-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-nc-border pb-3">
              <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                <ClipboardList className="h-4 w-4 text-nc-purple-500" /> Asesmen Kebutuhan Bersama
              </CardTitle>
              {canAssess && (
                <Link href="/partner/assessment" className="text-xs font-bold text-nc-purple-500 hover:underline">
                  Buka Asesmen →
                </Link>
              )}
            </CardHeader>
            <CardContent className="pt-3">
              {!canAssess ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Akun Anda belum memiliki permission <code>partner.assessment</code>.
                </p>
              ) : scopedIncidents.length === 0 ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Tidak ada kebutuhan asesmen baru.
                </p>
              ) : (
                <div className="divide-y divide-nc-border">
                  {scopedIncidents.slice(0, 3).map((inc) => (
                    <div key={inc.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-nc-navy">{inc.title}</p>
                        <p className="text-[11px] text-nc-gray truncate max-w-xs">{inc.address}</p>
                      </div>
                      <Link href={`/partner/assessment/${inc.id}`}>
                        <Button size="sm" className="bg-nc-purple-500 text-white hover:bg-nc-purple-600 text-xs">
                          Input Asesmen
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 4. Aid & Distribution Tasks */}
          <Card className="border border-nc-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-nc-border pb-3">
              <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                <PackageCheck className="h-4 w-4 text-nc-pink-500" /> Penyaluran Bantuan & Logistik
              </CardTitle>
              {canDistribute && (
                <Link href="/partner/aid-distribution" className="text-xs font-bold text-nc-pink-500 hover:underline">
                  Kelola Penyaluran →
                </Link>
              )}
            </CardHeader>
            <CardContent className="pt-3">
              {!canDistribute ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Akun Anda belum memiliki permission <code>partner.distribution</code>.
                </p>
              ) : distributionTasks.length === 0 ? (
                <p className="text-xs text-nc-gray py-4 text-center">
                  Belum ada tugas distribusi bantuan yang dialokasikan.
                </p>
              ) : (
                <div className="divide-y divide-nc-border">
                  {distributionTasks.slice(0, 3).map((asg) => (
                    <div key={asg.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-nc-navy">{asg.id}</span>
                        <p className="text-xs font-bold text-nc-navy mt-0.5">{asg.incidentTitle}</p>
                        <p className="text-[11px] text-nc-gray">{asg.notes || "Koordinasi logistik posko"}</p>
                      </div>
                      <Badge variant="blue" size="sm">{asg.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
