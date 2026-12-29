"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  FileCheck,
  ClipboardList,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useReports } from "@/features/reports/hooks/useReports";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAuth } from "@/lib/auth/AuthContext";

export default function OfficerDashboardPage() {
  const { allReports } = useReports();
  const { allIncidents } = useIncidents();
  const { activeScope } = useAuth();

  // Metrics from real data (unchanged)
  const pendingReports = allReports.filter(
    (r) => r.status === "UNDER_VERIFICATION" || r.status === "SCREENING"
  );
  const needsInfoReports = allReports.filter((r) => r.status === "NEEDS_MORE_INFORMATION");
  const activeIncidents = allIncidents.filter((i) => i.status !== "CLOSED");
  const pendingAssessments = allIncidents.filter(
    (i) => i.assessmentStatus === "PENDING" || i.assessmentStatus === "NOT_STARTED"
  );

  // Smart duplicate insights (unchanged)
  const duplicateReports = allReports.filter(
    (r) => r.matching.some((m) => m.type === "POTENTIAL_DUPLICATE")
  );

  return (
    <DashboardShell breadcrumbs={[{ label: "Officer Command Center" }]}>
      <div className="space-y-6 text-left">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-nc-navy tracking-tight">
              Pusat Komando Operasional
            </h1>
            <p className="text-xs sm:text-sm text-nc-gray">
              Ringkasan kasus bencana resmi, antrean verifikasi laporan warga, dan asesmen lapangan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/officer/reports">
              <Button
                size="sm"
                className="bg-nc-gradient text-white shadow-[0_6px_18px_rgba(232,62,140,0.22)] hover:opacity-95 transition-opacity"
              >
                <FileCheck className="mr-1.5 h-4 w-4" /> Antrean Verifikasi ({pendingReports.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Operational KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Kasus Bencana Aktif"
            value={String(activeIncidents.length)}
            icon={AlertTriangle}
            variant="pink"
            subtitle="Kasus resmi terverifikasi"
            className="rounded-[18px] border-slate-200/85 shadow-[0_2px_12px_rgba(23,37,84,0.04)] hover:shadow-[0_8px_24px_rgba(23,37,84,0.07)]"
          />
          <StatCard
            title="Menunggu Verifikasi"
            value={String(pendingReports.length)}
            icon={FileCheck}
            variant="blue"
            subtitle="Laporan perlu ditinjau verifikator"
            className="rounded-[18px] border-slate-200/85 shadow-[0_2px_12px_rgba(23,37,84,0.04)] hover:shadow-[0_8px_24px_rgba(23,37,84,0.07)]"
          />
          <StatCard
            title="Perlu Bukti Tambahan"
            value={String(needsInfoReports.length)}
            icon={Clock}
            variant="purple"
            subtitle="Menunggu respons dari pelapor"
            className="rounded-[18px] border-slate-200/85 shadow-[0_2px_12px_rgba(23,37,84,0.04)] hover:shadow-[0_8px_24px_rgba(23,37,84,0.07)]"
          />
          <StatCard
            title="Perlu Asesmen Kebutuhan"
            value={String(pendingAssessments.length)}
            icon={ClipboardList}
            variant="default"
            subtitle="Kasus siap diasesmen lapangan"
            className="rounded-[18px] border-slate-200/85 shadow-[0_2px_12px_rgba(23,37,84,0.04)] hover:shadow-[0_8px_24px_rgba(23,37,84,0.07)]"
          />
        </div>

        {/* Main 12-Col Command Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left 8 Cols: Verification & Assessment Queues */}
          <div className="space-y-6 lg:col-span-8">
            {/* Reports Needing Review */}
            <Card className="rounded-[20px] border border-slate-200/85 bg-white p-0 shadow-[0_2px_14px_rgba(23,37,84,0.04)] overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-slate-50/50 px-5 py-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-nc-blue-50 text-nc-blue-600">
                    <FileCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <CardTitle className="text-sm sm:text-base font-bold text-nc-navy truncate">
                    Antrean Verifikasi Mendesak ({pendingReports.length})
                  </CardTitle>
                </div>
                <Link
                  href="/officer/reports"
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-nc-pink-600 hover:bg-nc-pink-50 transition-colors"
                >
                  Buka Semua <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardHeader>

              <CardContent className="divide-y divide-slate-100 p-0">
                {pendingReports.length === 0 ? (
                  <div className="py-10 px-5 text-center space-y-1.5">
                    <CheckCircle2 className="h-7 w-7 mx-auto text-emerald-500/70" />
                    <p className="text-xs font-semibold text-nc-navy">Semua antrean verifikasi telah diproses</p>
                    <p className="text-xs text-nc-gray">
                      Tidak ada laporan baru yang menunggu verifikasi saat ini.
                    </p>
                  </div>
                ) : (
                  pendingReports.slice(0, 4).map((rep) => (
                    <div
                      key={rep.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-nc-navy tabular-nums">
                            {rep.id}
                          </span>
                          <Badge variant="purple" size="sm">
                            {rep.disasterType}
                          </Badge>
                          <StatusBadge status={rep.status} />
                        </div>
                        <p className="text-xs text-nc-slate flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="truncate">{rep.address}</span>
                        </p>
                      </div>

                      <Link href={`/officer/reports/${rep.id}`} className="shrink-0 self-start sm:self-center">
                        <Button size="sm" variant="outline" className="text-xs font-bold border-slate-200 hover:border-nc-blue-300">
                          Tinjau Kasus →
                        </Button>
                      </Link>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Incidents Pending Assessment Queue */}
            <Card className="rounded-[20px] border border-slate-200/85 bg-white p-0 shadow-[0_2px_14px_rgba(23,37,84,0.04)] overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-slate-50/50 px-5 py-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-600">
                    <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <CardTitle className="text-sm sm:text-base font-bold text-nc-navy truncate">
                    Kasus Bencana Perlu Asesmen Kebutuhan ({pendingAssessments.length})
                  </CardTitle>
                </div>
                <Link
                  href="/officer/incidents"
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-nc-pink-600 hover:bg-nc-pink-50 transition-colors"
                >
                  Kelola Insiden <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardHeader>

              <CardContent className="divide-y divide-slate-100 p-0">
                {pendingAssessments.length === 0 ? (
                  <div className="py-10 px-5 text-center space-y-1.5">
                    <CheckCircle2 className="h-7 w-7 mx-auto text-emerald-500/70" />
                    <p className="text-xs font-semibold text-nc-navy">Asesmen kebutuhan lengkap</p>
                    <p className="text-xs text-nc-gray">
                      Seluruh kasus bencana aktif telah memiliki asesmen kebutuhan.
                    </p>
                  </div>
                ) : (
                  pendingAssessments.slice(0, 3).map((inc) => (
                    <div
                      key={inc.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-xs sm:text-sm text-nc-navy truncate max-w-[320px]">
                            {inc.title}
                          </span>
                          <Badge variant="neutral" size="sm">
                            {inc.scope.name}
                          </Badge>
                        </div>
                        <p className="text-xs text-nc-slate flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="truncate">{inc.address}</span>
                        </p>
                      </div>

                      <Link href={`/officer/incidents/${inc.id}`} className="shrink-0 self-start sm:self-center">
                        <Button size="sm" className="bg-nc-pink-500 text-white hover:bg-nc-pink-600 text-xs font-bold shadow-xs">
                          Buka Asesmen
                        </Button>
                      </Link>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right 4 Cols: Smart Insights & Scope Authority */}
          <div className="space-y-5 lg:col-span-4">
            {/* Smart Insights */}
            <Card className="rounded-[20px] border border-purple-200/80 bg-gradient-to-b from-purple-50/60 via-white to-white p-5 shadow-[0_2px_14px_rgba(168,85,247,0.06)]">
              <div className="flex items-center justify-between gap-2 border-b border-purple-100 pb-3.5 mb-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-nc-purple-700">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-extrabold text-nc-purple-900">
                    Smart Disaster Insights
                  </h3>
                </div>
                {duplicateReports.length > 0 && (
                  <Badge variant="purple" size="sm">
                    {duplicateReports.length} Sinyal
                  </Badge>
                )}
              </div>

              {duplicateReports.length > 0 ? (
                <div className="space-y-3 text-xs">
                  <p className="text-slate-600 font-medium">
                    Terdeteksi kluster laporan duplikat potensial:
                  </p>
                  {duplicateReports.slice(0, 2).map((dup) => (
                    <div
                      key={dup.id}
                      className="rounded-2xl border border-purple-200/70 bg-white p-3.5 shadow-[0_1px_6px_rgba(168,85,247,0.05)] hover:border-purple-300 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-nc-navy">
                        <span>{dup.disasterType}</span>
                        <Badge variant="warning" size="sm">Potensi Duplikat</Badge>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                        {dup.address}
                      </p>
                      <Link
                        href={`/officer/reports/${dup.id}`}
                        className="mt-2.5 inline-flex items-center gap-1 font-bold text-nc-purple-700 hover:text-nc-purple-900 hover:underline text-[11px]"
                      >
                        Buka Bukti Pendukung →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-nc-gray leading-relaxed">
                  Tidak ada anomali atau kluster duplikasi yang mencurigakan saat ini.
                </p>
              )}
            </Card>

            {/* Quick Scope Information */}
            <Card className="rounded-[20px] border border-slate-200/85 bg-white p-5 shadow-[0_2px_14px_rgba(23,37,84,0.04)] space-y-3 text-xs">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-nc-blue-50 text-nc-blue-600">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <h4 className="text-sm font-extrabold text-nc-navy">Wewenang & Wilayah Tugas</h4>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Sebagai Officer NusaCare, Anda memiliki akses verifikasi dan asesmen pada wilayah kerja yang ditugaskan (Jawa Barat).
              </p>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-[11px] text-nc-navy flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>
                  Scope Aktif:{" "}
                  <strong className="font-bold">
                    {activeScope?.name || "Jawa Barat (Nasional Terbatas)"}
                  </strong>
                </span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
