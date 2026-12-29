"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { AID_CATEGORIES, AidCategory, AidUrgency, CreateAidRequestDTO } from "@/types/aid";
import {
  Package,
  AlertCircle,
  CheckCircle2,
  MapPin,
  FileText,
  Camera,
  Layers,
  Flame,
  Hash,
} from "lucide-react";

export interface CreateAidRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  incidentTitle?: string;
  defaultLocation?: string;
  onSubmit: (dto: CreateAidRequestDTO) => Promise<unknown>;
}

export function CreateAidRequestModal({
  isOpen,
  onClose,
  incidentId,
  incidentTitle,
  defaultLocation = "",
  onSubmit,
}: CreateAidRequestModalProps) {
  const [category, setCategory] = useState<AidCategory>("Makanan Siap Saji");
  const [quantity, setQuantity] = useState<number>(10);
  const [unit, setUnit] = useState<string>("Paket");
  const [location, setLocation] = useState<string>(defaultLocation);
  const [urgency, setUrgency] = useState<AidUrgency>("MEDIUM");
  const [description, setDescription] = useState<string>("");
  const [attachmentUrl, setAttachmentUrl] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!quantity || quantity <= 0) {
      setError("Jumlah bantuan harus lebih dari 0.");
      return;
    }
    if (!location.trim()) {
      setError("Titik lokasi / posko penerima wajib diisi.");
      return;
    }
    if (!description.trim()) {
      setError("Deskripsi rincian kebutuhan warga terdampak wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        incidentId,
        category,
        quantity: Number(quantity),
        unit,
        location: location.trim(),
        urgency,
        description: description.trim(),
        attachmentUrl: attachmentUrl.trim() || undefined,
      });

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengajukan permohonan bantuan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ajukan Permohonan Bantuan Logistik"
      size="md"
      className="sm:max-w-lg"
    >
      {isSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-nc-navy">Permohonan Berhasil Dikirim</h3>
          <p className="text-xs text-nc-gray max-w-xs mx-auto leading-relaxed">
            Permohonan bantuan logistik Anda telah masuk ke sistem dan segera ditinjau oleh tim tanggap darurat posko.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5 text-left py-1">
          {incidentTitle && (
            <div className="relative overflow-hidden rounded-2xl border border-nc-border/80 bg-gradient-to-br from-blue-50/70 via-white to-pink-50/30 p-3 shadow-xs">
              <div className="relative z-10 flex items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-nc-blue-500 to-indigo-600 text-white shadow-sm shadow-blue-500/20">
                  <Package className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2 py-0.5 text-[10px] font-bold text-nc-blue-700">
                      <AlertCircle className="h-3 w-3" /> Terkait Insiden
                    </span>
                  </div>
                  <p className="font-bold text-nc-navy text-xs sm:text-sm truncate">{incidentTitle}</p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 shadow-xs"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Kategori Bantuan */}
          <div className="space-y-1">
            <label htmlFor="aid-category" className="flex items-center gap-1 text-xs font-bold text-nc-navy">
              <Layers className="h-3.5 w-3.5 text-nc-pink-500" />
              Kategori Bantuan
            </label>
            <Select
              id="aid-category"
              options={AID_CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={category}
              onChange={(e) => setCategory(e.target.value as AidCategory)}
              className="h-10 text-xs rounded-xl shadow-xs"
            />
          </div>

          {/* Jumlah Kebutuhan & Satuan Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label htmlFor="aid-quantity" className="flex items-center gap-1 text-xs font-bold text-nc-navy">
                <Hash className="h-3.5 w-3.5 text-nc-pink-500" />
                Jumlah Kebutuhan
              </label>
              <Input
                id="aid-quantity"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                required
                className="h-10 text-xs font-bold rounded-xl shadow-xs"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="aid-unit" className="text-xs font-bold text-nc-navy block">
                Satuan
              </label>
              <Input
                id="aid-unit"
                type="text"
                placeholder="Contoh: Paket, Liter, Dus"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
                className="h-10 text-xs rounded-xl shadow-xs"
              />
            </div>
          </div>

          {/* Tingkat Urgensi */}
          <div className="space-y-1">
            <label htmlFor="aid-urgency" className="flex items-center gap-1 text-xs font-bold text-nc-navy">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Tingkat Urgensi
            </label>
            <Select
              id="aid-urgency"
              options={[
                { value: "LOW", label: "Rendah (Low)" },
                { value: "MEDIUM", label: "Sedang (Medium)" },
                { value: "HIGH", label: "Tinggi (Mendesak)" },
                { value: "CRITICAL", label: "Kritis (Sangat Mendesak / Mengancam Nyawa)" },
              ]}
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as AidUrgency)}
              className="h-10 text-xs rounded-xl shadow-xs"
            />
          </div>

          {/* Titik Lokasi Pengiriman */}
          <div className="space-y-1">
            <label htmlFor="aid-location" className="flex items-center gap-1 text-xs font-bold text-nc-navy">
              <MapPin className="h-3.5 w-3.5 text-nc-pink-500" />
              Titik Lokasi Pengiriman
            </label>
            <Input
              id="aid-location"
              type="text"
              placeholder="Alamat lengkap posko, dusun, atau balai pertemuan..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              className="h-10 text-xs rounded-xl shadow-xs"
            />
          </div>

          {/* Rincian Kebutuhan & Kondisi Lapangan */}
          <div className="space-y-1">
            <label htmlFor="aid-description" className="flex items-center gap-1 text-xs font-bold text-nc-navy">
              <FileText className="h-3.5 w-3.5 text-nc-pink-500" />
              Rincian Kebutuhan & Kondisi Lapangan
            </label>
            <textarea
              id="aid-description"
              className="w-full rounded-xl border border-nc-border bg-nc-surface px-3 py-2 text-xs text-nc-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-pink-500/40 shadow-xs"
              rows={3}
              placeholder="Jelaskan siapa yang membutuhkan (misal: 15 KK, 4 balita) dan situasi akses di lokasi..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Foto Kondisi / Bukti Kebutuhan */}
          <div className="space-y-1">
            <label htmlFor="aid-attachment" className="flex items-center gap-1 text-xs font-bold text-nc-navy">
              <Camera className="h-3.5 w-3.5 text-nc-gray" />
              Foto Kondisi / Bukti Kebutuhan (Opsional)
            </label>
            <Input
              id="aid-attachment"
              type="url"
              placeholder="https://... URL foto pendukung"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              className="h-10 text-xs rounded-xl shadow-xs"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2.5 pt-2 border-t border-nc-border/70">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1 rounded-xl font-bold text-xs border-slate-200 text-nc-navy hover:bg-slate-50"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="flex-1 rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 font-bold text-xs text-white shadow-md shadow-pink-500/25 transition-all hover:opacity-95"
              isLoading={isSubmitting}
              leftIcon={<Package className="h-4 w-4" />}
            >
              Kirim Permohonan
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
