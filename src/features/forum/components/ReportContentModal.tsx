"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ReportForumContentDTO, ForumReportReason } from "@/types/forum";
import { Flag, ShieldAlert } from "lucide-react";

interface ReportContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: ReportForumContentDTO) => Promise<unknown>;
  targetType: "POST" | "COMMENT";
  targetId: string;
  postId: string;
  reportedContent: string;
  targetAuthorName: string;
}

export function ReportContentModal({
  isOpen,
  onClose,
  onSubmit,
  targetType,
  targetId,
  postId,
  reportedContent,
  targetAuthorName,
}: ReportContentModalProps) {
  const [reason, setReason] = useState<ForumReportReason>("MISINFORMATION");
  const [reasonDetail, setReasonDetail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({
        targetType,
        targetId,
        postId,
        reportedContent,
        targetAuthorName,
        reason,
        reasonDetail: reasonDetail.trim(),
      });
      setReasonDetail("");
      onClose();
    } catch {
      // Error handled by hook toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Laporkan ${targetType === "POST" ? "Postingan" : "Komentar"}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <div>
            <p className="font-bold">Moderasi Komunitas Warga</p>
            <p className="mt-0.5 text-rose-700">
              Laporan Anda akan ditinjau oleh petugas penanganan bencana. Konten yang melanggar pedoman komunitas akan disembunyikan atau dihapus.
            </p>
          </div>
        </div>

        {/* Snippet of content being reported */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
          <span className="font-semibold text-slate-500 block mb-1">
            Penulis: {targetAuthorName}
          </span>
          <p className="text-slate-700 italic line-clamp-2">
            &ldquo;{reportedContent}&rdquo;
          </p>
        </div>

        {/* Reason Select */}
        <div>
          <label htmlFor="report-reason" className="block text-xs font-bold text-nc-navy mb-1">
            Alasan Pelaporan <span className="text-rose-500">*</span>
          </label>
          <Select
            id="report-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value as ForumReportReason)}
            disabled={isSubmitting}
            options={[
              { value: "MISINFORMATION", label: "Informasi Palsu / Hoaks Kebencanaan" },
              { value: "SPAM", label: "Spam / Iklan Tidak Relevan" },
              { value: "PROVOCATION", label: "Provokasi / Ujaran Kebencian" },
              { value: "OFFENSIVE", label: "Konten Menyinggung / Kasar" },
              { value: "OTHER", label: "Lainnya" },
            ]}
          />
        </div>

        {/* Details Textarea */}
        <div>
          <label htmlFor="report-detail" className="block text-xs font-bold text-nc-navy mb-1">
            Keterangan Tambahan (Opsional)
          </label>
          <textarea
            id="report-detail"
            rows={3}
            placeholder="Jelaskan secara singkat bagian yang melanggar pedoman..."
            value={reasonDetail}
            onChange={(e) => setReasonDetail(e.target.value)}
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm rounded-xl border border-nc-border focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={isSubmitting}
            className="flex items-center gap-1.5"
          >
            <Flag className="w-4 h-4" />
            <span>Kirim Laporan</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
