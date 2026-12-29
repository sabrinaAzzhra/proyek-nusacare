"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { DisasterType, ReportImpact } from "@/types/reports";
import { useCreateReport } from "../hooks/useReports";
import { getStoredAccessToken } from "@/lib/api/client";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { FileUploader } from "@/components/ui/FileUploader";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { UnsavedChangesModal } from "@/components/ui/UnsavedChangesModal";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Info,
  Trash2,
  Layers,
  Clock,
  MapPin,
  FileText,
  Send,
  Camera,
  ShieldCheck,
} from "lucide-react";

const DISASTER_TYPES: { value: DisasterType; label: string }[] = [
  { value: "Banjir", label: "Banjir" },
  { value: "Gempa Bumi", label: "Gempa Bumi" },
  { value: "Tanah Longsor", label: "Tanah Longsor" },
  { value: "Kebakaran Hutan", label: "Kebakaran Hutan / Lahan" },
  { value: "Erupsi Gunung Api", label: "Erupsi Gunung Api" },
  { value: "Cuaca Ekstrim", label: "Cuaca Ekstrim / Angin Kencang" },
  { value: "Tsunami", label: "Tsunami" },
  { value: "Gelombang Pasang", label: "Gelombang Pasang / Rob" },
  { value: "Kekeringan", label: "Kekeringan" },
  { value: "Lainnya", label: "Lainnya" },
];

const STANDARD_IMPACTS: ReportImpact[] = [
  "Rumah rusak",
  "Rumah hancur",
  "Jalan rusak",
  "Jembatan rusak",
  "Fasilitas umum rusak",
  "Listrik terganggu",
  "Komunikasi terganggu",
  "Kendaraan rusak",
  "Lahan pertanian rusak",
  "Lainnya",
];

const FORM_STEPS = [
  { id: "info", title: "Informasi" },
  { id: "impact", title: "Dampak" },
  { id: "media", title: "Bukti Visual" },
  { id: "preview", title: "Pratinjau" },
];

function formatIndonesianPreviewTime(raw: string): string {
  if (!raw) return "-";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return (
    d.toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface ReportFormProps {
  /** Whether the centered modal is open. Defaults to true when rendered directly. */
  isOpen?: boolean;
  /** Called when the user closes or cancels the modal. */
  onClose?: () => void;
  /** Called right after a report is successfully submitted. */
  onSuccess?: (reportId: string) => void;
}

export function ReportForm({ isOpen = true, onClose, onSuccess }: ReportFormProps = {}) {
  const router = useRouter();
  const { submitReport, isSubmitting, error } = useCreateReport();

  const [currentStep, setCurrentStep] = useState(0);
  const [submittedReportId, setSubmittedReportId] = useState<string | null>(null);

  // Form Fields strictly per locked specification
  const [disasterType, setDisasterType] = useState<DisasterType>("Banjir");
  const [occurredAt, setOccurredAt] = useState<string>(
    new Date().toISOString().slice(0, 16)
  );
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [selectedImpacts, setSelectedImpacts] = useState<ReportImpact[]>([]);
  const [mediaUrls, setMediaUrls] = useState<
    { fileName: string; fileSize: number; mimeType: string; mediaUrl: string }[]
  >([]);

  // Validation state
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const bodyRef = useRef<HTMLDivElement>(null);

  // Unsaved changes & safe non-sensitive draft protection
  const {
    isDirty,
    setIsDirty,
    resetDirty,
    showLeavePrompt,
    proceedWithAction,
    confirmLeave,
    cancelLeave,
    saveDraft,
    loadDraft,
    clearDraft,
  } = useUnsavedChanges<{
    disasterType: DisasterType;
    occurredAt: string;
    address: string;
    description: string;
    selectedImpacts: ReportImpact[];
  }>({
    draftKey: "report_creation",
  });

  const revokeMediaUrls = useCallback(
    (items: Array<{ mediaUrl: string }>) => {
      items.forEach((m) => {
        if (
          m.mediaUrl &&
          m.mediaUrl.startsWith("blob:") &&
          typeof URL.revokeObjectURL === "function"
        ) {
          try {
            URL.revokeObjectURL(m.mediaUrl);
          } catch {
            // Ignore in unsupported environments
          }
        }
      });
    },
    []
  );

  const resetFormState = useCallback(() => {
    setCurrentStep(0);
    setSubmittedReportId(null);
    setDisasterType("Banjir");
    setOccurredAt(new Date().toISOString().slice(0, 16));
    setAddress("");
    setDescription("");
    setSelectedImpacts([]);
    setFieldErrors({});
    setMediaUrls((prev) => {
      revokeMediaUrls(prev);
      return [];
    });
    resetDirty();
  }, [resetDirty, revokeMediaUrls]);

  // Restore non-sensitive draft when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (submittedReportId) {
      resetFormState();
      return;
    }
    const saved = loadDraft();
    if (saved) {
      if (saved.disasterType) setDisasterType(saved.disasterType);
      if (saved.occurredAt) setOccurredAt(saved.occurredAt);
      if (saved.address) setAddress(saved.address);
      if (saved.description) setDescription(saved.description);
      if (saved.selectedImpacts) setSelectedImpacts(saved.selectedImpacts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, loadDraft]);

  // Sync dirty state & auto-save draft
  useEffect(() => {
    if (!isOpen || submittedReportId) {
      setIsDirty(false);
      return;
    }
    const dirty = Boolean(
      address.trim() ||
        description.trim() ||
        selectedImpacts.length > 0 ||
        mediaUrls.length > 0
    );
    setIsDirty(dirty);
    if (dirty) {
      saveDraft({
        disasterType,
        occurredAt,
        address,
        description,
        selectedImpacts,
      });
    }
  }, [
    isOpen,
    address,
    description,
    selectedImpacts,
    mediaUrls,
    disasterType,
    occurredAt,
    submittedReportId,
    setIsDirty,
    saveDraft,
  ]);

  const toggleImpact = (impact: ReportImpact) => {
    setSelectedImpacts((prev) =>
      prev.includes(impact) ? prev.filter((i) => i !== impact) : [...prev, impact]
    );
    setFieldErrors((prev) => {
      if (!prev.impacts) return prev;
      const next = { ...prev };
      delete next.impacts;
      return next;
    });
  };

  const mediaUrlsRef = useRef<Array<{ mediaUrl: string }>>([]);
  useEffect(() => {
    mediaUrlsRef.current = mediaUrls;
  }, [mediaUrls]);

  // Clean up Object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      revokeMediaUrls(mediaUrlsRef.current);
    };
  }, [revokeMediaUrls]);

  const scrollBodyTop = () => {
    if (typeof bodyRef.current?.scrollTo === "function") {
      bodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    revokeMediaUrls(mediaUrls);
    const token = getStoredAccessToken();

    if (
      typeof FormData !== "undefined" &&
      process.env.NODE_ENV !== "test" &&
      token
    ) {
      const uploaded: {
        fileName: string;
        fileSize: number;
        mimeType: string;
        mediaUrl: string;
      }[] = [];

      for (const f of files) {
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
            uploaded.push({
              fileName: payload.data.fileName || f.name,
              fileSize: payload.data.fileSize || f.size,
              mimeType: payload.data.mimeType || f.type || "image/jpeg",
              mediaUrl: payload.data.url,
            });
            continue;
          }
        } catch {
          // Fallback below if upload unreachable
        }
        uploaded.push({
          fileName: f.name,
          fileSize: f.size,
          mimeType: f.type || "image/jpeg",
          mediaUrl:
            typeof URL.createObjectURL === "function" ? URL.createObjectURL(f) : "",
        });
      }
      setMediaUrls(uploaded);
    } else {
      const urls = files.map((f) => ({
        fileName: f.name,
        fileSize: f.size,
        mimeType: f.type || "image/jpeg",
        mediaUrl: typeof URL.createObjectURL === "function" ? URL.createObjectURL(f) : "",
      }));
      setMediaUrls(urls);
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.media;
      return next;
    });
  };

  const handleRemoveMedia = (index: number) => {
    setMediaUrls((prev) => {
      const removed = prev[index];
      if (removed) revokeMediaUrls([removed]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const validateStep = (stepIdx: number): boolean => {
    const errs: Record<string, string> = {};

    if (stepIdx === 0) {
      if (!disasterType) errs.disasterType = "Pilih jenis bencana.";
      if (!occurredAt) errs.occurredAt = "Tentukan perkiraan waktu kejadian.";
      if (!address.trim()) {
        errs.address = "Deskripsi alamat / lokasi bencana wajib diisi.";
      } else if (address.trim().length < 8) {
        errs.address =
          "Mohon berikan deskripsi alamat yang lebih lengkap (nama jalan/desa/kecamatan).";
      }
      if (!description.trim()) {
        errs.description = "Deskripsi kejadian bencana wajib diisi.";
      }
    }

    if (stepIdx === 1) {
      if (selectedImpacts.length === 0) {
        errs.impacts = "Pilih minimal satu dampak yang Anda lihat di lokasi kejadian.";
      }
    }

    if (stepIdx === 2) {
      if (mediaUrls.length === 0) {
        errs.media = "Wajib mengunggah minimal satu foto bukti kejadian bencana.";
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, FORM_STEPS.length - 1));
      scrollBodyTop();
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    scrollBodyTop();
  };

  const handleSubmit = async () => {
    if (!validateStep(0) || !validateStep(1) || !validateStep(2)) return;

    try {
      const result = await submitReport({
        disasterType,
        occurredAt: new Date(occurredAt).toISOString(),
        address: address.trim(),
        description: description.trim(),
        impacts: selectedImpacts,
        mediaFiles: mediaUrls,
      });
      clearDraft();
      resetDirty();
      setSubmittedReportId(result.id);
      onSuccess?.(result.id);
      scrollBodyTop();
    } catch {
      // Error handled by hook
    }
  };

  const closeImmediately = useCallback(() => {
    if (onClose) {
      onClose();
    } else {
      router.push("/app/reports");
    }
  }, [onClose, router]);

  const handleRequestClose = useCallback(() => {
    if (isSubmitting) return;
    if (submittedReportId) {
      resetFormState();
      closeImmediately();
      return;
    }
    proceedWithAction(() => {
      closeImmediately();
    });
  }, [isSubmitting, submittedReportId, resetFormState, closeImmediately, proceedWithAction]);

  const handleConfirmLeave = () => {
    clearDraft();
    resetFormState();
    confirmLeave();
  };

  const stepperHeader = !submittedReportId ? (
    <nav aria-label="Tahapan Pengisian Laporan">
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-50/85 p-1.5">
        {FORM_STEPS.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!isDone}
                onClick={() => {
                  if (isDone) {
                    setCurrentStep(idx);
                    scrollBodyTop();
                  }
                }}
                className={`flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-all ${
                  isCurrent
                    ? "bg-white shadow-xs border border-nc-pink-200/80 cursor-default"
                    : isDone
                    ? "hover:bg-white/80 cursor-pointer"
                    : "cursor-default opacity-70"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                    isCurrent
                      ? "bg-gradient-to-br from-nc-pink-500 to-purple-500 text-white shadow-xs shadow-pink-500/25"
                      : isDone
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-200/80 text-slate-500"
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                </span>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-wide text-slate-400">
                    Langkah {idx + 1}
                  </span>
                  <span
                    className={`block truncate text-[11px] font-bold ${
                      isCurrent || isDone ? "text-nc-navy" : "text-slate-500"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  ) : undefined;

  const modalFooter = submittedReportId ? (
    <div className="flex gap-2.5">
      <Button
        type="button"
        variant="outline"
        size="md"
        className="flex-1 rounded-xl font-bold text-xs border-slate-200 text-nc-navy hover:bg-slate-50"
        onClick={() => {
          resetFormState();
          closeImmediately();
        }}
      >
        Daftar Laporan
      </Button>
      <Button
        type="button"
        variant="primary"
        size="md"
        className="flex-1 rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 font-bold text-xs text-white shadow-md shadow-pink-500/25 transition-all hover:opacity-95"
        onClick={() => {
          const targetId = submittedReportId;
          resetFormState();
          onClose?.();
          router.push(`/app/reports/${targetId}`);
        }}
        rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
      >
        Lihat Status Laporan
      </Button>
    </div>
  ) : (
    <div className="flex gap-2.5">
      {currentStep === 0 ? (
        <Button
          type="button"
          variant="outline"
          size="md"
          className="flex-1 rounded-xl font-bold text-xs border-slate-200 text-nc-navy hover:bg-slate-50"
          onClick={handleRequestClose}
          disabled={isSubmitting}
        >
          Batal
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="md"
          className="flex-1 rounded-xl font-bold text-xs border-slate-200 text-nc-navy hover:bg-slate-50"
          onClick={handleBack}
          disabled={isSubmitting}
          leftIcon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Kembali
        </Button>
      )}

      {currentStep === 0 && (
        <Button
          type="button"
          variant="primary"
          size="md"
          aria-label="Lanjut ke Dampak"
          className="flex-1 rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 font-bold text-xs text-white shadow-md shadow-pink-500/25 transition-all hover:opacity-95"
          onClick={handleNext}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Lanjutkan
        </Button>
      )}

      {currentStep === 1 && (
        <Button
          type="button"
          variant="primary"
          size="md"
          aria-label="Lanjut ke Unggah Bukti"
          className="flex-1 rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 font-bold text-xs text-white shadow-md shadow-pink-500/25 transition-all hover:opacity-95"
          onClick={handleNext}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Lanjutkan
        </Button>
      )}

      {currentStep === 2 && (
        <Button
          type="button"
          variant="primary"
          size="md"
          aria-label="Pratinjau Laporan"
          className="flex-1 rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 font-bold text-xs text-white shadow-md shadow-pink-500/25 transition-all hover:opacity-95"
          onClick={handleNext}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Lanjutkan
        </Button>
      )}

      {currentStep === 3 && (
        <Button
          type="button"
          variant="primary"
          size="md"
          aria-label="Kirim Laporan Bencana"
          className="flex-1 rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 font-bold text-xs text-white shadow-md shadow-pink-500/25 transition-all hover:opacity-95"
          onClick={handleSubmit}
          isLoading={isSubmitting}
          leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Kirim Laporan
        </Button>
      )}
    </div>
  );

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleRequestClose}
        closeOnBackdropClick={!isDirty || Boolean(submittedReportId)}
        title="Laporkan Kejadian Bencana"
        description="Sampaikan informasi kejadian bencana yang Anda saksikan agar dapat ditinjau oleh petugas NusaCare."
        headerExtra={stepperHeader}
        footer={modalFooter}
        size="lg"
        containerClassName="p-0 sm:p-6"
        className="sm:max-w-[600px] sm:max-h-[88dvh] sm:rounded-[22px] max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:rounded-none max-sm:border-0 p-4 sm:p-6"
      >
        <div ref={bodyRef} className="space-y-3.5 text-left py-0.5">
          {submittedReportId ? (
            <div className="py-6 text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <Badge variant="purple" size="md">
                  {submittedReportId}
                </Badge>
                <h2 className="text-lg font-bold tracking-tight text-nc-navy">
                  Laporan Berhasil Dikirim
                </h2>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs text-nc-navy space-y-1 max-w-md mx-auto">
                <p className="font-semibold">
                  Laporan berhasil dikirim dan sedang melalui proses screening.
                </p>
                <p className="text-[11.5px] text-slate-600 leading-relaxed">
                  Sistem NusaCare akan melakukan pemeriksaan awal sebelum laporan diteruskan kepada petugas verifikasi.
                </p>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 shadow-xs"
                >
                  <AlertCircle
                    className="h-4 w-4 shrink-0 text-red-600 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* STEP 1: INFORMASI BENCANA */}
              {currentStep === 0 && (
                <div className="space-y-3.5">
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-xs sm:text-sm font-bold text-nc-navy">
                      Langkah 1: Informasi Bencana
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Lengkapi informasi dasar jenis bencana, waktu, lokasi, dan kronologi singkat.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="report-disaster-type"
                        className="flex items-center gap-1.5 text-xs font-bold text-nc-navy"
                      >
                        <Layers className="h-3.5 w-3.5 text-nc-pink-500" aria-hidden="true" />
                        <span>
                          Jenis Bencana{" "}
                          <span className="text-red-500" aria-hidden="true">
                            *
                          </span>
                        </span>
                      </label>
                      <Select
                        id="report-disaster-type"
                        options={DISASTER_TYPES}
                        value={disasterType}
                        onChange={(e) => setDisasterType(e.target.value as DisasterType)}
                        error={fieldErrors.disasterType}
                        className="h-10 text-xs rounded-xl shadow-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="report-time"
                        className="flex items-center gap-1.5 text-xs font-bold text-nc-navy"
                      >
                        <Clock className="h-3.5 w-3.5 text-nc-pink-500" aria-hidden="true" />
                        <span>
                          Perkiraan Waktu Kejadian{" "}
                          <span className="text-red-500" aria-hidden="true">
                            *
                          </span>
                        </span>
                      </label>
                      <Input
                        id="report-time"
                        type="datetime-local"
                        value={occurredAt}
                        onChange={(e) => setOccurredAt(e.target.value)}
                        required
                        error={fieldErrors.occurredAt}
                        className="h-10 text-xs rounded-xl shadow-xs"
                      />
                      <p className="text-[11px] text-slate-500">
                        Waktu terbaca: {formatIndonesianPreviewTime(occurredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="report-address"
                      className="flex items-center gap-1.5 text-xs font-bold text-nc-navy"
                    >
                      <MapPin className="h-3.5 w-3.5 text-nc-pink-500" aria-hidden="true" />
                      <span>
                        Deskripsi Alamat / Lokasi Kejadian{" "}
                        <span className="text-red-500" aria-hidden="true">
                          *
                        </span>
                      </span>
                    </label>
                    <Textarea
                      id="report-address"
                      rows={2}
                      placeholder="Contoh: Jl. Ahmad Yani No. 12, Desa Dayeuhkolot, Kec. Dayeuhkolot, Kabupaten Bandung, Jawa Barat (Dekat jembatan Citarum)"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                      error={fieldErrors.address}
                      helperText="Tuliskan nama jalan, desa/kelurahan, kecamatan, dan kabupaten/kota secara jelas."
                      className="rounded-xl text-xs px-3 py-2 shadow-xs focus-visible:border-nc-pink-500 focus-visible:ring-nc-pink-500/30"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="report-desc"
                      className="flex items-center gap-1.5 text-xs font-bold text-nc-navy"
                    >
                      <FileText className="h-3.5 w-3.5 text-nc-pink-500" aria-hidden="true" />
                      <span>
                        Deskripsi Kejadian{" "}
                        <span className="text-red-500" aria-hidden="true">
                          *
                        </span>
                      </span>
                    </label>
                    <Textarea
                      id="report-desc"
                      rows={3}
                      placeholder="Jelaskan secara singkat apa yang sedang terjadi di lokasi (misal: ketinggian air, arus air, kondisi cuaca)..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                      error={fieldErrors.description}
                      className="rounded-xl text-xs px-3 py-2 shadow-xs focus-visible:border-nc-pink-500 focus-visible:ring-nc-pink-500/30"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: DAMPAK TERLIHAT */}
              {currentStep === 1 && (
                <div className="space-y-3.5">
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-xs sm:text-sm font-bold text-nc-navy">
                      Langkah 2: Dampak yang Terlihat
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pilih satu atau lebih dampak fisik yang terlihat di lokasi kejadian.
                    </p>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-[11.5px] text-slate-700 flex items-start gap-2.5">
                    <Info
                      className="h-4 w-4 text-nc-blue-500 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold text-nc-navy">Pemberitahuan Pelapor</p>
                      <p className="mt-0.5 text-slate-600 leading-relaxed">
                        Pilih dampak fisik atau gangguan yang Anda saksikan langsung. Anda{" "}
                        <strong>tidak perlu</strong> mengisi data selain yang terlihat di lokasi pada tahap ini.
                      </p>
                    </div>
                  </div>

                  <div>
                    <p
                      id="impacts-group-label"
                      className="mb-2 text-xs font-bold text-nc-navy"
                    >
                      Pilih satu atau beberapa dampak di bawah ini:{" "}
                      <span className="text-red-500" aria-hidden="true">
                        *
                      </span>
                    </p>
                    <div
                      role="group"
                      aria-labelledby="impacts-group-label"
                      aria-describedby={fieldErrors.impacts ? "impacts-error" : undefined}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                    >
                      {STANDARD_IMPACTS.map((impact) => {
                        const isSelected = selectedImpacts.includes(impact);
                        return (
                          <button
                            key={impact}
                            type="button"
                            onClick={() => toggleImpact(impact)}
                            aria-pressed={isSelected}
                            className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-pink-500 ${
                              isSelected
                                ? "border-nc-pink-500 bg-pink-50/60 text-nc-pink-700 font-semibold shadow-2xs"
                                : "border-slate-200 bg-white text-nc-navy hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            <span>{impact}</span>
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] transition-colors ${
                                isSelected
                                  ? "border-nc-pink-500 bg-nc-pink-500 text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                              aria-hidden="true"
                            >
                              {isSelected ? "✓" : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {fieldErrors.impacts && (
                      <p
                        id="impacts-error"
                        role="alert"
                        className="mt-2 text-xs font-medium text-red-600"
                      >
                        {fieldErrors.impacts}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: BUKTI VISUAL */}
              {currentStep === 2 && (
                <div className="space-y-3.5">
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-xs sm:text-sm font-bold text-nc-navy flex items-center gap-1.5">
                      <Camera className="h-4 w-4 text-nc-pink-500" aria-hidden="true" />
                      <span>Langkah 3: Unggah Bukti Foto / Video</span>
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Lampirkan foto atau video kondisi lapangan untuk mempercepat verifikasi petugas.
                    </p>
                  </div>

                  <FileUploader
                    label="Foto / Video Bukti Kejadian *"
                    accept="image/*,video/*"
                    multiple
                    maxSize={10 * 1024 * 1024}
                    showThumbnailPreview={false}
                    onFilesSelected={handleFilesSelected}
                    error={fieldErrors.media}
                    helperText="Format yang didukung: JPG, PNG, WEBP, atau MP4. Ukuran maksimal 10 MB per berkas."
                  />

                  {mediaUrls.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-nc-navy">
                        Berkas Terpilih ({mediaUrls.length}):
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {mediaUrls.map((m, idx) => (
                          <div
                            key={`${m.fileName}-${idx}`}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white flex flex-col shadow-2xs"
                          >
                            {m.mimeType.startsWith("image") ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={m.mediaUrl}
                                alt={m.fileName}
                                loading="lazy"
                                decoding="async"
                                className="h-28 w-full object-cover bg-slate-100"
                              />
                            ) : (
                              <div className="flex h-28 w-full items-center justify-center bg-slate-100 text-xs text-nc-navy px-3 text-center">
                                Video: {m.fileName}
                              </div>
                            )}
                            <div className="px-3 py-2 flex items-center justify-between gap-2 border-t border-slate-100 text-xs">
                              <div className="min-w-0">
                                <p
                                  className="truncate font-semibold text-nc-navy text-[11.5px]"
                                  title={m.fileName}
                                >
                                  {m.fileName}
                                </p>
                                {m.fileSize > 0 && (
                                  <p className="text-[10.5px] text-slate-500 tabular-nums">
                                    {formatFileSize(m.fileSize)}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveMedia(idx)}
                                aria-label={`Hapus berkas ${m.fileName}`}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 transition-colors shrink-0"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Hapus
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: PRATINJAU & KONFIRMASI */}
              {currentStep === 3 && (
                <div className="space-y-3.5">
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-xs sm:text-sm font-bold text-nc-navy flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-nc-pink-500" aria-hidden="true" />
                      <span>Langkah 4: Pratinjau & Konfirmasi</span>
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Periksa kembali seluruh data sebelum laporan dikirimkan kepada petugas.
                    </p>
                  </div>

                  <div className="divide-y divide-slate-200/75 rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 text-xs">
                    <div className="py-3 flex items-start justify-between gap-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                        <div>
                          <span className="text-[11px] text-slate-500 block">
                            Jenis Bencana
                          </span>
                          <p className="font-bold text-nc-navy mt-0.5">{disasterType}</p>
                        </div>
                        <div>
                          <span className="text-[11px] text-slate-500 block">
                            Waktu Kejadian
                          </span>
                          <p className="font-semibold text-nc-navy mt-0.5">
                            {formatIndonesianPreviewTime(occurredAt)}
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[11px] text-slate-500 block">
                            Lokasi Kejadian
                          </span>
                          <p className="font-medium text-nc-navy mt-0.5">{address}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[11px] text-slate-500 block">
                            Deskripsi Kejadian
                          </span>
                          <p className="text-slate-700 mt-0.5 leading-relaxed whitespace-pre-line">
                            {description}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentStep(0);
                          scrollBodyTop();
                        }}
                        className="text-xs font-semibold text-nc-blue-600 hover:underline shrink-0"
                      >
                        Ubah
                      </button>
                    </div>

                    <div className="py-3 flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] text-slate-500 block">
                          Dampak Terlihat ({selectedImpacts.length})
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {selectedImpacts.map((imp) => (
                            <Badge key={imp} variant="neutral" size="sm">
                              {imp}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentStep(1);
                          scrollBodyTop();
                        }}
                        className="text-xs font-semibold text-nc-blue-600 hover:underline shrink-0"
                      >
                        Ubah
                      </button>
                    </div>

                    <div className="py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] text-slate-500 block">
                          Bukti Visual ({mediaUrls.length} Berkas)
                        </span>
                        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                          {mediaUrls.map((m, idx) => (
                            <div
                              key={idx}
                              className="h-14 w-18 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white"
                            >
                              {m.mimeType.startsWith("image") ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={m.mediaUrl}
                                  alt={m.fileName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-slate-500 px-1 text-center">
                                  Video
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentStep(2);
                          scrollBodyTop();
                        }}
                        className="text-xs font-semibold text-nc-blue-600 hover:underline shrink-0"
                      >
                        Ubah
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-200/90 bg-amber-50/70 p-3 text-[11.5px] text-amber-900">
                    <p className="font-bold">Konfirmasi Pelapor:</p>
                    <p className="mt-0.5 leading-relaxed">
                      Informasi laporan berdasarkan kondisi yang diketahui/dilihat pelapor. Laporan Anda akan diperiksa kelengkapannya sebelum ditindaklanjuti oleh petugas.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesModal
        isOpen={showLeavePrompt}
        onStay={cancelLeave}
        onLeave={handleConfirmLeave}
        description="Laporan yang sedang Anda tulis belum dikirim. Jika ditutup sekarang, perubahan yang belum dikirim akan dihapus."
      />
    </>
  );
}

export function CreateReportModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (reportId: string) => void;
}) {
  return <ReportForm isOpen={isOpen} onClose={onClose} onSuccess={onSuccess} />;
}
