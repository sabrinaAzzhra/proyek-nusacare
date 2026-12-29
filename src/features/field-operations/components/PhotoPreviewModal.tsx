"use client";

import React from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ExternalLink } from "lucide-react";

interface PhotoPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  photoUrl: string | null;
  caption?: string;
}

export function PhotoPreviewModal({
  isOpen,
  onClose,
  photoUrl,
  caption,
}: PhotoPreviewModalProps) {
  if (!photoUrl) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pratinjau Bukti Foto Lapangan"
      description={caption || "Dokumentasi visual dari lokasi penugasan"}
      maxWidth="lg"
    >
      <div className="space-y-3 pt-1">
        <div className="overflow-hidden rounded-xl bg-slate-950 flex items-center justify-center max-h-[70vh]">
          <img
            src={photoUrl}
            alt={caption || "Bukti Lapangan"}
            className="w-full h-auto max-h-[65vh] object-contain"
          />
        </div>

        {caption && (
          <div className="p-3 bg-nc-surface rounded-lg border border-nc-border text-xs text-nc-navy font-medium">
            <span className="text-nc-gray font-normal">Keterangan:</span> {caption}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-nc-border">
          <Button variant="outline" size="sm" onClick={onClose}>
            Tutup
          </Button>
          <a
            href={photoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-nc-pink-500 hover:bg-nc-pink-600 text-white transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Buka Ukuran Penuh
          </a>
        </div>
      </div>
    </Modal>
  );
}
