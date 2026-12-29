"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { FieldTask, ReviewFieldTaskDTO } from "@/types/fieldOperations";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

interface ReviewFieldTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: FieldTask | null;
  reviewerId: string;
  onSubmit: (dto: ReviewFieldTaskDTO) => Promise<void>;
  onPreviewPhoto?: (photoUrl: string, caption: string) => void;
}

export function ReviewFieldTaskModal({
  isOpen,
  onClose,
  task,
  reviewerId,
  onSubmit,
  onPreviewPhoto,
}: ReviewFieldTaskModalProps) {
  const [decision, setDecision] = useState<"REVIEWED" | "REJECTED">("REVIEWED");
  const [reviewNotes, setReviewNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;
    setErrorMessage(null);

    if (!reviewNotes.trim()) {
      setErrorMessage("Catatan evaluasi komando wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        taskId: task.id,
        status: decision,
        reviewNotes: reviewNotes.trim(),
        reviewerId: reviewerId || "officer-coordinator",
      });
      setReviewNotes("");
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal menyimpan review tugas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tinjau & Validasi Temuan Lapangan"
      description={`Evaluasi bukti foto dan temuan dari pelaksana tugas ${task.id}.`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Task Summary */}
        <div className="rounded-xl border border-nc-border bg-nc-surface/60 p-3.5 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-nc-navy text-sm">{task.title}</span>
            <span className="text-xs font-mono font-semibold text-nc-pink-600 bg-nc-pink-50 px-2 py-0.5 rounded">
              {task.id}
            </span>
          </div>
          <p className="text-nc-gray text-xs">{task.description}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-nc-navy pt-1 border-t border-nc-border/70">
            <span>Kasus: <strong>{task.incidentTitle}</strong></span>
            <span>Pelaksana: <strong>{task.assignedToName}</strong> ({task.assignedActorType})</span>
            {task.submittedAt && (
              <span>Dikirim: <strong>{new Date(task.submittedAt).toLocaleString("id-ID")}</strong></span>
            )}
          </div>
        </div>

        {/* Findings Box */}
        <div className="rounded-xl border border-nc-border bg-white p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-nc-navy">
            <FileText className="h-4 w-4 text-nc-pink-500" />
            <span>Hasil Temuan yang Dilaporkan</span>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-nc-navy whitespace-pre-wrap leading-relaxed border border-slate-200">
            {task.findings || "Tidak ada rincian temuan tekstual."}
          </div>
        </div>

        {/* Evidence Photos Gallery */}
        <div className="rounded-xl border border-nc-border bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-nc-navy flex items-center gap-1.5">
              <ImageIcon className="h-4 w-4 text-nc-pink-500" />
              Bukti Dokumentasi ({task.evidence?.length || 0} foto)
            </span>
            <span className="text-[11px] text-nc-gray">Klik gambar untuk memperbesar</span>
          </div>

          {task.evidence && task.evidence.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {task.evidence.map((ev, i) => (
                <div
                  key={ev.id || i}
                  onClick={() => onPreviewPhoto?.(ev.url, ev.caption)}
                  className="group relative cursor-pointer overflow-hidden rounded-lg border border-nc-border bg-slate-100 hover:shadow-md transition-all"
                >
                  <img
                    src={ev.url}
                    alt={ev.caption}
                    className="h-28 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <div className="p-1.5 text-[10px] text-nc-navy bg-white truncate font-medium">
                    {ev.caption || "Bukti lapangan"}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 text-center text-xs text-nc-gray bg-slate-50 rounded-lg">
              Tidak ada bukti foto yang dilampirkan.
            </div>
          )}
        </div>

        {/* Decision Selector */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1.5">
            Keputusan Tinjauan Komando <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setDecision("REVIEWED")}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                decision === "REVIEWED"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400"
                  : "border-nc-border bg-white text-nc-navy hover:bg-slate-50"
              }`}
            >
              <CheckCircle className={`h-4 w-4 ${decision === "REVIEWED" ? "text-emerald-600" : "text-nc-gray"}`} />
              <div className="text-left">
                <div>Setujui & Sahkan (REVIEWED)</div>
                <div className="text-[10px] text-nc-gray font-normal">Bukti dan laporan valid sesuai kebutuhan</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDecision("REJECTED")}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                decision === "REJECTED"
                  ? "border-red-500 bg-red-50 text-red-900 ring-2 ring-red-400"
                  : "border-nc-border bg-white text-nc-navy hover:bg-slate-50"
              }`}
            >
              <XCircle className={`h-4 w-4 ${decision === "REJECTED" ? "text-red-600" : "text-nc-gray"}`} />
              <div className="text-left">
                <div>Minta Revisi / Tolak (REJECTED)</div>
                <div className="text-[10px] text-nc-gray font-normal">Bukti kurang jelas atau temuan tidak lengkap</div>
              </div>
            </button>
          </div>
        </div>

        {/* Review Notes */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1">
            Catatan Evaluasi / Rekomendasi Komando <span className="text-red-500">*</span>
          </label>
          <Textarea
            rows={3}
            placeholder="Tuliskan catatan verifikasi, rekomendasi tindakan selanjutnya bagi posko induk, atau arahan perbaikan jika ditolak..."
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            required
          />
        </div>

        {/* Invariant Banner */}
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
          <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <span className="font-semibold">Ketentuan Siklus Bencana:</span> Menyetujui laporan tugas lapangan ini mengesahkan data operasional, namun <strong>tidak otomatis menutup (close) status insiden bencana</strong>. Penutupan insiden dilakukan melalui tahapan evaluasi penutupan komando.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            className={
              decision === "REVIEWED"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-red-600 hover:bg-red-700 text-white"
            }
          >
            <ShieldCheck className="h-4 w-4 mr-1.5" />
            Simpan Hasil Tinjauan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
