"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useReportDetail } from "@/features/reports/hooks/useReports";
import { useAuth } from "@/lib/auth/AuthContext";
import { AdditionalEvidenceModal } from "@/features/reports/components/AdditionalEvidenceModal";
import { EvidencePoolView } from "@/features/reports/components/EvidencePoolView";
import { ArrowLeft, UploadCloud, AlertCircle, ShieldAlert } from "lucide-react";

export default function PartnerReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const reportId = resolvedParams.id;
  const { report, isLoading, error, refresh } = useReportDetail(reportId);
  const { hasPermission, isInScope } = useAuth();

  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const canVerify = hasPermission("partner.verification") || hasPermission("verification");

  if (isLoading) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Memuat..." }]}>
        <div className="space-y-4">
          <div className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </DashboardShell>
    );
  }

  if (error || !report) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Error" }]}>
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Laporan Tidak Ditemukan</p>
        </Card>
      </DashboardShell>
    );
  }

  // Check Scope Rule
  if (!isInScope(report.scope) || !canVerify) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Akses Ditolak" }]}>
        <Card className="border border-red-200 bg-red-50 p-8 text-center text-xs text-red-800">
          <ShieldAlert className="mx-auto mb-2 h-10 w-10 text-red-600" />
          <p className="font-bold text-base">Akses Penugasan Ditolak</p>
          <p className="mt-1">
            Laporan ini berada di luar scope wilayah kemitraan yang ditugaskan kepada organisasi Anda ({report.scope.name}).
          </p>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Partner", href: "/partner" },
        { label: "Verifikasi Lapangan", href: "/partner/verification" },
        { label: `#${report.id}` },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/partner/verification"
            className="inline-flex items-center gap-1.5 text-xs text-nc-gray hover:text-nc-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Tugas
          </Link>

          <Button
            size="sm"
            className="bg-nc-pink-500 text-white hover:bg-nc-pink-600 text-xs"
            onClick={() => setIsEvidenceModalOpen(true)}
          >
            <UploadCloud className="mr-1.5 h-3.5 w-3.5" /> Unggah Bukti Observasi Lapangan
          </Button>
        </div>

        {/* Report Overview */}
        <Card className="p-6 border border-nc-border shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs text-nc-navy">{report.id}</span>
              <Badge variant="purple" size="sm">{report.disasterType}</Badge>
              <StatusBadge status={report.status} />
            </div>
            <span className="text-xs text-nc-gray">{new Date(report.createdAt).toLocaleString("id-ID")}</span>
          </div>

          <h1 className="text-base font-bold text-nc-navy">{report.address}</h1>
          <p className="text-xs text-nc-navy/80 leading-relaxed">{report.description}</p>
        </Card>

        {/* Evidence Pool */}
        <Card className="p-6 border border-nc-border shadow-xs">
          <EvidencePoolView evidenceList={report.media} isInternalView={true} />
        </Card>
      </div>

      <AdditionalEvidenceModal
        isOpen={isEvidenceModalOpen}
        onClose={() => setIsEvidenceModalOpen(false)}
        reportId={report.id}
        requestedNote="Unggah dokumentasi foto/video hasil observasi verifikasi lapangan tim mitra."
        onSuccess={refresh}
      />
    </DashboardShell>
  );
}
