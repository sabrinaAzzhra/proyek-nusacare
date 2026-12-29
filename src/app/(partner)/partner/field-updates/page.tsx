"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useFieldOperations } from "@/features/field-operations/hooks/useFieldOperations";
import { Share2, CheckCircle2, ShieldAlert } from "lucide-react";

export default function PartnerFieldUpdatesPage() {
  const { hasPermission, isInScope } = useAuth();
  const { allIncidents } = useIncidents();
  const { submitReport } = useFieldOperations();

  const [selectedIncidentId, setSelectedIncidentId] = useState("");
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateText, setUpdateText] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const canUpdate = hasPermission("partner.update") || hasPermission("field_operations");

  if (!canUpdate) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Field Updates" }]}>
        <div className="py-12">
          <PermissionDenied
            title="Izin Diperlukan (partner.update)"
            description="Organisasi mitra Anda belum memiliki wewenang pengiriman pembaruan lapangan. Hak akses dapat diaktifkan oleh Super Admin atau Petugas Komando."
          />
        </div>
      </DashboardShell>
    );
  }

  const scopedIncidents = allIncidents.filter((i) => isInScope(i.scope));

  const handleSubmitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentId || !updateText || !updateTitle) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    try {
      // Find or associate field task
      const targetInc = allIncidents.find((i) => i.id === selectedIncidentId);
      const incTitle = targetInc ? targetInc.title : selectedIncidentId;

      await submitReport({
        taskId: `FT-PARTNER-${Date.now()}`,
        findings: `[Kasus: ${incTitle}] [Laporan Mitra: ${updateTitle}] ${updateText}`,
        evidence: evidenceUrl
          ? [{ url: evidenceUrl, caption: updateTitle, mimeType: "image/jpeg" }]
          : [],
      });

      setSuccessMessage("Pembaruan lapangan berhasil dikirim ke antrean peninjauan petugas.");
      setUpdateTitle("");
      setUpdateText("");
      setEvidenceUrl("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Pembaruan Lapangan" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="h-6 w-6 text-nc-purple-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Pembaruan Lapangan (Field Updates)
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Penyampaian laporan kondisi riil di posko dan lokasi terdampak untuk diverifikasi menjadi rilis resmi penanganan bencana.
          </p>
        </div>

        {/* Workflow & Verification Invariant Banner */}
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Ketentuan Integritas Informasi Lapangan</p>
            <p className="text-nc-gray mt-0.5">
              Pembaruan lapangan dari mitra <strong>tidak otomatis dipublikasikan</strong> menjadi pengumuman publik resmi. Seluruh laporan akan ditelaah oleh Petugas Operasional untuk memastikan sinkronisasi data komando dan validitas bukti pendukung.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submission Form */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3 border-b border-nc-border">
              <CardTitle className="text-base font-bold text-nc-navy">
                Formulir Pembaruan Situasi Lapangan
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {successMessage && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {successMessage}
                </div>
              )}

              <form onSubmit={handleSubmitUpdate} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-nc-navy mb-1">
                    Pilih Kasus Insiden Bencana <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedIncidentId}
                    onChange={(e) => setSelectedIncidentId(e.target.value)}
                    required
                    className="w-full border border-nc-border rounded-lg p-2.5 bg-white text-nc-navy focus:outline-nc-purple-500"
                  >
                    <option value="">-- Pilih Insiden Wilayah Tugas --</option>
                    {scopedIncidents.map((inc) => (
                      <option key={inc.id} value={inc.id}>
                        [{inc.id}] {inc.title} ({inc.disasterType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-nc-navy mb-1">
                    Judul Pembaruan Lapangan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={updateTitle}
                    onChange={(e) => setUpdateTitle(e.target.value)}
                    placeholder="cth: Tanggul RW 05 Mengalami Rembesan atau Kondisi Pengungsian..."
                    required
                    className="w-full border border-nc-border rounded-lg p-2.5 bg-white text-nc-navy focus:outline-nc-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-nc-navy mb-1">
                    Rangkuman Situasi / Observasi Lapangan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={updateText}
                    onChange={(e) => setUpdateText(e.target.value)}
                    placeholder="Deskripsikan kondisi aktual di lapangan, perkembangan ketinggian air, atau kebutuhan mendesak..."
                    required
                    rows={4}
                    className="w-full border border-nc-border rounded-lg p-2.5 bg-white text-nc-navy focus:outline-nc-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-nc-navy mb-1">
                    Tautan Bukti / Foto Dokumentasi
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={evidenceUrl}
                      onChange={(e) => setEvidenceUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full border border-nc-border rounded-lg p-2.5 bg-white text-nc-navy focus:outline-nc-purple-500"
                    />
                  </div>
                  <p className="text-[11px] text-nc-gray mt-1">
                    Masukkan URL foto dokumentasi lapangan yang sah untuk mendukung proses verifikasi petugas.
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                    className="text-xs px-5"
                  >
                    {isSubmitting ? "Mengirimkan..." : "Kirim Pembaruan Lapangan"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Guidelines Column */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-sm font-bold text-nc-navy">
                  Alur Pemrosesan Laporan
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3 text-xs text-nc-navy">
                <div className="flex items-start gap-2">
                  <span className="h-5 w-5 rounded-full bg-nc-blue-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
                  <p><strong className="text-nc-navy">Input Laporan:</strong> Mitra mengisi hasil observasi faktual di posko.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="h-5 w-5 rounded-full bg-nc-blue-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
                  <p><strong className="text-nc-navy">Validasi Petugas:</strong> Petugas memeriksa korelasi bukti dan status penanganan.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="h-5 w-5 rounded-full bg-nc-blue-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
                  <p><strong className="text-nc-navy">Integrasi Timeline:</strong> Informasi diverifikasi masuk ke catatan resmi kasus bencana.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
