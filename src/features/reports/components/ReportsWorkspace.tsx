"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useReports } from "@/features/reports/hooks/useReports";
import { CreateReportModal } from "@/features/reports/components/ReportForm";
import { useAuth } from "@/lib/auth/AuthContext";
import { FileText, PlusCircle, ArrowRight, MapPin, AlertCircle, XCircle } from "lucide-react";

type ReportFilterKey =
  | "ALL"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED"
  | "NEEDS_MORE_INFORMATION";

function matchesFilter(status: string, filter: ReportFilterKey): boolean {
  if (filter === "ALL") return true;
  if (filter === "PENDING") {
    return (
      status === "SUBMITTED" ||
      status === "SCREENING" ||
      status === "UNDER_VERIFICATION" ||
      status === "EVIDENCE_SUBMITTED"
    );
  }
  return status === filter;
}

export interface ReportsWorkspaceProps {
  /** Opens the Laporkan Kejadian Bencana modal immediately on mount (used by /app/reports/new). */
  defaultOpenReportModal?: boolean;
}

export function ReportsWorkspace({
  defaultOpenReportModal = false,
}: ReportsWorkspaceProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { allReports, isLoading, refresh } = useReports();
  const myReports = useMemo(
    () =>
      !user
        ? allReports
        : allReports.filter(
            (r) =>
              !r.reporter?.id ||
              r.reporter.id === user.id ||
              (user.email && r.reporter?.email === user.email)
          ),
    [allReports, user]
  );
  const [filter, setFilter] = useState<ReportFilterKey>("ALL");
  const [isReportModalOpen, setIsReportModalOpen] = useState(defaultOpenReportModal);

  const filterTabs: { key: ReportFilterKey; label: string; count: number }[] = useMemo(
    () => [
      { key: "ALL", label: "Semua", count: myReports.length },
      {
        key: "PENDING",
        label: "Menunggu Verifikasi",
        count: myReports.filter((r) => matchesFilter(r.status, "PENDING")).length,
      },
      {
        key: "VERIFIED",
        label: "Terverifikasi",
        count: myReports.filter((r) => r.status === "VERIFIED").length,
      },
      {
        key: "REJECTED",
        label: "Ditolak",
        count: myReports.filter((r) => r.status === "REJECTED").length,
      },
      {
        key: "NEEDS_MORE_INFORMATION",
        label: "Perlu Bukti Tambahan",
        count: myReports.filter((r) => r.status === "NEEDS_MORE_INFORMATION").length,
      },
    ],
    [myReports]
  );

  const filtered = myReports.filter((r) => matchesFilter(r.status, filter));

  const handleCloseModal = () => {
    setIsReportModalOpen(false);
    if (defaultOpenReportModal) {
      router.push("/app/reports");
    }
  };

  return (
    <MobileShell title="Laporan Saya">
      <div className="mx-auto max-w-4xl space-y-5 pb-16 text-left">
        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-nc-navy">
              Laporan Saya
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Pantau status dan perkembangan laporan bencana yang telah Anda kirim.
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => setIsReportModalOpen(true)}
            className="shrink-0 h-10 px-4 rounded-xl bg-nc-pink-500 text-white hover:bg-nc-pink-600 font-semibold shadow-none text-xs sm:text-sm"
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            Buat Laporan
          </Button>
        </div>

        {/* Simple Filter Bar */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200/90 pb-3">
          {filterTabs.map((tab) => {
            const isActive = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-nc-pink-500 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-nc-navy"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? "text-white/85" : "text-slate-400"
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Reports List */}
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
            <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
          </div>
        ) : myReports.length === 0 ? (
          <Card className="rounded-2xl border border-slate-200/90 bg-white px-6 py-10 text-center space-y-3 shadow-none">
            <FileText className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
            <div className="space-y-1 max-w-sm mx-auto">
              <p className="text-sm font-bold text-nc-navy">Belum Ada Laporan</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Anda belum mengirimkan laporan kejadian bencana. Laporkan kejadian di sekitar Anda agar segera ditindaklanjuti tim NusaCare.
              </p>
            </div>
            <div className="pt-1">
              <Button
                type="button"
                size="sm"
                onClick={() => setIsReportModalOpen(true)}
                className="bg-nc-pink-500 text-white hover:bg-nc-pink-600 font-semibold"
                leftIcon={<PlusCircle className="h-4 w-4" />}
              >
                Buat Laporan Pertama
              </Button>
            </div>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="rounded-2xl border border-slate-200/90 bg-white px-6 py-10 text-center space-y-1.5 shadow-none">
            <p className="text-sm font-semibold text-nc-navy">
              Tidak ada laporan pada status ini
            </p>
            <p className="text-xs text-slate-500">
              Pilih kategori filter lain untuk melihat laporan Anda.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((rep) => (
              <Card
                key={rep.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-none hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="purple" size="sm">
                      {rep.disasterType}
                    </Badge>
                    <span className="font-mono text-[11px] font-medium text-slate-500">
                      {rep.id}
                    </span>
                  </div>
                  <StatusBadge status={rep.status} />
                </div>

                <h2 className="mt-2.5 text-sm sm:text-base font-bold text-nc-navy leading-snug flex items-start gap-1.5">
                  <MapPin className="h-4 w-4 shrink-0 text-nc-pink-500 mt-0.5" aria-hidden="true" />
                  <span>{rep.address}</span>
                </h2>

                <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                  {rep.description}
                </p>

                {rep.status === "REJECTED" && rep.verificationCase?.decisionReason && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs text-red-800">
                    <XCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="font-bold">Alasan Penolakan: </span>
                      <span>{rep.verificationCase.decisionReason}</span>
                    </div>
                  </div>
                )}

                {rep.status === "NEEDS_MORE_INFORMATION" && rep.verificationCase?.requestedEvidence && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="font-bold">Permintaan Bukti Tambahan: </span>
                      <span>{rep.verificationCase.requestedEvidence}</span>
                    </div>
                  </div>
                )}

                <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                  <span className="text-[11.5px] text-slate-500 tabular-nums">
                    {new Date(rep.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>

                  <Link href={`/app/reports/${rep.id}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-3 text-xs font-semibold border-slate-200 text-nc-navy hover:border-nc-pink-300 hover:text-nc-pink-600"
                    >
                      Lihat Detail <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Centered Report Creation Modal */}
      <CreateReportModal
        isOpen={isReportModalOpen}
        onClose={handleCloseModal}
        onSuccess={() => {
          refresh();
        }}
      />
    </MobileShell>
  );
}
