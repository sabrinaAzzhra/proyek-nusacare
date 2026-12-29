"use client";

import React, { useState } from "react";
import { ReportEvidence, EvidenceType } from "@/types/reports";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import {
  Camera,
  FileText,
  UserCheck,
  Layers,
  ImageOff,
  ExternalLink,
  Maximize2,
  Film,
} from "lucide-react";

interface EvidencePoolViewProps {
  evidenceList: ReportEvidence[];
  isInternalView?: boolean;
}

function formatFileSize(bytes: number): string {
  if (!bytes || Number.isNaN(bytes) || bytes <= 0) return "Ukuran tidak tercatat";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EvidencePoolView({ evidenceList, isInternalView = false }: EvidencePoolViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [previewItem, setPreviewItem] = useState<ReportEvidence | null>(null);

  const getBadgeForType = (type: EvidenceType) => {
    switch (type) {
      case "PRIMARY":
        return <Badge variant="pink" size="sm">Laporan Primer</Badge>;
      case "DUPLICATE":
        return <Badge variant="purple" size="sm">Bukti Duplikat</Badge>;
      case "RELATED":
        return <Badge variant="blue" size="sm">Laporan Terkait</Badge>;
      case "ADDITIONAL":
        return <Badge variant="neutral" size="sm">Bukti Tambahan</Badge>;
      case "FIELD_VERIFICATION":
        return <Badge variant="green" size="sm">Verifikasi Lapangan</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{type}</Badge>;
    }
  };

  const filteredList = isInternalView
    ? evidenceList
    : evidenceList.filter((e) => e.visibility === "PUBLIC");

  if (filteredList.length === 0) {
    return (
      <Card className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
        <Camera className="mx-auto mb-2.5 h-8 w-8 text-slate-300" />
        <p className="text-sm font-bold text-nc-navy">Belum ada bukti visual yang terdaftar.</p>
        <p className="text-xs text-nc-gray mt-0.5">
          Bukti foto atau video yang diunggah akan muncul di sini.
        </p>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-600">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-nc-navy">
                Pool Bukti Pendukung ({filteredList.length} Berkas)
              </h3>
              {isInternalView && (
                <p className="text-[11px] text-nc-gray">
                  Menampilkan seluruh bukti primer, duplikat, dan keterkaitan
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredList.map((ev) => {
            const isImage = ev.mimeType?.startsWith("image");
            const isVideo = ev.mimeType?.startsWith("video");
            const hasFailed = Boolean(failedImages[ev.id]);

            return (
              <Card
                key={ev.id}
                className="group overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-0 shadow-[0_2px_10px_rgba(23,37,84,0.03)] hover:border-nc-blue-300 transition-all flex flex-col"
              >
                {/* Consistent 16:10 Media Container */}
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  {isImage && ev.mediaUrl && !hasFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ev.mediaUrl}
                      alt={ev.fileName}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [ev.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : isVideo ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-900/5 p-4 text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-xs text-nc-blue-600">
                        <Film className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold text-nc-navy truncate max-w-full px-2">
                        Video: {ev.fileName}
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-slate-50 to-slate-100/90 p-4 text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200/80 text-slate-400 shadow-xs">
                        <ImageOff className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="text-[11px] font-bold text-slate-600">
                        Pratinjau tidak dapat dimuat
                      </p>
                      <p className="text-[10px] text-slate-400 max-w-[200px] truncate">
                        {ev.fileName || "Berkas lampiran"}
                      </p>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5">{getBadgeForType(ev.type)}</div>

                  {ev.mediaUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(ev)}
                      aria-label={`Lihat bukti ${ev.fileName}`}
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur-xs hover:bg-slate-900 transition-colors"
                    >
                      <Maximize2 className="h-3 w-3" aria-hidden="true" /> Buka
                    </button>
                  )}
                </div>

                {/* Metadata Footer */}
                <div className="p-3.5 text-xs flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-slate-500">
                      <span className="flex items-center gap-1.5 font-semibold text-nc-navy truncate">
                        <UserCheck className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.source || "Pelapor"}</span>
                      </span>
                      <span className="text-[11px] tabular-nums shrink-0">
                        {new Date(ev.createdAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    {ev.caption && (
                      <p className="line-clamp-2 text-[11.5px] text-slate-600 leading-relaxed">
                        {ev.caption}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1.5 min-w-0">
                      <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="truncate font-medium text-slate-700" title={ev.fileName}>
                        {ev.fileName}
                      </span>
                    </span>
                    <span className="shrink-0 font-bold text-slate-600 tabular-nums">
                      {formatFileSize(ev.fileSize)}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Evidence Detail Preview Modal */}
      <Modal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem ? `Pratinjau Bukti — ${previewItem.fileName}` : "Pratinjau Bukti"}
      >
        {previewItem && (
          <div className="space-y-4 text-left text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {getBadgeForType(previewItem.type)}
              <span className="text-slate-500 tabular-nums">
                {new Date(previewItem.createdAt).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                WIB
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center min-h-[220px]">
              {previewItem.mimeType?.startsWith("image") && !failedImages[previewItem.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.mediaUrl}
                  alt={previewItem.fileName}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [previewItem.id]: true }))
                  }
                  className="max-h-[420px] w-full object-contain"
                />
              ) : (
                <div className="p-8 text-center space-y-2">
                  <ImageOff className="h-9 w-9 mx-auto text-slate-400" />
                  <p className="font-bold text-nc-navy">Pratinjau langsung tidak tersedia</p>
                  <p className="text-slate-500">
                    Sumber berkas: <span className="font-mono break-all">{previewItem.mediaUrl}</span>
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pengunggah:</span>
                <span className="font-bold text-nc-navy">{previewItem.source}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nama Berkas:</span>
                <span className="font-medium text-nc-navy break-all">{previewItem.fileName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Ukuran:</span>
                <span className="font-semibold text-nc-navy">{formatFileSize(previewItem.fileSize)}</span>
              </div>
            </div>

            {previewItem.mediaUrl && (
              <div className="flex justify-end">
                <a
                  href={previewItem.mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-nc-navy px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Buka Tautan Sumber Berkas
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
