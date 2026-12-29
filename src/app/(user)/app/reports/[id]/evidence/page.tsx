"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { FileUploader } from "@/components/ui/FileUploader";
import { useReportDetail, useVerificationActions } from "@/features/reports/hooks/useReports";
import { ArrowLeft, UploadCloud, AlertCircle, CheckCircle2 } from "lucide-react";

export default function AdditionalEvidencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const reportId = resolvedParams.id;
  const { report, isLoading } = useReportDetail(reportId);
  const { submitAdditionalEvidence, isProcessing, actionError } = useVerificationActions();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setError("Wajib memilih minimal satu berkas foto/video tambahan.");
      return;
    }
    setError(null);

    try {
      const filesPayload = selectedFiles.map((f) => ({
        fileName: f.name,
        fileSize: f.size,
        mimeType: f.type || "image/jpeg",
        mediaUrl: URL.createObjectURL(f),
        notes: notes.trim(),
      }));

      await submitAdditionalEvidence(reportId, filesPayload);
      setIsSuccess(true);
      setTimeout(() => {
        router.push(`/app/reports/${reportId}`);
      }, 1500);
    } catch {
      // Handled by hook
    }
  };

  if (isSuccess) {
    return (
      <MobileShell title="Upload Bukti">
        <Card className="border border-green-200 bg-green-50 p-8 text-center text-xs text-green-900 shadow-sm">
          <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-green-600" />
          <h2 className="text-base font-bold text-nc-navy">Bukti Tambahan Berhasil Dikirim</h2>
          <p className="mt-1 text-nc-gray">
            Laporan Anda telah diperbarui dan kasus verifikasi dibuka kembali untuk ditinjau oleh petugas.
          </p>
        </Card>
      </MobileShell>
    );
  }

  return (
    <MobileShell title="Unggah Bukti Tambahan">
      <div className="space-y-5 pb-16 text-left">
        <div className="flex items-center gap-2">
          <Link
            href={`/app/reports/${reportId}`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-nc-surface border border-nc-border text-nc-navy hover:bg-nc-border/40"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-nc-navy">Kirim Bukti Tambahan</h1>
            <p className="text-[11px] text-nc-gray">Laporan #{reportId}</p>
          </div>
        </div>

        {report?.verificationCase?.requestedEvidence && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <span className="font-bold">Rincian yang Diminta Petugas:</span>
            <p className="mt-1">{report.verificationCase.requestedEvidence}</p>
          </div>
        )}

        {(error || actionError) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error || actionError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card className="p-5 border border-nc-border shadow-xs space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-nc-navy">
                Unggah Bukti Visual Tambahan <span className="text-red-500">*</span>
              </label>
              <FileUploader
                accept="image/*,video/*"
                multiple
                maxSize={10 * 1024 * 1024}
                onFilesSelected={(files) => setSelectedFiles(files)}
              />
            </div>

            <div>
              <label htmlFor="ev-notes" className="mb-1 block text-xs font-semibold text-nc-navy">
                Keterangan Tambahan
              </label>
              <Textarea
                id="ev-notes"
                rows={3}
                placeholder="Tuliskan keterangan mengenai foto atau lokasi terkini..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-nc-pink-500 text-white hover:bg-nc-pink-600"
              isLoading={isProcessing || isLoading}
            >
              <UploadCloud className="mr-1.5 h-4 w-4" /> Kirim Bukti Tambahan
            </Button>
          </Card>
        </form>
      </div>
    </MobileShell>
  );
}
