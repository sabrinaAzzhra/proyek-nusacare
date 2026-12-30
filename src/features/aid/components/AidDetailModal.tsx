"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { AidRequest } from "@/types/aid";
import { useAidTracking } from "../hooks/useAid";
import { AidTrackingTimeline } from "./AidTrackingTimeline";
import { modalOverlayVariants, modalContentVariants } from "@/lib/motion/variants";
import {
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
  Truck,
  Box,
  X,
} from "lucide-react";

export interface AidDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: AidRequest | null;
  isOfficer?: boolean;
  currentUserId?: string;
  onVerify?: (id: string) => Promise<unknown>;
  onReject?: (id: string, reason: string) => Promise<unknown>;
  onRequestInfo?: (id: string, note: string) => Promise<unknown>;
  onMatch?: (id: string, source: string) => Promise<unknown>;
  onAssign?: (id: string, courier: string) => Promise<unknown>;
  onStartDelivery?: (id: string) => Promise<unknown>;
  onDeliver?: (id: string, proofUrl?: string) => Promise<unknown>;
  onConfirmReceived?: (id: string, note?: string) => Promise<unknown>;
  onReportIssue?: (id: string, note: string) => Promise<unknown>;
}

export function AidDetailModal({
  isOpen,
  onClose,
  request,
  isOfficer = false,
  currentUserId,
  onVerify,
  onReject,
  onRequestInfo,
  onMatch,
  onAssign,
  onStartDelivery,
  onDeliver,
  onConfirmReceived,
  onReportIssue,
}: AidDetailModalProps) {
  const { timeline, isLoading: isTimelineLoading, refresh: refreshTimeline } = useAidTracking(
    request?.id || ""
  );

  const [activeAction, setActiveAction] = useState<
    "none" | "reject" | "request_info" | "match" | "assign" | "deliver" | "confirm" | "issue"
  >("none");
  const [actionInput, setActionInput] = useState("");
  const [proofInput, setProofInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (typeof document === "undefined" || !isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!request) return null;

  const isRequester = currentUserId && request.requesterId === currentUserId;

  const handleExecuteAction = async () => {
    setActionError(null);
    setIsProcessing(true);
    try {
      if (activeAction === "reject" && onReject) {
        if (!actionInput.trim()) throw new Error("Alasan penolakan wajib diisi.");
        await onReject(request.id, actionInput.trim());
      } else if (activeAction === "request_info" && onRequestInfo) {
        if (!actionInput.trim()) throw new Error("Catatan informasi tambahan / revisi wajib diisi.");
        await onRequestInfo(request.id, actionInput.trim());
      } else if (activeAction === "match" && onMatch) {
        if (!actionInput.trim()) throw new Error("Nama gudang / sumber alokasi logistik wajib diisi.");
        await onMatch(request.id, actionInput.trim());
      } else if (activeAction === "assign" && onAssign) {
        if (!actionInput.trim()) throw new Error("Nama petugas / kurir pengantar wajib diisi.");
        await onAssign(request.id, actionInput.trim());
      } else if (activeAction === "deliver" && onDeliver) {
        await onDeliver(request.id, proofInput.trim() || undefined);
      } else if (activeAction === "confirm" && onConfirmReceived) {
        await onConfirmReceived(request.id, actionInput.trim() || undefined);
      } else if (activeAction === "issue" && onReportIssue) {
        if (!actionInput.trim()) throw new Error("Keterangan kendala lapangan wajib diisi.");
        await onReportIssue(request.id, actionInput.trim());
      }

      setActiveAction("none");
      setActionInput("");
      setProofInput("");
      await refreshTimeline();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Gagal memproses aksi.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-6">
          {/* Backdrop */}
          <motion.div
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-nc-navy/40 backdrop-blur-[2px]"
          />

          {/* Responsive Dialog: Full-screen on Mobile, 85vh bounded on Desktop */}
          <motion.div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="aid-detail-modal-title"
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex flex-col w-full h-[100dvh] sm:h-auto sm:max-h-[85vh] sm:max-w-xl bg-white sm:rounded-2xl sm:border sm:border-slate-200/90 sm:shadow-[0_18px_48px_rgba(23,37,84,0.14)] overflow-hidden outline-none text-left"
          >
            {/* Fixed Sticky Modal Header */}
            <div className="shrink-0 flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4 bg-white">
              <div className="min-w-0 space-y-1">
                <h2
                  id="aid-detail-modal-title"
                  className="text-base sm:text-lg font-bold text-nc-navy leading-tight truncate"
                >
                  Rincian Permohonan Bantuan
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-500">{request.id}</span>
                  <span className="text-slate-300">·</span>
                  <span className="font-semibold text-nc-navy">{request.category}</span>
                  <StatusBadge status={request.status} />
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 overscroll-contain">
              {/* Compact 2-Column Request Information (No Nested Cards) */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Jumlah Permohonan</span>
                    <p className="mt-0.5 font-bold text-nc-navy text-sm tabular-nums">
                      {request.quantity} {request.unit}
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Tingkat Urgensi</span>
                    <div className="mt-0.5">
                      <Badge
                        variant={
                          request.urgency === "CRITICAL"
                            ? "critical"
                            : request.urgency === "HIGH"
                            ? "warning"
                            : "neutral"
                        }
                        size="sm"
                      >
                        {request.urgency}
                      </Badge>
                    </div>
                  </div>

                  <div className="col-span-2">
                    <span className="text-slate-500 block">Titik Lokasi / Posko</span>
                    <p className="mt-0.5 flex items-start gap-1.5 font-medium text-nc-navy">
                      <MapPin className="h-3.5 w-3.5 text-nc-pink-500 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{request.location}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-500 block mb-1">Deskripsi Kebutuhan</span>
                  <p className="rounded-xl bg-slate-50/90 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                    {request.description}
                  </p>
                </div>

                {request.attachmentUrl && (
                  <div>
                    <span className="text-xs text-slate-500 block mb-1">Foto Pendukung</span>
                    <div className="h-36 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={request.attachmentUrl} alt="Bukti" className="h-full w-full object-cover" />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Error Notification */}
              {actionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Action Prompt Form if active */}
              {activeAction !== "none" && (
                <div className="rounded-xl border border-nc-pink-200 bg-nc-pink-50/40 p-4 space-y-3 text-xs">
                  <h4 className="font-bold text-nc-navy">
                    {activeAction === "reject" && "Tolak Permohonan Bantuan"}
                    {activeAction === "request_info" && "Minta Revisi / Informasi Tambahan"}
                    {activeAction === "match" && "Alokasikan Sumber Bantuan (Gudang/Posko)"}
                    {activeAction === "assign" && "Tugaskan Kurir / Petugas Pengiriman"}
                    {activeAction === "deliver" && "Konfirmasi Bantuan Tiba di Lokasi"}
                    {activeAction === "confirm" && "Konfirmasi Penerimaan Bantuan Logistik"}
                    {activeAction === "issue" && "Laporkan Kendala Lapangan Terkait Pengiriman"}
                  </h4>

                  {activeAction === "deliver" ? (
                    <div className="space-y-1.5">
                      <label className="text-slate-600 font-medium">
                        URL Foto Bukti / Tanda Terima (Opsional):
                      </label>
                      <Input
                        placeholder="https://... URL foto"
                        value={proofInput}
                        onChange={(e) => setProofInput(e.target.value)}
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-slate-600 font-medium">
                        {activeAction === "reject" && "Alasan Penolakan:"}
                        {activeAction === "request_info" && "Rincian Revisi / Data yang Diminta:"}
                        {activeAction === "match" && "Nama Posko / Gudang Sumber Logistik:"}
                        {activeAction === "assign" && "Nama Lengkap Kurir / Tim Lapangan:"}
                        {activeAction === "confirm" && "Catatan Penerimaan (Kondisi bantuan, dll):"}
                        {activeAction === "issue" && "Rincian Kendala / Hambatan:"}
                      </label>
                      <Input
                        placeholder="Ketik keterangan..."
                        value={actionInput}
                        onChange={(e) => setActionInput(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="flex gap-2 justify-end pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setActiveAction("none");
                        setActionError(null);
                      }}
                      disabled={isProcessing}
                    >
                      Batal
                    </Button>
                    <Button
                      variant={activeAction === "reject" || activeAction === "issue" ? "danger" : "primary"}
                      size="sm"
                      onClick={handleExecuteAction}
                      isLoading={isProcessing}
                    >
                      Simpan & Lanjutkan
                    </Button>
                  </div>
                </div>
              )}

              {/* Operational CTA Controls (Preserved 100%) */}
              {(isOfficer ||
                ((isRequester || !isOfficer) && request.status === "DELIVERED" && onConfirmReceived) ||
                (request.status === "IN_DELIVERY" && onReportIssue)) && (
                <div className="flex flex-wrap gap-2">
                  {isOfficer &&
                    (request.status === "SUBMITTED" ||
                      request.status === "UNDER_REVIEW" ||
                      request.status === "NEEDS_INFO") && (
                    <>
                      {onVerify && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={async () => {
                            setIsProcessing(true);
                            try {
                              await onVerify(request.id);
                              await refreshTimeline();
                            } finally {
                              setIsProcessing(false);
                            }
                          }}
                          isLoading={isProcessing}
                          leftIcon={<ShieldCheck className="h-4 w-4" />}
                        >
                          Verifikasi Permohonan
                        </Button>
                      )}
                      {onRequestInfo && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveAction("request_info")}
                          className="text-amber-700 border-amber-300 hover:bg-amber-50"
                        >
                          Minta Revisi
                        </Button>
                      )}
                      {onReject && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveAction("reject")}
                          className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                          Tolak Permohonan
                        </Button>
                      )}
                    </>
                  )}

                  {isOfficer && request.status === "VERIFIED" && onMatch && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setActiveAction("match")}
                      leftIcon={<Box className="h-4 w-4" />}
                    >
                      Alokasikan Sumber (Match)
                    </Button>
                  )}

                  {isOfficer && request.status === "MATCHED" && onAssign && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setActiveAction("assign")}
                      leftIcon={<Truck className="h-4 w-4" />}
                    >
                      Tugaskan Kurir Pengiriman
                    </Button>
                  )}

                  {isOfficer && request.status === "ASSIGNED" && onStartDelivery && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={async () => {
                        setIsProcessing(true);
                        try {
                          await onStartDelivery(request.id);
                          await refreshTimeline();
                        } finally {
                          setIsProcessing(false);
                        }
                      }}
                      isLoading={isProcessing}
                      leftIcon={<Send className="h-4 w-4" />}
                    >
                      Berangkatkan Pengiriman (Dispatch)
                    </Button>
                  )}

                  {isOfficer && request.status === "IN_DELIVERY" && onDeliver && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setActiveAction("deliver")}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      Tandai Tiba di Lokasi
                    </Button>
                  )}

                  {(isRequester || !isOfficer) && request.status === "DELIVERED" && onConfirmReceived && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full justify-center bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => setActiveAction("confirm")}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      Konfirmasi Bantuan Diterima
                    </Button>
                  )}

                  {request.status === "IN_DELIVERY" && onReportIssue && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveAction("issue")}
                      leftIcon={<AlertTriangle className="h-4 w-4 text-amber-600" />}
                    >
                      Laporkan Kendala
                    </Button>
                  )}
                </div>
              )}

              {/* Minimalist Tracking Timeline Section */}
              <div className="border-t border-slate-200/80 pt-4 space-y-3.5 pb-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-nc-navy uppercase tracking-wider">
                    Linimasa & Pelacakan Bantuan
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium tabular-nums">
                    {timeline.length} Peristiwa
                  </span>
                </div>

                <AidTrackingTimeline timeline={timeline} isLoading={isTimelineLoading} />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
