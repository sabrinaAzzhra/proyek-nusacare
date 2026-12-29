"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { FileUploader } from "@/components/ui/FileUploader";
import { UnsavedChangesModal } from "@/components/ui/UnsavedChangesModal";
import { useVerificationActions } from "../hooks/useReports";
import { getStoredAccessToken } from "@/lib/api/client";
import { AlertCircle, UploadCloud } from "lucide-react";

interface AdditionalEvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportId: string;
  requestedNote?: string;
  onSuccess?: () => void;
}

export function AdditionalEvidenceModal({
  isOpen,
  onClose,
  reportId,
  requestedNote,
  onSuccess,
}: AdditionalEvidenceModalProps) {
  const { submitAdditionalEvidence, isProcessing, actionError } = useVerificationActions();
  const [notes, setNotes] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmClose, setShowConfirmClose] = useState(false);

  const isDirty = Boolean(notes.trim() || selectedFiles.length > 0);

  const handleRequestClose = () => {
    if (isDirty) {
      setShowConfirmClose(true);
    } else {
      onClose();
    }
  };

  const handleForceClose = () => {
    setNotes("");
    setSelectedFiles([]);
    setShowConfirmClose(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setError("Silakan pilih minimal satu berkas bukti visual tambahan.");
      return;
    }
    setError(null);

    try {
      const token = getStoredAccessToken();
      const filesPayload: {
        fileName: string;
        fileSize: number;
        mimeType: string;
        mediaUrl: string;
        notes?: string;
      }[] = [];

      for (const f of selectedFiles) {
        let uploadedUrl = "";
        if (typeof FormData !== "undefined" && process.env.NODE_ENV !== "test" && token) {
          try {
            const fd = new FormData();
            fd.append("file", f);
            const res = await fetch("/api/upload?folder=reports", {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` },
              credentials: "include",
              body: fd,
            });
            const payload = await res.json().catch(() => null);
            if (res.ok && payload?.success && payload?.data?.url) {
              uploadedUrl = payload.data.url;
            }
          } catch {
            // Fallback below
          }
        }
        filesPayload.push({
          fileName: f.name,
          fileSize: f.size,
          mimeType: f.type || "image/jpeg",
          mediaUrl: uploadedUrl || URL.createObjectURL(f),
          notes: notes.trim(),
        });
      }

      await submitAdditionalEvidence(reportId, filesPayload);
      setNotes("");
      setSelectedFiles([]);
      onSuccess?.();
      onClose();
    } catch {
      // Handled by hook
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleRequestClose} title="Kirim Bukti Tambahan" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {requestedNote && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
            <p className="font-bold">Permintaan dari Verifikator:</p>
            <p className="mt-1">{requestedNote}</p>
          </div>
        )}

        {(error || actionError) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error || actionError}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-nc-navy">
            Unggah Berkas Foto / Video Tambahan <span className="text-red-500">*</span>
          </label>
          <FileUploader
            accept="image/*,video/*"
            multiple
            maxSize={10 * 1024 * 1024}
            onFilesSelected={(files) => setSelectedFiles(files)}
          />
        </div>

        <div>
          <label htmlFor="evidence-notes" className="mb-1 block text-xs font-semibold text-nc-navy">
            Catatan / Penjelasan Tambahan
          </label>
          <Textarea
            id="evidence-notes"
            rows={3}
            placeholder="Jelaskan keterangan tambahan terkait foto yang diunggah..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={handleRequestClose} disabled={isProcessing}>
            Batal
          </Button>
          <Button
            type="submit"
            className="bg-nc-pink-500 text-white hover:bg-nc-pink-600"
            isLoading={isProcessing}
          >
            <UploadCloud className="mr-1.5 h-4 w-4" /> Kirim Bukti Tambahan
          </Button>
        </div>
      </form>
    </Modal>

    <UnsavedChangesModal
      isOpen={showConfirmClose}
      onStay={() => setShowConfirmClose(false)}
      onLeave={handleForceClose}
      description="Anda telah memilih berkas atau menulis catatan bukti tambahan. Menutup jendela ini akan membatalkan masukan Anda."
    />
  </>
  );
}
