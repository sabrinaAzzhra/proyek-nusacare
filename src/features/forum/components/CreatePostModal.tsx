"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CreateForumPostDTO, ForumCategory } from "@/types/forum";
import { MessageSquarePlus, AlertTriangle } from "lucide-react";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateForumPostDTO) => Promise<unknown>;
  defaultIncidentId?: string;
  defaultIncidentTitle?: string;
}

export function CreatePostModal({
  isOpen,
  onClose,
  onSubmit,
  defaultIncidentId,
  defaultIncidentTitle,
}: CreatePostModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<ForumCategory>("DISKUSI_UMUM");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!title.trim()) {
      setValidationError("Judul postingan wajib diisi.");
      return;
    }
    if (title.trim().length < 5) {
      setValidationError("Judul minimal terdiri dari 5 karakter.");
      return;
    }
    if (!content.trim()) {
      setValidationError("Isi postingan tidak boleh kosong.");
      return;
    }
    if (content.trim().length < 10) {
      setValidationError("Isi postingan minimal terdiri dari 10 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        category,
        incidentId: defaultIncidentId,
        incidentTitle: defaultIncidentTitle,
      });
      setTitle("");
      setContent("");
      setCategory("DISKUSI_UMUM");
      onClose();
    } catch {
      // Error handled by hook toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Postingan Diskusi Komunitas"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Community notice */}
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-semibold">Diskusi Warga (Bukan Rilis Resmi)</p>
            <p className="mt-0.5 text-amber-700">
              Forum ini adalah wadah interaksi antar warga. Informasi yang dibagikan tidak otomatis menjadi fakta atau update resmi BNPB/BPBD/NusaCare.
            </p>
          </div>
        </div>

        {defaultIncidentTitle && (
          <div className="text-xs p-2.5 bg-blue-50 text-blue-800 rounded-lg font-medium">
            Terkait Insiden: <span className="font-bold">{defaultIncidentTitle}</span>
          </div>
        )}

        {validationError && (
          <div className="p-2.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-medium">
            {validationError}
          </div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="post-title" className="block text-xs font-bold text-nc-navy mb-1">
            Judul Postingan <span className="text-rose-500">*</span>
          </label>
          <Input
            id="post-title"
            placeholder="Contoh: Kondisi Jalur Evakuasi Desa Sukamaju..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            required
          />
        </div>

        {/* Category */}
        <div>
          <label htmlFor="post-category" className="block text-xs font-bold text-nc-navy mb-1">
            Kategori Topik <span className="text-rose-500">*</span>
          </label>
          <Select
            id="post-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ForumCategory)}
            disabled={isSubmitting}
            options={[
              { value: "DISKUSI_UMUM", label: "Diskusi Umum" },
              { value: "LAPORAN_WARGA", label: "Laporan Situasi Lapangan" },
              { value: "KESIAPSIAGAAN", label: "Kesiapsiagaan & Mitigasi" },
              { value: "EDUKASI", label: "Edukasi Kebencanaan" },
              { value: "PENGALAMAN", label: "Pengalaman & Testimoni" },
            ]}
          />
        </div>

        {/* Content */}
        <div>
          <label htmlFor="post-content" className="block text-xs font-bold text-nc-navy mb-1">
            Isi Postingan <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="post-content"
            rows={5}
            placeholder="Tuliskan informasi atau pertanyaan Anda secara sopan dan jelas..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isSubmitting}
            required
            className="w-full px-3 py-2 text-sm rounded-xl border border-nc-border focus:outline-none focus:ring-2 focus:ring-nc-primary/20 focus:border-nc-primary resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            className="flex items-center gap-1.5"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Kirim Postingan</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
