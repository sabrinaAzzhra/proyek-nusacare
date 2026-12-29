"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CreateEmergencyAlertDTO, AlertUrgency } from "@/types/alerts";
import { Megaphone, AlertTriangle, Eye, CheckCircle2, ShieldAlert } from "lucide-react";

export interface CreateAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidents: Array<{ id: string; title: string }>;
  defaultIncidentId?: string;
  initialData?: {
    title?: string;
    message?: string;
    targetArea?: string;
    urgency?: AlertUrgency;
  };
  onSubmit: (dto: CreateEmergencyAlertDTO, sendImmediately: boolean) => Promise<unknown>;
}

export function CreateAlertModal({
  isOpen,
  onClose,
  incidents,
  defaultIncidentId,
  initialData,
  onSubmit,
}: CreateAlertModalProps) {
  const [incidentId, setIncidentId] = useState(defaultIncidentId || incidents[0]?.id || "");
  const [title, setTitle] = useState(initialData?.title || "");
  const [message, setMessage] = useState(initialData?.message || "");
  const [targetArea, setTargetArea] = useState(initialData?.targetArea || "");
  const [urgency, setUrgency] = useState<AlertUrgency>(initialData?.urgency || "CRITICAL");
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  useEffect(() => {
    if (initialData) {
      if (initialData.title) setTitle(initialData.title);
      if (initialData.message) setMessage(initialData.message);
      if (initialData.targetArea) setTargetArea(initialData.targetArea);
      if (initialData.urgency) setUrgency(initialData.urgency);
    }
  }, [initialData]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const selectedIncident = incidents.find((i) => i.id === incidentId);

  const handleSubmit = async (sendImmediately: boolean) => {
    setError(null);
    if (!incidentId) {
      setError("Insiden rujukan wajib dipilih.");
      return;
    }
    if (!title.trim()) {
      setError("Judul peringatan darurat wajib diisi.");
      return;
    }
    if (!message.trim()) {
      setError("Pesan instruksi darurat wajib diisi.");
      return;
    }
    if (!targetArea.trim()) {
      setError("Wilayah sasaran siaran wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          incidentId,
          title: title.trim(),
          message: message.trim(),
          targetArea: targetArea.trim(),
          urgency,
          status: sendImmediately ? "SENT" : "DRAFT",
        },
        sendImmediately
      );

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memproses peringatan darurat.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Buat Peringatan Darurat (Emergency Alert)" size="lg">
      {isSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-nc-navy">Peringatan Darurat Berhasil Diproses</h3>
          <p className="text-xs text-nc-gray max-w-xs mx-auto">
            Notifikasi siaran peringatan darurat telah didistribusikan ke seluruh warga di wilayah sasaran.
          </p>
        </div>
      ) : isPreviewMode ? (
        /* PREVIEW MODE */
        <div className="space-y-4 text-left">
          <div className="rounded-xl border border-nc-border bg-nc-bg p-3 text-xs">
            <span className="font-bold text-nc-navy block">Pratinjau Notifikasi Mobile & Banner Warga</span>
            <p className="text-nc-gray mt-0.5">Pastikan pesan padat, jelas, dan memuat instruksi evakuasi atau pencegahan.</p>
          </div>

          {/* Render Preview Mockup */}
          <div className="rounded-2xl border border-red-300 bg-gradient-to-r from-red-600 to-rose-600 p-4 text-white shadow-nc-md">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-black uppercase text-red-600">
                {urgency === "CRITICAL" ? "SIAGA 1 / KRITIS" : urgency}
              </span>
              <span className="text-[11px] text-white/90">Wilayah: {targetArea || "Sasaran"}</span>
            </div>
            <h4 className="mt-2 text-sm font-bold text-white">{title || "Judul Peringatan"}</h4>
            <p className="mt-1 text-xs text-white/90 leading-relaxed">{message || "Isi pesan peringatan darurat..."}</p>
            <div className="mt-3 pt-2 border-t border-white/20 text-[10px] text-white/80">
              Rujukan Resmi: {selectedIncident?.title || "Insiden Bencana"}
            </div>
          </div>

          <div className="flex gap-2 pt-3 border-t border-nc-border">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => setIsPreviewMode(false)}
            >
              Kembali Edit
            </Button>
            <Button
              type="button"
              variant="danger"
              size="md"
              className="flex-1 bg-red-600 hover:bg-red-700"
              isLoading={isSubmitting}
              onClick={() => handleSubmit(true)}
              leftIcon={<Megaphone className="h-4 w-4" />}
            >
              Siarkan Sekarang (Send)
            </Button>
          </div>
        </div>
      ) : (
        /* EDIT FORM MODE */
        <div className="space-y-4 text-left">
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <div className="text-red-900">
              <span className="font-bold block">Otoritas Komando Resmi Diperlukan</span>
              <p className="mt-0.5">
                Peringatan darurat harus terhubung ke insiden bencana terverifikasi. Sistem AI/Smart Matching tidak dapat mempublikasikan siaran secara otomatis.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Kasus Insiden Terkait</label>
            <Select
              options={incidents.map((inc) => ({ value: inc.id, label: `${inc.id} - ${inc.title}` }))}
              value={incidentId}
              onChange={(e) => setIncidentId(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Judul Peringatan Darurat</label>
            <Input
              type="text"
              placeholder="Contoh: PERINGATAN DARURAT: Kenaikan Muka Air Citarum Status Siaga 1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Wilayah Sasaran Siaran (Target Area)</label>
            <Input
              type="text"
              placeholder="Contoh: Kecamatan Baleendah & Dayeuhkolot, Kab. Bandung"
              value={targetArea}
              onChange={(e) => setTargetArea(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Tingkat Urgensi Peringatan</label>
            <Select
              options={[
                { value: "CRITICAL", label: "Kritis (Siaga 1 - Mengancam Keselamatan Jiwa)" },
                { value: "HIGH", label: "Tinggi (Siaga 2 - Ancaman Signifikan)" },
                { value: "MEDIUM", label: "Waspada (Siaga 3 - Potensi Peningkatan Bahaya)" },
                { value: "LOW", label: "Informasi Penting (Low)" },
              ]}
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as AlertUrgency)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-nc-navy">Pesan & Instruksi Tindakan Warga</label>
            <textarea
              className="w-full rounded-xl border border-nc-border bg-nc-surface px-3 py-2 text-xs text-nc-navy focus:outline-none focus:ring-2 focus:ring-red-500/20"
              rows={3}
              placeholder="Instruksikan titik evakuasi, nomor darurat posko, atau jalur aman yang harus dilalui warga..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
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
              type="button"
              variant="outline"
              size="md"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
            >
              Simpan Draf
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() => {
                if (!title || !message || !targetArea) {
                  setError("Lengkapi semua isian sebelum melihat pratinjau.");
                  return;
                }
                setError(null);
                setIsPreviewMode(true);
              }}
              leftIcon={<Eye className="h-4 w-4" />}
            >
              Lihat Pratinjau
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
