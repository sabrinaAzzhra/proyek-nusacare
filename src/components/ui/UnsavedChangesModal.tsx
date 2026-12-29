"use client";

import React from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { AlertTriangle } from "lucide-react";

export interface UnsavedChangesModalProps {
  isOpen: boolean;
  onStay: () => void;
  onLeave: () => void;
  title?: string;
  description?: string;
}

export function UnsavedChangesModal({
  isOpen,
  onStay,
  onLeave,
  title = "Perubahan Belum Disimpan",
  description = "Formulir ini memiliki data atau perubahan yang belum dikirim. Jika Anda meninggalkan halaman ini sekarang, masukan Anda dapat hilang.",
}: UnsavedChangesModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onStay}
      title={title}
      size="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{description}</p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onLeave}
            className="text-nc-gray hover:text-nc-navy border-nc-border"
          >
            Tinggalkan Halaman
          </Button>
          <Button
            type="button"
            onClick={onStay}
            className="bg-nc-pink-500 text-white hover:bg-nc-pink-600 focus-visible:ring-nc-pink-500"
          >
            Lanjut Mengisi
          </Button>
        </div>
      </div>
    </Modal>
  );
}
