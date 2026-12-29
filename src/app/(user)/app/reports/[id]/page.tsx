"use client";

import React, { useMemo, useState, use } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useReportDetail } from "@/features/reports/hooks/useReports";
import { AdditionalEvidenceModal } from "@/features/reports/components/AdditionalEvidenceModal";
import {
  MapPin,
  Calendar,
  AlertCircle,
  UploadCloud,
  CheckCircle2,
  ArrowRight,
  Lock,
  ArrowLeft,
  ImageOff,
  ExternalLink,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";

function formatIndonesianDateTime(raw?: string): string {
  if (!raw) return "-";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return (
    d.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

function getCompletenessLabel(completeness?: string): string {
  switch (completeness) {
    case "COMPLETE":
      return "Lengkap";
    case "PARTIAL":
      return "Sebagian Lengkap";
    case "INSUFFICIENT":
      return "Belum Lengkap";
    default:
      return "Menunggu Pemeriksaan";
  }
}

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const reportId = resolvedParams.id;
  const { report, isLoading, error, refresh } = useReportDetail(reportId);
  const { user } = useAuth();

  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [previewMedia, setPreviewMedia] = useState<{
    id: string;
    fileName: string;
    mediaUrl: string;
    mimeType: string;
  } | null>(null);

  const sortedTimeline = useMemo(() => {
    if (!report?.timeline) return [];
    return [...report.timeline].sort((a, b) => {
      const ta = Date.parse(a.timestamp);
      const tb = Date.parse(b.timestamp);
      if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
      return ta - tb;
    });
  }, [report?.timeline]);

  if (isLoading) {
    return (
      <MobileShell title="Detail Laporan" showBack fallbackHref="/app/reports">
        <div className="mx-auto max-w-3xl space-y-4 pb-16">
          <div className="h-32 rounded-2xl bg-slate-200/60 animate-pulse" />
          <div className="h-48 rounded-2xl bg-slate-200/60 animate-pulse" />
        </div>
      </MobileShell>
    );
  }

  if (error || !report) {
    return (
      <MobileShell title="Detail Laporan" showBack fallbackHref="/app/reports">
        <Card className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800 shadow-none">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Laporan Tidak Ditemukan</p>
          <p className="mt-1">{error || "ID laporan tidak valid atau telah dihapus."}</p>
          <div className="mt-4">
            <Link href="/app/reports">
              <Button size="sm" variant="outline">
                Kembali ke Daftar Laporan
              </Button>
            </Link>
          </div>
        </Card>
      </MobileShell>
    );
  }

  // Personal Data Isolation: User A cannot access private report of User B
  const isOwner = user
    ? !report.reporter?.id ||
      report.reporter.id === user.id ||
      report.reporter.email === user.email
    : true;
  const isPrivileged = user?.role === "officer" || user?.role === "admin";
  if (user && !isOwner && !isPrivileged) {
    return (
      <MobileShell title="Detail Laporan" showBack fallbackHref="/app/reports">
        <div className="p-8 text-center text-xs text-nc-gray space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-nc-navy">Akses Terbatas</h3>
          <p className="max-w-xs mx-auto">
            Anda tidak memiliki otorisasi untuk mengakses laporan bencana privat milik pengguna lain.
          </p>
          <div className="pt-3">
            <Link href="/app/reports">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Kembali ke Laporan Saya
              </Button>
            </Link>
          </div>
        </div>
      </MobileShell>
    );
  }

  const needsMoreInfo = report.status === "NEEDS_MORE_INFORMATION";
  const isVerified = report.status === "VERIFIED";
  const isRejected = report.status === "REJECTED";
  const createdIncidentId =
    report.incidentId || report.verificationCase?.createdIncidentId || "";

  return (
    <MobileShell title={`Laporan #${report.id}`} showBack fallbackHref="/app/reports">
      <div className="mx-auto max-w-3xl space-y-5 pb-16 text-left">
        {/* Back Link */}
        <div>
          <Link
            href="/app/reports"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-nc-navy transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke Daftar Laporan
          </Link>
        </div>

        {/* A. Ringkasan Laporan */}
        <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-none space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" size="sm">
                {report.disasterType}
              </Badge>
              <span className="font-mono text-xs font-semibold text-slate-500">
                {report.id}
              </span>
            </div>
            <StatusBadge status={report.status} />
          </div>

          <h1 className="text-base sm:text-lg font-bold text-nc-navy leading-snug">
            {report.address}
          </h1>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" aria-hidden="true" />
              <span>{formatIndonesianDateTime(report.occurredAt)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" aria-hidden="true" />
              <span>{report.scope?.name || "Wilayah Terdampak"}</span>
            </div>
          </div>
        </Card>

        {/* B. Informasi Perkembangan Laporan */}
        {needsMoreInfo && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5 text-xs space-y-2.5">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
              <div className="flex-1 space-y-2">
                <p className="font-bold text-amber-950 text-sm">
                  Diperlukan Bukti Tambahan
                </p>
                <p className="text-amber-900 leading-relaxed">
                  {report.verificationCase?.requestedEvidence ||
                    "Petugas meminta foto atau video tambahan untuk memvalidasi laporan kejadian ini."}
                </p>
                {report.verificationCase?.deadline && (
                  <p className="text-[11px] text-amber-800">
                    Batas waktu pengunggahan: {formatIndonesianDateTime(report.verificationCase.deadline)}
                  </p>
                )}
                <div className="pt-1">
                  <Button
                    size="sm"
                    className="bg-amber-600 text-white hover:bg-amber-700 font-semibold"
                    onClick={() => setIsEvidenceModalOpen(true)}
                  >
                    <UploadCloud className="mr-1.5 h-3.5 w-3.5" /> Upload Bukti Tambahan
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {isVerified && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 sm:p-5 text-xs">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
              <div className="flex-1 space-y-1.5">
                <p className="font-bold text-emerald-950 text-sm">
                  Laporan berhasil diverifikasi
                </p>
                <p className="text-emerald-900 leading-relaxed">
                  Laporan Anda telah diperiksa oleh petugas NusaCare.
                  {createdIncidentId
                    ? ` Kasus bencana resmi telah dibentuk dengan ID ${createdIncidentId}.`
                    : ""}
                </p>
                {createdIncidentId && (
                  <div className="pt-2">
                    <Link href={`/app/incidents/${createdIncidentId}`}>
                      <Button
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-700 font-semibold"
                      >
                        Lihat Detail Kasus ({createdIncidentId}){" "}
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 sm:p-5 text-xs">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-bold text-red-950 text-sm">Laporan Ditolak</p>
                <p className="text-red-900 leading-relaxed">
                  {report.verificationCase?.decisionReason ||
                    "Berdasarkan hasil pemeriksaan petugas, laporan ini belum memenuhi kriteria verifikasi."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* C. Rincian Laporan */}
        <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-none space-y-5">
          <h2 className="text-sm font-bold text-nc-navy border-b border-slate-100 pb-3">
            Rincian Laporan
          </h2>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 block">
              Deskripsi Kejadian
            </span>
            <p className="text-xs sm:text-[13px] text-nc-navy leading-relaxed whitespace-pre-line">
              {report.description}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 block">
              Informasi Lokasi
            </span>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              {report.address}
              {report.scope?.name ? ` (${report.scope.name})` : ""}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-500 block">
              Dampak yang Terlihat
            </span>
            {report.impacts.length === 0 ? (
              <p className="text-xs text-slate-500">Tidak ada dampak spesifik yang dipilih.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {report.impacts.map((imp) => (
                  <Badge key={imp} variant="neutral" size="sm" className="font-medium">
                    {imp}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {report.media.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <span className="text-xs font-semibold text-slate-500 block">
                Bukti Foto / Dokumen ({report.media.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {report.media.map((m) => {
                  const hasFailed = Boolean(failedImages[m.id]);
                  const isImage = m.mimeType?.startsWith("image");
                  return (
                    <div
                      key={m.id}
                      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white flex flex-col"
                    >
                      <div className="relative aspect-[16/10] w-full bg-slate-100">
                        {isImage && m.mediaUrl && !hasFailed ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.mediaUrl}
                            alt={m.fileName}
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [m.id]: true }))
                            }
                            className="h-full w-full object-cover cursor-pointer"
                            onClick={() => setPreviewMedia(m)}
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center bg-slate-50">
                            <ImageOff className="h-6 w-6 text-slate-400" aria-hidden="true" />
                            <p className="text-[11px] font-medium text-slate-600">
                              Bukti visual tidak dapat ditampilkan
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="px-3 py-2 flex items-center justify-between gap-2 border-t border-slate-100 text-[11px]">
                        <span className="truncate font-medium text-slate-700" title={m.fileName}>
                          {m.fileName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewMedia(m)}
                          className="shrink-0 font-semibold text-nc-blue-600 hover:underline"
                        >
                          Lihat
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        {/* D. Status Screening Sistem (Simple citizen-friendly summary when available) */}
        {report.screening && (
          <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-none space-y-3">
            <h2 className="text-sm font-bold text-nc-navy">Status Pemeriksaan Awal</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                <dt className="text-slate-500">Validasi Alamat</dt>
                <dd className="mt-0.5 font-semibold text-nc-navy">
                  {report.screening.addressValidation?.isRecognized
                    ? "Alamat Teridentifikasi"
                    : "Perlu Pemeriksaan Petugas"}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                <dt className="text-slate-500">Kelengkapan Bukti</dt>
                <dd className="mt-0.5 font-semibold text-nc-navy">
                  {getCompletenessLabel(report.screening.evidenceCompleteness)}
                </dd>
              </div>
            </dl>
          </Card>
        )}

        {/* E. Riwayat Proses Laporan (Clean Chronological Vertical Timeline) */}
        <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-none space-y-4">
          <h2 className="text-sm font-bold text-nc-navy border-b border-slate-100 pb-3">
            Riwayat Proses Laporan
          </h2>

          {sortedTimeline.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada riwayat tahapan tercatat.</p>
          ) : (
            <ol className="relative pl-5 space-y-5 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
              {sortedTimeline.map((item, idx) => {
                const isVerifiedStep = item.status === "VERIFIED" || item.status === "INCIDENT_CREATED";
                const isRejectedStep = item.status === "REJECTED";
                const isLatest = idx === sortedTimeline.length - 1;

                return (
                  <li key={item.id || idx} className="relative space-y-1">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                        isVerifiedStep
                          ? "bg-emerald-600"
                          : isRejectedStep
                          ? "bg-red-600"
                          : isLatest
                          ? "bg-nc-pink-500"
                          : "bg-slate-400"
                      }`}
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-xs sm:text-[13px] font-semibold text-nc-navy">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {formatIndonesianDateTime(item.timestamp)}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>

      {/* Modal Upload Additional Evidence */}
      <AdditionalEvidenceModal
        isOpen={isEvidenceModalOpen}
        onClose={() => setIsEvidenceModalOpen(false)}
        reportId={report.id}
        requestedNote={report.verificationCase?.requestedEvidence}
        onSuccess={refresh}
      />

      {/* Lightbox Preview Modal for Evidence */}
      <Modal
        isOpen={Boolean(previewMedia)}
        onClose={() => setPreviewMedia(null)}
        title={previewMedia ? `Bukti: ${previewMedia.fileName}` : "Pratinjau Bukti"}
      >
        {previewMedia && (
          <div className="space-y-4 text-xs text-left">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center min-h-[200px]">
              {previewMedia.mimeType?.startsWith("image") && !failedImages[previewMedia.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewMedia.mediaUrl}
                  alt={previewMedia.fileName}
                  className="max-h-[420px] w-full object-contain"
                />
              ) : (
                <div className="p-8 text-center space-y-2">
                  <ImageOff className="h-8 w-8 mx-auto text-slate-400" />
                  <p className="font-semibold text-nc-navy">
                    Bukti visual tidak dapat ditampilkan
                  </p>
                  <p className="text-slate-500 break-all">{previewMedia.fileName}</p>
                </div>
              )}
            </div>
            {previewMedia.mediaUrl && (
              <div className="flex justify-end">
                <a
                  href={previewMedia.mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-nc-navy px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Buka Tautan Berkas
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </MobileShell>
  );
}
