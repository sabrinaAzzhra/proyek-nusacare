"use client";

import React, { useState, useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Input } from "@/components/ui/Input";
import { FieldTask, SubmitFieldTaskDTO } from "@/types/fieldOperations";
import {
  Camera,
  Upload,
  Trash2,
  AlertCircle,
  FileText,
  Plus,
  CheckCircle2,
} from "lucide-react";

interface SubmitFieldReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: FieldTask | null;
  onSubmit: (dto: SubmitFieldTaskDTO) => Promise<void>;
}

interface EvidenceDraft {
  url: string;
  caption: string;
  mimeType: string;
}

const SAMPLE_PRESET_PHOTOS = [
  {
    url: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    caption: "Dokumentasi kondisi jalan dan longsoran tanah",
    mimeType: "image/jpeg",
  },
  {
    url: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80",
    caption: "Kondisi fisik gedung dan retakan struktural",
    mimeType: "image/jpeg",
  },
  {
    url: "https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?auto=format&fit=crop&w=800&q=80",
    caption: "Penyaluran logistik darurat ke tenda pengungsian",
    mimeType: "image/jpeg",
  },
];

export function SubmitFieldReportModal({
  isOpen,
  onClose,
  task,
  onSubmit,
}: SubmitFieldReportModalProps) {
  const [findings, setFindings] = useState("");
  const [evidenceList, setEvidenceList] = useState<EvidenceDraft[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("File yang diunggah harus berupa gambar (JPG, PNG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setEvidenceList((prev) => [
        ...prev,
        {
          url: dataUrl,
          caption: newCaption.trim() || file.name,
          mimeType: file.type || "image/jpeg",
        },
      ]);
      setNewCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleAddUrlEvidence = () => {
    if (!newUrl.trim()) return;
    setEvidenceList((prev) => [
      ...prev,
      {
        url: newUrl.trim(),
        caption: newCaption.trim() || "Bukti dokumentasi lapangan",
        mimeType: "image/jpeg",
      },
    ]);
    setNewUrl("");
    setNewCaption("");
  };

  const handleRemoveEvidence = (index: number) => {
    setEvidenceList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddPreset = (preset: { url: string; caption: string; mimeType: string }) => {
    setEvidenceList((prev) => [...prev, preset]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;
    setErrorMessage(null);

    if (!findings.trim()) {
      setErrorMessage("Hasil temuan dan laporan lapangan wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        taskId: task.id,
        findings: findings.trim(),
        evidence: evidenceList,
      });
      setFindings("");
      setEvidenceList([]);
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal mengirim laporan lapangan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Kirim Laporan & Bukti Lapangan"
      description={`Pelaporan hasil temuan riil untuk penugasan ${task.id} (${task.title}).`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Task Summary Banner */}
        <div className="rounded-xl border border-nc-border bg-nc-surface/50 p-3 text-xs space-y-1">
          <div className="flex items-center justify-between text-nc-navy font-bold">
            <span>{task.title}</span>
            <span className="text-[11px] text-nc-pink-600 font-mono bg-nc-pink-50 px-2 py-0.5 rounded">
              {task.id}
            </span>
          </div>
          <p className="text-nc-gray text-[11px]">{task.description}</p>
          <div className="pt-1 flex items-center gap-3 text-[11px] text-nc-navy">
            <span>Kasus: <strong>{task.incidentTitle}</strong></span>
            <span>Pelaksana: <strong>{task.assignedToName}</strong></span>
          </div>
        </div>

        {/* Findings */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1 flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-nc-pink-500" />
            Hasil Temuan & Catatan Lapangan <span className="text-red-500">*</span>
          </label>
          <Textarea
            rows={4}
            placeholder="Jelaskan kondisi riil yang ditemukan di lokasi, kerusakan sarana, akses jalan, kondisi warga, jumlah bantuan yang tersalurkan, atau rekomendasi tindakan cepat..."
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            required
          />
        </div>

        {/* Evidence Photos Upload Section */}
        <div className="rounded-xl border border-nc-border bg-white p-3 space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-nc-navy flex items-center gap-1.5">
              <Camera className="h-4 w-4 text-nc-pink-500" />
              Bukti Foto Lapangan ({evidenceList.length} item)
            </label>
            <span className="text-[11px] text-nc-gray">Dianjurkan menyertakan foto valid</span>
          </div>

          {/* Upload Input & Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id="field-photo-upload"
              />
              <label
                htmlFor="field-photo-upload"
                className="flex items-center justify-center gap-2 w-full rounded-lg border-2 border-dashed border-nc-border hover:border-nc-pink-500 bg-nc-surface/40 hover:bg-nc-pink-50/20 py-2.5 px-3 text-xs font-medium text-nc-navy cursor-pointer transition-colors"
              >
                <Upload className="h-4 w-4 text-nc-pink-500" />
                <span>Pilih Foto dari Galeri / Kamera</span>
              </label>
            </div>

            {/* Quick Presets for Demo / Testing */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-[11px]">
              <span className="text-nc-gray whitespace-nowrap">Contoh Cepat:</span>
              <button
                type="button"
                onClick={() => handleAddPreset(SAMPLE_PRESET_PHOTOS[0])}
                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-nc-navy text-[10px] whitespace-nowrap font-medium"
              >
                + Foto Longsor
              </button>
              <button
                type="button"
                onClick={() => handleAddPreset(SAMPLE_PRESET_PHOTOS[2])}
                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-nc-navy text-[10px] whitespace-nowrap font-medium"
              >
                + Foto Distribusi
              </button>
            </div>
          </div>

          {/* URL Input Alternative */}
          <div className="flex items-center gap-2 pt-1">
            <div className="flex-1">
              <Input
                placeholder="Atau tempel URL gambar (https://...)"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="text-xs"
              />
            </div>
            <div className="w-48">
              <Input
                placeholder="Keterangan foto..."
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                className="text-xs"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddUrlEvidence}
              disabled={!newUrl.trim()}
              className="text-xs shrink-0"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Tambah
            </Button>
          </div>

          {/* Thumbnails of Added Evidence */}
          {evidenceList.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-nc-border">
              {evidenceList.map((ev, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-lg overflow-hidden border border-nc-border bg-nc-surface"
                >
                  <img
                    src={ev.url}
                    alt={ev.caption}
                    className="h-24 w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                  <div className="p-1.5 text-[10px] text-nc-navy truncate font-medium">
                    {ev.caption || "Tanpa keterangan"}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveEvidence(idx)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-red-600/80 hover:bg-red-600 text-white shadow transition-opacity"
                    title="Hapus foto"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            className="bg-nc-pink-500 hover:bg-nc-pink-600 text-white"
          >
            <CheckCircle2 className="h-4 w-4 mr-1.5" />
            Kirim Laporan & Bukti Lapangan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
