"use client";

import React, { useState, useEffect } from "react";
import { NeedsAssessment, NeedCategory, NeedItem, ResponseFlags, AssessmentImpact, AssessmentPriority } from "@/types/assessments";
import { useAssessment } from "../hooks/useAssessment";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  History,
  Info,
  Package,
  Save,
  Users,
} from "lucide-react";

const NEED_CATEGORIES: { category: NeedCategory; label: string; defaultUnit: string }[] = [
  { category: "food", label: "Makanan Siap Saji / Sembako", defaultUnit: "Paket" },
  { category: "clean_water", label: "Air Bersih & Sanitasi", defaultUnit: "Liter" },
  { category: "medicine", label: "Obat-obatan & Layanan Medis", defaultUnit: "Kit" },
  { category: "clothing", label: "Pakaian Layak Pakai", defaultUnit: "Paket" },
  { category: "shelter", label: "Tenda Darurat & Terpal", defaultUnit: "Unit" },
  { category: "baby_supplies", label: "Perlengkapan Bayi & Balita", defaultUnit: "Paket" },
  { category: "logistics", label: "Logistik & Peralatan Evakuasi", defaultUnit: "Unit" },
  { category: "transportation", label: "Armada Transportasi / 4x4", defaultUnit: "Kendaraan" },
  { category: "manpower", label: "Relawan / Tenaga Lapangan", defaultUnit: "Orang" },
  { category: "other", label: "Kebutuhan Khusus Lainnya", defaultUnit: "Item" },
];

interface AssessmentFormProps {
  incidentId: string;
  initialAssessment?: NeedsAssessment | null;
  onSuccess?: () => void;
  onViewHistory?: () => void;
}

export function AssessmentForm({
  incidentId,
  initialAssessment,
  onSuccess,
  onViewHistory,
}: AssessmentFormProps) {
  const { saveAssessment, isSaving, error } = useAssessment(incidentId);

  // Impact Section
  const [impact, setImpact] = useState<AssessmentImpact>({
    affectedPeople: 0,
    displacedPeople: 0,
    infrastructureImpact: "",
    housingImpact: "",
    publicFacilityImpact: "",
    observations: "",
  });

  // Needs Section
  const [needs, setNeeds] = useState<NeedItem[]>([]);

  // Priority
  const [priority, setPriority] = useState<AssessmentPriority>("High");

  // Response Decision Flags (Section 4.9: Outcome flags, NOT auto-triggering Phase 2)
  const [responseFlags, setResponseFlags] = useState<ResponseFlags>({
    donation: false,
    volunteer: false,
    aidRequest: false,
    emergencyAlert: false,
  });

  const isFormDirty = Boolean(
    needs.length > 0 ||
    impact.affectedPeople > 0 ||
    impact.displacedPeople > 0 ||
    impact.infrastructureImpact.trim() ||
    impact.observations.trim()
  );

  const { resetDirty } = useUnsavedChanges({
    isDirty: isFormDirty,
    draftKey: `assessment_${incidentId}`,
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (initialAssessment) {
      setImpact(initialAssessment.impact);
      setNeeds(initialAssessment.needs);
      setPriority(initialAssessment.priority);
      setResponseFlags(initialAssessment.responseFlags);
    }
  }, [initialAssessment]);

  const toggleNeedCategory = (category: NeedCategory, label: string, defaultUnit: string) => {
    setNeeds((prev) => {
      const exists = prev.find((n) => n.category === category);
      if (exists) {
        return prev.filter((n) => n.category !== category);
      } else {
        return [
          ...prev,
          {
            category,
            label,
            quantity: 100,
            unit: defaultUnit,
            urgency: "HIGH",
          },
        ];
      }
    });
  };

  const updateNeedQuantity = (category: NeedCategory, qty: number) => {
    setNeeds((prev) =>
      prev.map((n) => (n.category === category ? { ...n, quantity: qty } : n))
    );
  };

  const updateNeedUrgency = (category: NeedCategory, urgency: "HIGH" | "MEDIUM" | "LOW") => {
    setNeeds((prev) =>
      prev.map((n) => (n.category === category ? { ...n, urgency } : n))
    );
  };

  const handleSave = async (isCompleted: boolean) => {
    try {
      await saveAssessment({
        impact,
        needs,
        priority,
        responseFlags,
        isCompleted,
      });
      resetDirty();
      setSaveSuccess(true);
      onSuccess?.();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      // Handled by hook
    }
  };

  return (
    <div className="space-y-6">
      {saveSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-xs font-semibold text-green-800"
        >
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <span>Asesmen kebutuhan berhasil disimpan dan diperbarui.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Header & Version */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-nc-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-nc-pink-500" />
            <h3 className="text-base font-bold text-nc-navy">Asesmen Kebutuhan Bencana</h3>
            {initialAssessment && (
              <Badge variant="purple" size="sm">
                Versi {initialAssessment.version} ({initialAssessment.status})
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs text-nc-gray">
            Pengumpulan data operasional resmi pasca-verifikasi untuk menentukan skala prioritas dan arah respons bantuan.
          </p>
        </div>

        {initialAssessment?.history && initialAssessment.history.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onViewHistory}
            className="text-xs"
          >
            <History className="mr-1.5 h-3.5 w-3.5" /> Riwayat Versi ({initialAssessment.history.length})
          </Button>
        )}
      </div>

      {/* SECTION 1: DAMPAK & KORBAN */}
      <Card className="space-y-4 border border-nc-border p-5 shadow-xs">
        <div className="flex items-center gap-2 border-b border-nc-border pb-2.5">
          <Users className="h-4 w-4 text-nc-blue-500" />
          <h4 className="text-sm font-bold text-nc-navy">1. Estimasi Dampak Warga & Kerusakan</h4>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="affected-people" className="mb-1 block text-xs font-semibold text-nc-navy">
              Estimasi Jiwa Terdampak (Orang)
            </label>
            <Input
              id="affected-people"
              type="number"
              min={0}
              value={impact.affectedPeople}
              onChange={(e) => setImpact({ ...impact, affectedPeople: parseInt(e.target.value) || 0 })}
            />
          </div>

          <div>
            <label htmlFor="displaced-people" className="mb-1 block text-xs font-semibold text-nc-navy">
              Estimasi Pengungsi (Orang)
            </label>
            <Input
              id="displaced-people"
              type="number"
              min={0}
              value={impact.displacedPeople}
              onChange={(e) => setImpact({ ...impact, displacedPeople: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>

        <div>
          <label htmlFor="housing-impact" className="mb-1 block text-xs font-semibold text-nc-navy">
            Dampak Pemukiman & Rumah Warga
          </label>
          <Textarea
            id="housing-impact"
            rows={2}
            placeholder="Contoh: 30 rumah rusak berat, 80 rumah terendam air setinggi 1 meter..."
            value={impact.housingImpact}
            onChange={(e) => setImpact({ ...impact, housingImpact: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="infra-impact" className="mb-1 block text-xs font-semibold text-nc-navy">
            Dampak Infrastruktur & Akses Jalan/Jembatan
          </label>
          <Textarea
            id="infra-impact"
            rows={2}
            placeholder="Contoh: 1 jembatan penghubung putus, jalan utama tidak dapat dilalui kendaraan roda 4..."
            value={impact.infrastructureImpact}
            onChange={(e) => setImpact({ ...impact, infrastructureImpact: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="facility-impact" className="mb-1 block text-xs font-semibold text-nc-navy">
            Dampak Fasilitas Publik (Puskesmas, Sekolah, Tempat Ibadah)
          </label>
          <Textarea
            id="facility-impact"
            rows={2}
            placeholder="Contoh: 1 Puskesmas pembantu terendam lumpur, 1 SD dijadikan posko pengungsian sementara..."
            value={impact.publicFacilityImpact}
            onChange={(e) => setImpact({ ...impact, publicFacilityImpact: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="obs-impact" className="mb-1 block text-xs font-semibold text-nc-navy">
            Catatan & Observasi Lapangan Lainnya
          </label>
          <Textarea
            id="obs-impact"
            rows={2}
            placeholder="Kondisi cuaca terkini, potensi bencana susulan, situasi keamanan..."
            value={impact.observations}
            onChange={(e) => setImpact({ ...impact, observations: e.target.value })}
          />
        </div>
      </Card>

      {/* SECTION 2: KEBUTUHAN BANTUAN */}
      <Card className="space-y-4 border border-nc-border p-5 shadow-xs">
        <div className="flex items-center gap-2 border-b border-nc-border pb-2.5">
          <Package className="h-4 w-4 text-nc-pink-500" />
          <h4 className="text-sm font-bold text-nc-navy">2. Rincian Kebutuhan Bantuan Mendesak</h4>
        </div>

        <p className="text-xs text-nc-gray">
          Centang kategori kebutuhan yang diperlukan di lapangan dan tentukan perkiraan kuantitas serta tingkat urgensi:
        </p>

        <div className="space-y-3">
          {NEED_CATEGORIES.map(({ category, label, defaultUnit }) => {
            const item = needs.find((n) => n.category === category);
            const isChecked = !!item;

            return (
              <div
                key={category}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isChecked
                    ? "border-nc-pink-300 bg-nc-pink-50/40"
                    : "border-nc-border bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-nc-navy">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleNeedCategory(category, label, defaultUnit)}
                      className="h-4 w-4 rounded border-nc-border text-nc-pink-500 focus:ring-nc-pink-500"
                    />
                    <span>{label}</span>
                  </label>

                  {isChecked && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-nc-gray">Jumlah:</span>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity || 1}
                          onChange={(e) => updateNeedQuantity(category, parseInt(e.target.value) || 1)}
                          className="h-8 w-20 rounded-lg border border-nc-border bg-white px-2 text-center text-xs font-semibold text-nc-navy"
                        />
                        <span className="text-nc-gray">{item.unit || defaultUnit}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        {(["HIGH", "MEDIUM", "LOW"] as const).map((urg) => (
                          <button
                            key={urg}
                            type="button"
                            onClick={() => updateNeedUrgency(category, urg)}
                            className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                              item.urgency === urg
                                ? urg === "HIGH"
                                  ? "bg-red-600 text-white"
                                  : urg === "MEDIUM"
                                  ? "bg-amber-500 text-white"
                                  : "bg-nc-blue-500 text-white"
                                : "bg-nc-surface text-nc-gray hover:bg-nc-border"
                            }`}
                          >
                            {urg === "HIGH" ? "Mendesak" : urg === "MEDIUM" ? "Sedang" : "Rendah"}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* SECTION 3: SKALA PRIORITAS */}
      <Card className="space-y-4 border border-nc-border p-5 shadow-xs">
        <h4 className="text-sm font-bold text-nc-navy">3. Skala Prioritas Penanganan</h4>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["Critical", "High", "Medium", "Low"] as const).map((p) => {
            const isSelected = priority === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`rounded-xl border p-3 text-center text-xs font-bold transition-all ${
                  isSelected
                    ? p === "Critical"
                      ? "border-red-600 bg-red-50 text-red-700 ring-2 ring-red-500"
                      : p === "High"
                      ? "border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-500"
                      : p === "Medium"
                      ? "border-nc-blue-500 bg-nc-blue-50 text-nc-blue-700 ring-2 ring-nc-blue-500"
                      : "border-green-600 bg-green-50 text-green-700 ring-2 ring-green-500"
                    : "border-nc-border bg-white text-nc-navy hover:bg-nc-surface"
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      </Card>

      {/* SECTION 4: RESPONSE DECISION FLAGS (LOCKED REQUIREMENT 4.9) */}
      <Card className="space-y-4 border border-nc-border p-5 shadow-xs">
        <div>
          <h4 className="text-sm font-bold text-nc-navy">
            4. Response Decision Flags (Kebutuhan Aktivasi Respon)
          </h4>
          <p className="mt-1 text-xs text-nc-gray">
            Tentukan jalur penanganan yang diputuskan dari hasil asesmen.{" "}
            <strong>Catatan:</strong> Menandai &quot;YES&quot; hanya menetapkan indikator kesiapan respons, tidak mengaktifkan campaign/aliran dana secara otomatis di Phase 1.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Donation Flag */}
          <div className="flex items-center justify-between rounded-xl border border-nc-border p-3.5">
            <div>
              <p className="text-xs font-bold text-nc-navy">Donation Campaign</p>
              <p className="text-[11px] text-nc-gray">Apakah bencana membutuhkan penggalangan dana?</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, donation: true })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  responseFlags.donation ? "bg-nc-pink-500 text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, donation: false })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  !responseFlags.donation ? "bg-nc-navy text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                NO
              </button>
            </div>
          </div>

          {/* Volunteer Flag */}
          <div className="flex items-center justify-between rounded-xl border border-nc-border p-3.5">
            <div>
              <p className="text-xs font-bold text-nc-navy">Volunteer Campaign</p>
              <p className="text-[11px] text-nc-gray">Apakah bencana membutuhkan rekruitmen relawan?</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, volunteer: true })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  responseFlags.volunteer ? "bg-nc-pink-500 text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, volunteer: false })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  !responseFlags.volunteer ? "bg-nc-navy text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                NO
              </button>
            </div>
          </div>

          {/* Aid Request Channel */}
          <div className="flex items-center justify-between rounded-xl border border-nc-border p-3.5">
            <div>
              <p className="text-xs font-bold text-nc-navy">Aid Request Channel</p>
              <p className="text-[11px] text-nc-gray">Buka kanal permohonan logistik langsung bagi korban?</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, aidRequest: true })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  responseFlags.aidRequest ? "bg-nc-pink-500 text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, aidRequest: false })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  !responseFlags.aidRequest ? "bg-nc-navy text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                NO
              </button>
            </div>
          </div>

          {/* Emergency Alert */}
          <div className="flex items-center justify-between rounded-xl border border-nc-border p-3.5">
            <div>
              <p className="text-xs font-bold text-nc-navy">Emergency Alert</p>
              <p className="text-[11px] text-nc-gray">Perlu siaran peringatan darurat bagi warga sekitar?</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, emergencyAlert: true })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  responseFlags.emergencyAlert ? "bg-nc-pink-500 text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setResponseFlags({ ...responseFlags, emergencyAlert: false })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  !responseFlags.emergencyAlert ? "bg-nc-navy text-white" : "border border-nc-border bg-nc-surface text-nc-gray"
                }`}
              >
                NO
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-nc-gray">
          <Info className="h-4 w-4 text-nc-blue-500" />
          <span>Setiap penyimpanan akan dicatat versinya untuk integritas audit trail.</span>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSave(false)}
            isLoading={isSaving}
          >
            <Save className="mr-1.5 h-4 w-4" /> Simpan Sementara (In Progress)
          </Button>
          <Button
            type="button"
            className="bg-green-600 text-white hover:bg-green-700"
            onClick={() => handleSave(true)}
            isLoading={isSaving}
          >
            <CheckCircle2 className="mr-1.5 h-4 w-4" /> Selesaikan Asesmen (Completed)
          </Button>
        </div>
      </div>
    </div>
  );
}
