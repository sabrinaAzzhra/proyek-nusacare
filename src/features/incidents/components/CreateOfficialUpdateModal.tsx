"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CreateOfficialUpdateDTO } from "@/types/updates";
import { Radio, AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";

export interface CreateOfficialUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  incidentTitle?: string;
  onSubmit: (dto: CreateOfficialUpdateDTO) => Promise<unknown>;
}

export function CreateOfficialUpdateModal({
  isOpen,
  onClose,
  incidentId,
  incidentTitle,
  onSubmit,
}: CreateOfficialUpdateModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [isPublishDirectly, setIsPublishDirectly] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Judul update resmi wajib diisi.");
      return;
    }
    if (!content.trim()) {
      setError("Isi pengumuman update resmi wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        incidentId,
        title: title.trim(),
        content: content.trim(),
        mediaUrl: mediaUrl.trim() || undefined,
        status: isPublishDirectly ? "PUBLISHED" : "DRAFT",
      });

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memproses update resmi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Buat Pembaruan Resmi (Official Update)" size="lg">
      {isSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-nc-navy">Update Resmi Berhasil Diterbitkan</h3>
          <p className="text-xs text-nc-gray max-w-xs mx-auto">
            Informasi penanganan insiden bencana telah masuk ke linimasa resmi dan disiarkan kepada warga terdampak.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div className="rounded-xl border border-nc-blue-200 bg-nc-blue-50/60 p-3 text-xs flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-nc-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-nc-navy block">Kanal Informasi Resmi Terverifikasi</span>
              <p className="text-nc-navy/80 mt-0.5">
                Pembaruan ini akan diberi label <strong className="text-nc-blue-700">RESMI / OFFICIAL</strong> dan tidak bercampur dengan forum komunitas umum.
              </p>
            </div>
          </div>

          {incidentTitle && (
            <div className="rounded-xl border border-nc-border bg-nc-bg p-3 text-xs">
              <span className="text-nc-gray">Terkait Kasus Bencana:</span>
              <p className="font-bold text-nc-navy mt-0.5">{incidentTitle}</p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Judul Pembaruan Resmi</label>
            <Input
              type="text"
              placeholder="Contoh: Distribusi 500 Paket Logistik & Evakuasi Tahap 2 Selesai"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Isi Pernyataan / Informasi Lapangan</label>
            <textarea
              className="w-full rounded-xl border border-nc-border bg-nc-surface px-3 py-2 text-xs text-nc-navy focus:outline-none focus:ring-2 focus:ring-nc-pink-500/20"
              rows={4}
              placeholder="Tuliskan perkembangan situasi resmi, data korban terevakuasi, alokasi bantuan, atau himbauan operasional..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">URL Foto Dokumentasi Kegiatan (Opsional)</label>
            <Input
              type="url"
              placeholder="https://... URL gambar"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="publishDirectly"
              checked={isPublishDirectly}
              onChange={(e) => setIsPublishDirectly(e.target.checked)}
              className="h-4 w-4 rounded border-nc-border text-nc-pink-500 focus:ring-nc-pink-500"
            />
            <label htmlFor="publishDirectly" className="text-xs font-medium text-nc-navy">
              Langsung publikasikan dan broadcast notifikasi ke warga (Publish immediately)
            </label>
          </div>

          <div className="flex gap-2 pt-3 border-t border-nc-border">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="flex-1"
              isLoading={isSubmitting}
              leftIcon={<Radio className="h-4 w-4" />}
            >
              {isPublishDirectly ? "Publikasikan Sekarang" : "Simpan Draf"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
