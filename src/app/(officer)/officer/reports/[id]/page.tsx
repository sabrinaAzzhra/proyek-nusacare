"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useReportDetail } from "@/features/reports/hooks/useReports";
import { useAuth } from "@/lib/auth/AuthContext";
import { ScreeningCard } from "@/features/reports/components/ScreeningCard";
import { EvidencePoolView } from "@/features/reports/components/EvidencePoolView";
import { VerificationModal } from "@/features/reports/components/VerificationModal";
import { SmartConfidenceCard, SmartReportMatchingWidget } from "@/features/smart-engine/components";
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Calendar,
  User,
  ShieldAlert,
  AlertCircle,
  FileCheck2,
  MapPin,
  Clock,
  Cpu,
  Send,
  UploadCloud,
  History,
} from "lucide-react";

function formatWibDateTime(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return (
    parsed.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }) + " WIB"
  );
}

function getAuditEventVisual(status?: string) {
  switch (status) {
    case "VERIFIED":
    case "INCIDENT_CREATED":
      return {
        dotClass: "border-emerald-600 bg-emerald-600 text-white ring-4 ring-emerald-50",
        icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
        badgeVariant: "green" as const,
      };
    case "SCREENING":
      return {
        dotClass: "border-nc-blue-500 bg-nc-blue-500 text-white ring-4 ring-nc-blue-50",
        icon: <Cpu className="h-3.5 w-3.5" aria-hidden="true" />,
        badgeVariant: "blue" as const,
      };
    case "UNDER_VERIFICATION":
      return {
        dotClass: "border-nc-purple-500 bg-nc-purple-500 text-white ring-4 ring-purple-50",
        icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" />,
        badgeVariant: "purple" as const,
      };
    case "NEEDS_MORE_INFORMATION":
      return {
        dotClass: "border-amber-500 bg-amber-500 text-white ring-4 ring-amber-50",
        icon: <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />,
        badgeVariant: "warning" as const,
      };
    case "EVIDENCE_SUBMITTED":
      return {
        dotClass: "border-cyan-600 bg-cyan-600 text-white ring-4 ring-cyan-50",
        icon: <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />,
        badgeVariant: "blue" as const,
      };
    case "REJECTED":
      return {
        dotClass: "border-red-600 bg-red-600 text-white ring-4 ring-red-50",
        icon: <XCircle className="h-3.5 w-3.5" aria-hidden="true" />,
        badgeVariant: "critical" as const,
      };
    default:
      return {
        dotClass: "border-nc-pink-500 bg-nc-pink-500 text-white ring-4 ring-nc-pink-50",
        icon: <Send className="h-3 w-3" aria-hidden="true" />,
        badgeVariant: "neutral" as const,
      };
  }
}

export default function OfficerReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const reportId = resolvedParams.id;
  const { report, isLoading, error, refresh } = useReportDetail(reportId);
  const { isInScope, activeScope, hasPermission } = useAuth();
  const canVerify = hasPermission("report.verify");
  const canRequestEvidence = hasPermission("evidence.request");

  const [modalAction, setModalAction] = useState<"VERIFY" | "REQUEST_INFO" | "REJECT" | null>(null);

  if (isLoading) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Reports", href: "/officer/reports" }, { label: "Memuat..." }]}>
        <div className="space-y-4">
          <div className="h-36 rounded-[20px] bg-slate-200/70 animate-pulse" />
          <div className="h-64 rounded-[20px] bg-slate-200/70 animate-pulse" />
        </div>
      </DashboardShell>
    );
  }

  if (error || !report) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Reports", href: "/officer/reports" }, { label: "Error" }]}>
        <Card className="rounded-[20px] border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Laporan Tidak Ditemukan</p>
          <div className="mt-4">
            <Link href="/officer/reports">
              <Button size="sm" variant="outline">
                Kembali ke Antrean Laporan
              </Button>
            </Link>
          </div>
        </Card>
      </DashboardShell>
    );
  }

  // Check Scope Rule (Prompt Section 10)
  const isAllowedScope = isInScope(report.scope);
  const isDecisionMade = report.status === "VERIFIED" || report.status === "REJECTED";

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Reports", href: "/officer/reports" },
        { label: `Laporan #${report.id}` },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        {/* Back Link & Verification Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/officer/reports"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-bold text-nc-navy shadow-[0_1px_4px_rgba(23,37,84,0.03)] hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Antrean Laporan
          </Link>

          {/* Action Bar (When in scope & pending decision) */}
          <div className="flex flex-wrap items-center gap-2">
            {!isAllowedScope ? (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                <ShieldAlert className="h-4 w-4" />
                <span>Di luar Scope Wilayah Kerja ({activeScope?.name || "Nasional"})</span>
              </div>
            ) : isDecisionMade ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2 text-xs font-bold text-emerald-800 shadow-[0_1px_4px_rgba(22,163,74,0.06)]">
                  <FileCheck2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    Keputusan: {report.status}
                    {report.verifiedLevel ? ` (${report.verifiedLevel})` : ""}
                  </span>
                </div>
                {report.verifiedLevel === "WASPADA" && (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-red-100 px-3 py-2 text-xs font-bold text-red-700 border border-red-200">
                    <ShieldAlert className="h-3.5 w-3.5 text-red-600" /> Peringatan Darurat Aktif
                  </span>
                )}
                {(report.verifiedLevel === "TINGGI" || report.verifiedLevel === "RENDAH") && (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800 border border-emerald-200">
                    Kasus Bencana Aktif ({report.verifiedLevel})
                  </span>
                )}
              </div>
            ) : !canVerify && !canRequestEvidence ? (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                <span>Hanya Baca: Anda tidak memiliki izin verifikasi atau meminta bukti</span>
              </div>
            ) : (
              <>
                {canRequestEvidence && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-300 text-amber-700 hover:bg-amber-50 font-bold"
                    onClick={() => setModalAction("REQUEST_INFO")}
                  >
                    <HelpCircle className="mr-1.5 h-3.5 w-3.5" /> Minta Bukti Tambahan
                  </Button>
                )}
                {canVerify && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-300 text-red-700 hover:bg-red-50 font-bold"
                      onClick={() => setModalAction("REJECT")}
                    >
                      <XCircle className="mr-1.5 h-3.5 w-3.5" /> Tolak Laporan
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-700 font-bold shadow-xs"
                      onClick={() => setModalAction("VERIFY")}
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Verifikasi & Tentukan Status
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* 1. Informasi Detail Laporan */}
        <Card className="rounded-[20px] border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_2px_14px_rgba(23,37,84,0.04)] space-y-5">
          {/* Identity & Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-nc-navy px-2.5 py-1 font-mono text-xs font-extrabold text-white tracking-wide tabular-nums">
                {report.id}
              </span>
              <Badge variant="purple" size="sm" className="font-bold">
                {report.disasterType}
              </Badge>
              <StatusBadge status={report.status} />
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-nc-navy">
                <MapPin className="h-3 w-3 text-nc-pink-500" aria-hidden="true" />
                Scope: {report.scope.name}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-nc-gray tabular-nums">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Diajukan: {formatWibDateTime(report.createdAt)}
            </span>
          </div>

          {/* Primary Location Heading */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-400">
              Lokasi Kejadian Dilaporkan
            </span>
            <h1 className="text-lg sm:text-xl font-extrabold text-nc-navy leading-snug">
              {report.address}
            </h1>
          </div>

          {/* Structured Incident Time & Reporter Grid */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 text-xs">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-nc-blue-50 text-nc-blue-600">
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Waktu Kejadian
                </span>
                <p className="font-bold text-nc-navy text-xs sm:text-[13px] tabular-nums">
                  {formatWibDateTime(report.occurredAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-600">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Identitas Pelapor
                </span>
                <p className="font-bold text-nc-navy text-xs sm:text-[13px] truncate">
                  {report.reporter.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {report.reporter.email}
                  {report.reporter.phone ? ` • ${report.reporter.phone}` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Separated Event Description & Reported Impacts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 pt-1">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/75 bg-slate-50/40 p-4 space-y-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-slate-500 block">
                Deskripsi Peristiwa
              </span>
              <p className="text-xs sm:text-[13px] text-nc-navy leading-relaxed whitespace-pre-line">
                {report.description}
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200/75 bg-slate-50/40 p-4 space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-slate-500 block">
                Dampak Terlaporkan ({report.impacts.length})
              </span>
              {report.impacts.length === 0 ? (
                <p className="text-xs text-slate-500">Tidak ada dampak spesifik tercatat.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {report.impacts.map((imp) => (
                    <Badge key={imp} variant="neutral" size="sm" className="bg-white border-slate-200/90 font-semibold">
                      {imp}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Screening & Matching Results */}
        <ScreeningCard screening={report.screening} matching={report.matching} />

        {/* 2 & 3. Smart Confidence Assistance (35%) & Smart Report Matching (65%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4">
            <SmartConfidenceCard reportId={report.id} />
          </div>
          <div className="lg:col-span-8">
            <SmartReportMatchingWidget reportId={report.id} />
          </div>
        </div>

        {/* 4. Pool Bukti Pendukung Gallery */}
        <Card className="rounded-[20px] border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_2px_14px_rgba(23,37,84,0.04)]">
          <EvidencePoolView evidenceList={report.media} isInternalView={true} />
        </Card>

        {/* 5. Audit Trail & Riwayat Verifikasi (Modern Vertical Timeline) */}
        <Card className="rounded-[20px] border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_2px_14px_rgba(23,37,84,0.04)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-nc-navy">
                <History className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-nc-navy">
                  Audit Trail & Riwayat Verifikasi
                </h3>
                <p className="text-[11px] text-nc-gray">
                  Kronologi aktivitas sistem dan keputusan petugas ({report.timeline.length} catatan)
                </p>
              </div>
            </div>
          </div>

          {report.timeline.length === 0 ? (
            <p className="text-xs text-nc-gray py-4 text-center">
              Belum ada catatan audit trail pada laporan ini.
            </p>
          ) : (
            <div className="relative pl-7 space-y-4">
              <div
                className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-slate-200"
                aria-hidden="true"
              />

              {report.timeline.map((item, idx) => {
                const visual = getAuditEventVisual(item.status);
                return (
                  <div key={item.id || idx} className="relative flex items-start group">
                    <div
                      className={`absolute -left-7 mt-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-transform ${visual.dotClass}`}
                    >
                      {visual.icon}
                    </div>

                    <div className="flex-1 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:p-4 hover:bg-white hover:border-slate-300/80 transition-colors space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h5 className="text-xs sm:text-[13px] font-extrabold text-nc-navy">
                            {item.title}
                          </h5>
                          {item.status && (
                            <Badge variant={visual.badgeVariant} size="sm" className="text-[10px]">
                              {item.status}
                            </Badge>
                          )}
                        </div>
                        <span
                          title={item.timestamp}
                          className="text-[11px] font-semibold text-slate-500 tabular-nums"
                        >
                          {formatWibDateTime(item.timestamp)}
                        </span>
                      </div>

                      {item.description && (
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {item.actor && (
                        <div className="pt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                          <User className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          <span>
                            Aktor: <strong className="font-semibold text-nc-navy">{item.actor}</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Modal Actions */}
      {modalAction && (
        <VerificationModal
          isOpen={!!modalAction}
          onClose={() => setModalAction(null)}
          report={report}
          actionType={modalAction}
          onSuccess={(result) => {
            refresh();
            if (modalAction === "VERIFY") {
              const res = result as { incident?: { id: string } };
              if (res?.incident?.id) {
                router.push(`/officer/incidents/${res.incident.id}`);
              }
            }
          }}
        />
      )}
    </DashboardShell>
  );
}
