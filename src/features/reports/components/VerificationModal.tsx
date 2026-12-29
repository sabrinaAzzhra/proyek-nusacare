"use client";

import React, { useState } from "react";
import { DisasterReport, VerifiedLevel } from "@/types/reports";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Input } from "@/components/ui/Input";
import { useVerificationActions } from "../hooks/useReports";
import {
  CheckCircle2,
  HelpCircle,
  XCircle,
  AlertCircle,
  Flame,
  CheckCircle,
} from "lucide-react";

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: DisasterReport;
  actionType: "VERIFY" | "REQUEST_INFO" | "REJECT";
  onSuccess: (result?: unknown) => void;
}

export function VerificationModal({
  isOpen,
  onClose,
  report,
  actionType,
  onSuccess,
}: VerificationModalProps) {
  const { verify, requestMoreInformation, reject, isProcessing, actionError } =
    useVerificationActions();

  // Verification state: default to TINGGI (Kasus Bencana Aktif)
  const [statusLevel, setStatusLevel] = useState<VerifiedLevel>("TINGGI");
  const [reason, setReason] = useState("");

  const locationPhoto =
    report.media?.[0]?.mediaUrl ||
    report.photos?.[0] ||
    "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80";

  // Request info state
  const [requestedEvidence, setRequestedEvidence] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (actionType === "VERIFY") {
        const res = await verify(report, {
          level: statusLevel,
          reason: reason.trim() || undefined,
        });
        onSuccess(res);
        onClose();
      } else if (actionType === "REQUEST_INFO") {
        if (!requestedEvidence.trim()) {
          setError("Tuliskan secara jelas rincian bukti tambahan yang diminta dari pelapor.");
          return;
        }
        const res = await requestMoreInformation(report, requestedEvidence.trim(), deadline || undefined);
        onSuccess(res);
        onClose();
      } else if (actionType === "REJECT") {
        if (!reason.trim()) {
          setError("Alasan penolakan laporan wajib diisi.");
          return;
        }
        const res = await reject(report, reason.trim());
        onSuccess(res);
        onClose();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memproses aksi verifikasi");
    }
  };

  const getTitle = () => {
    if (actionType === "VERIFY") return "Verifikasi Laporan Menjadi Berita Kasus Bencana";
    if (actionType === "REQUEST_INFO") return "Minta Bukti Tambahan ke Pelapor";
    return "Tolak Laporan Bencana";
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={getTitle()} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {(error || actionError) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error || actionError}</span>
          </div>
        )}

        {actionType === "VERIFY" && (
          <div className="space-y-4">
            {/* Context Info */}
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold">
                  Verifikasi Lapangan Laporan #{report.id} ({report.disasterType}):
                </p>
                <p className="mt-0.5 text-slate-600 leading-relaxed">
                  Laporan yang telah diverifikasi akan diterbitkan sebagai <strong>Berita Kasus Bencana Aktif</strong> di beranda portal warga, lengkap dengan dokumentasi foto lokasi kejadian.
                </p>
                <p className="mt-1 text-[11px] text-slate-500 italic">
                  *Catatan: Banner Peringatan Dini Resmi Darurat terbit otomatis secara terpusat dari data BMKG Pusat.
                </p>
              </div>
            </div>

            {/* Preview Foto Lokasi Kejadian */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-nc-navy flex items-center gap-1.5">
                  Foto Lokasi Kejadian (Dokumentasi Pelapor)
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Akan Tampil di Berita
                </span>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={locationPhoto}
                  alt={report.title || "Foto Bencana"}
                  className="w-24 h-20 object-cover rounded-lg border border-slate-200 shrink-0 shadow-2xs"
                />
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800 line-clamp-1">{report.address}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{report.description}</p>
                  <span className="text-[10px] text-slate-400 block font-mono">
                    Total Lampiran: {report.media?.length || 1} file bukti
                  </span>
                </div>
              </div>
            </div>

            {/* Status Selection Cards */}
            <div>
              <label className="mb-2 block text-xs font-bold text-nc-navy">
                Tingkat Prioritas Berita Bencana: <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {/* 1. TINGGI */}
                <button
                  type="button"
                  onClick={() => setStatusLevel("TINGGI")}
                  className={`relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    statusLevel === "TINGGI"
                      ? "border-amber-500 bg-amber-50/80 ring-2 ring-amber-400 shadow-sm"
                      : "border-slate-200 bg-white hover:border-amber-200 hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="inline-flex items-center gap-1 text-xs font-black uppercase text-amber-700">
                        <Flame className="h-4 w-4 text-amber-600" />
                        Tinggi
                      </span>
                      {statusLevel === "TINGGI" && (
                        <span className="w-2 h-2 rounded-full bg-amber-600" />
                      )}
                    </div>
                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900 mb-1.5">
                      Kasus Bencana Prioritas
                    </span>
                    <p className="text-[11px] text-slate-600 leading-tight">
                      Terbit ke section <strong>Kasus Bencana Aktif</strong> dengan prioritas tinggi dan penanganan darurat mendesak.
                    </p>
                  </div>
                </button>

                {/* 2. RENDAH */}
                <button
                  type="button"
                  onClick={() => setStatusLevel("RENDAH")}
                  className={`relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    statusLevel === "RENDAH"
                      ? "border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-400 shadow-sm"
                      : "border-slate-200 bg-white hover:border-emerald-200 hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="inline-flex items-center gap-1 text-xs font-black uppercase text-emerald-700">
                        <CheckCircle className="h-4 w-4 text-emerald-600" />
                        Rendah
                      </span>
                      {statusLevel === "RENDAH" && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      )}
                    </div>
                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900 mb-1.5">
                      Pemantauan Berkala
                    </span>
                    <p className="text-[11px] text-slate-600 leading-tight">
                      Terbit ke section <strong>Kasus Bencana Aktif</strong> skala ringan / pemantauan situasi berkala.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="verify-note" className="mb-1 block text-xs font-semibold text-nc-navy">
                Catatan Verifikasi Petugas (Opsional)
              </label>
              <Textarea
                id="verify-note"
                rows={2}
                placeholder="Tambahkan catatan hasil verifikasi lapangan atau informasi tambahan untuk publik..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
        )}

        {actionType === "REQUEST_INFO" && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
              <HelpCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Permintaan Bukti Tambahan:</p>
                <p className="mt-1 leading-relaxed">
                  Status laporan akan diubah menjadi <strong>NEEDS_MORE_INFORMATION</strong> dan notifikasi akan dikirimkan kepada pelapor untuk melengkapi bukti yang diminta.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="req-evidence" className="mb-1 block text-xs font-semibold text-nc-navy">
                Rincian Bukti yang Diminta <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="req-evidence"
                rows={3}
                placeholder="Contoh: Mohon unggah foto jalan utama yang tertutup material dari sudut pandang yang memperlihatkan lebar jalan..."
                value={requestedEvidence}
                onChange={(e) => setRequestedEvidence(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="req-deadline" className="mb-1 block text-xs font-semibold text-nc-navy">
                Batas Waktu Pengiriman (Opsional)
              </label>
              <Input
                id="req-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>
        )}

        {actionType === "REJECT" && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 text-xs text-red-900">
              <XCircle className="h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">Penolakan Laporan Bencana:</p>
                <p className="mt-1 leading-relaxed">
                  Laporan akan berstatus <strong>REJECTED</strong> dan <strong>TIDAK</strong> akan dibuatkan Kasus Bencana Resmi (Incident).
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="reject-reason" className="mb-1 block text-xs font-semibold text-nc-navy">
                Alasan Penolakan <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="reject-reason"
                rows={3}
                placeholder="Jelaskan alasan laporan ditolak (misal: laporan tidak valid / bukan bencana alam / informasi palsu)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-nc-border pt-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={isProcessing}>
            Batal
          </Button>
          <Button
            type="submit"
            className={
              actionType === "VERIFY"
                ? "bg-emerald-600 text-white hover:bg-emerald-700 font-bold shadow-sm"
                : actionType === "REJECT"
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-nc-pink-500 text-white hover:bg-nc-pink-600"
            }
            isLoading={isProcessing}
          >
            {actionType === "VERIFY" && "Verifikasi & Terbitkan Berita Bencana"}
            {actionType === "REQUEST_INFO" && "Kirim Permintaan Bukti"}
            {actionType === "REJECT" && "Tolak Laporan"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
