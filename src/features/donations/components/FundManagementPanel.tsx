"use client";

import React, { useState, useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useFundManagement } from "../hooks/useDonations";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  Wallet,
  PieChart,
  ArrowUpRight,
  Receipt,
  PlusCircle,
  AlertCircle,
  UserCheck,
  Camera,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
} from "lucide-react";

interface FundManagementPanelProps {
  campaignId: string;
  hasPermission?: boolean;
}

const ALLOCATION_CATEGORIES = [
  "Logistik & Sembako",
  "Pelayanan Medis",
  "Dapur Umum",
  "Evakuasi & Transportasi",
  "Pembangunan Shelter",
  "Peralatan & Sanitasi",
  "Operasional Lapangan",
];

export function FundManagementPanel({
  campaignId,
  hasPermission = true,
}: FundManagementPanelProps) {
  const { user } = useAuth();
  const {
    summary,
    allocations,
    usages,
    isLoading,
    error: loadError,
    allocateFunds,
    recordUsage,
  } = useFundManagement(campaignId);

  const [activeTab, setActiveTab] = useState<"ALLOCATION" | "USAGE">("ALLOCATION");
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [showUsageModal, setShowUsageModal] = useState(false);

  // Form states
  const [allocCategory, setAllocCategory] = useState(ALLOCATION_CATEGORIES[0]);
  const [allocAmount, setAllocAmount] = useState("");
  const [allocDesc, setAllocDesc] = useState("");
  const [allocError, setAllocError] = useState<string | null>(null);
  const [isSubmittingAlloc, setIsSubmittingAlloc] = useState(false);

  const [usageAllocId, setUsageAllocId] = useState("");
  const [usageCategory, setUsageCategory] = useState(ALLOCATION_CATEGORIES[0]);
  const [usageAmount, setUsageAmount] = useState("");
  const [usageDesc, setUsageDesc] = useState("");
  const [usageReceipt, setUsageReceipt] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [usageError, setUsageError] = useState<string | null>(null);
  const [isSubmittingUsage, setIsSubmittingUsage] = useState(false);
  const [receiptPhotoPreview, setReceiptPhotoPreview] = useState<{ url: string; title: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUsageError("Berkas struk belanja harus berupa format gambar (JPG, PNG, atau WebP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUsageError("Ukuran foto struk belanja maksimal 5MB");
      return;
    }

    setUsageError(null);
    setReceiptFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUsageReceipt(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveReceiptPhoto = () => {
    setUsageReceipt("");
    setReceiptFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCloseUsageModal = () => {
    setShowUsageModal(false);
    setUsageAmount("");
    setUsageDesc("");
    setUsageReceipt("");
    setReceiptFileName("");
    setUsageError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCreateAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseInt(allocAmount.replace(/\D/g, ""), 10);
    if (!amountNum || amountNum <= 0) {
      setAllocError("Jumlah alokasi harus lebih dari Rp 0");
      return;
    }
    if (summary && amountNum > summary.availableAmount) {
      setAllocError(
        `Alokasi melebihi dana tersedia (Maksimal Rp ${summary.availableAmount.toLocaleString("id-ID")})`
      );
      return;
    }

    try {
      setIsSubmittingAlloc(true);
      setAllocError(null);
      await allocateFunds(
        {
          campaignId,
          category: allocCategory,
          allocatedAmount: amountNum,
          description: allocDesc.trim(),
        },
        {
          id: user?.id || "officer-1",
          name: user?.name || "Petugas Keuangan",
          role: user?.role || "OFFICER",
        }
      );
      setAllocAmount("");
      setAllocDesc("");
      setShowAllocModal(false);
    } catch (err: unknown) {
      setAllocError(err instanceof Error ? err.message : "Gagal menyimpan alokasi dana");
    } finally {
      setIsSubmittingAlloc(false);
    }
  };

  const handleRecordUsage = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseInt(usageAmount.replace(/\D/g, ""), 10);
    if (!amountNum || amountNum <= 0) {
      setUsageError("Jumlah pengeluaran harus lebih dari Rp 0");
      return;
    }
    if (summary && amountNum > summary.remainingAllocatedAmount) {
      setUsageError(
        `Penggunaan melebihi sisa dana yang dialokasikan (Maksimal Rp ${summary.remainingAllocatedAmount.toLocaleString("id-ID")})`
      );
      return;
    }

    try {
      setIsSubmittingUsage(true);
      setUsageError(null);
      await recordUsage(
        {
          campaignId,
          allocationId: usageAllocId || undefined,
          category: usageCategory,
          amount: amountNum,
          description: usageDesc.trim(),
          receiptUrl: usageReceipt.trim() || undefined,
          transactionDate: new Date().toISOString(),
        },
        {
          id: user?.id || "officer-1",
          name: user?.name || "Petugas Keuangan",
          role: user?.role || "OFFICER",
        }
      );
      setUsageAmount("");
      setUsageDesc("");
      setUsageReceipt("");
      setReceiptFileName("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setShowUsageModal(false);
    } catch (err: unknown) {
      setUsageError(err instanceof Error ? err.message : "Gagal mencatat pengeluaran");
    } finally {
      setIsSubmittingUsage(false);
    }
  };

  if (!hasPermission) {
    return (
      <Card className="p-6 text-center border-red-200 bg-red-50/40 text-xs text-red-700">
        <AlertCircle className="h-6 w-6 text-red-500 mx-auto mb-2" />
        <p className="font-bold text-sm">Akses Manajemen Dana Terbatas</p>
        <p className="mt-1">
          Hanya Petugas berwenang dengan hak akses keuangan kasus ini yang dapat mengelola alokasi dan pengeluaran dana.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4 text-left">
      {isLoading && (
        <div className="py-1 text-center text-[11px] text-nc-gray animate-pulse">
          Memperbarui data anggaran kasus...
        </div>
      )}
      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <Card className="p-3 border border-nc-border bg-white space-y-1">
          <span className="text-[10px] text-nc-gray font-semibold block flex items-center gap-1">
            <Wallet className="h-3 w-3 text-emerald-500" /> Total Donasi Masuk
          </span>
          <p className="text-base font-extrabold text-nc-navy">
            Rp {(summary?.collectedAmount || 0).toLocaleString("id-ID")}
          </p>
        </Card>

        <Card className="p-3 border border-nc-border bg-white space-y-1">
          <span className="text-[10px] text-nc-gray font-semibold block flex items-center gap-1">
            <PieChart className="h-3 w-3 text-nc-blue-500" /> Telah Dialokasikan
          </span>
          <p className="text-base font-extrabold text-nc-navy">
            Rp {(summary?.allocatedAmount || 0).toLocaleString("id-ID")}
          </p>
        </Card>

        <Card className="p-3 border border-emerald-200 bg-emerald-50/30 space-y-1">
          <span className="text-[10px] text-emerald-700 font-bold block flex items-center gap-1">
            <ArrowUpRight className="h-3 w-3 text-emerald-600" /> Siap Dialokasikan
          </span>
          <p className="text-base font-extrabold text-emerald-700">
            Rp {(summary?.availableAmount || 0).toLocaleString("id-ID")}
          </p>
        </Card>

        <Card className="p-3 border border-purple-200 bg-purple-50/30 space-y-1">
          <span className="text-[10px] text-purple-700 font-bold block flex items-center gap-1">
            <Receipt className="h-3 w-3 text-purple-600" /> Total Digunakan
          </span>
          <p className="text-base font-extrabold text-purple-700">
            Rp {(summary?.usedAmount || 0).toLocaleString("id-ID")}
          </p>
        </Card>
      </div>

      {loadError && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          {loadError}
        </div>
      )}

      {/* Tabs and Action Buttons */}
      <div className="flex items-center justify-between border-b border-nc-border pb-2 pt-1">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("ALLOCATION")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === "ALLOCATION"
                ? "bg-nc-pink-500 text-white"
                : "bg-nc-surface text-nc-gray hover:text-nc-navy"
            }`}
          >
            Alokasi Dana ({allocations.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("USAGE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === "USAGE"
                ? "bg-nc-pink-500 text-white"
                : "bg-nc-surface text-nc-gray hover:text-nc-navy"
            }`}
          >
            Penggunaan & Bukti ({usages.length})
          </button>
        </div>

        {activeTab === "ALLOCATION" ? (
          <Button
            size="sm"
            variant="primary"
            onClick={() => setShowAllocModal(true)}
            disabled={!summary || summary.availableAmount <= 0}
            className="text-xs font-bold flex items-center gap-1"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Buat Alokasi
          </Button>
        ) : (
          <Button
            size="sm"
            variant="primary"
            onClick={() => setShowUsageModal(true)}
            disabled={!summary || summary.remainingAllocatedAmount <= 0}
            className="text-xs font-bold flex items-center gap-1"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Catat Pengeluaran
          </Button>
        )}
      </div>

      {/* TAB CONTENT 1: ALLOCATION LIST */}
      {activeTab === "ALLOCATION" && (
        <div className="space-y-2">
          {allocations.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              <PieChart className="h-6 w-6 text-nc-gray/40 mx-auto mb-1.5" />
              <p className="font-semibold text-nc-navy">Belum ada alokasi anggaran dana</p>
              <p className="mt-0.5">Alokasikan dana terkumpul untuk pos penanganan bencana.</p>
            </Card>
          ) : (
            allocations.map((alloc) => (
              <Card key={alloc.id} className="p-3 border border-nc-border bg-white text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge variant="neutral" size="sm" className="font-bold text-[10px]">
                    {alloc.category}
                  </Badge>
                  <span className="font-extrabold text-nc-navy text-sm">
                    Rp {alloc.allocatedAmount.toLocaleString("id-ID")}
                  </span>
                </div>
                <p className="text-nc-gray text-xs">{alloc.description}</p>
                <div className="flex items-center justify-between pt-1 border-t border-nc-border/50 text-[10px] text-nc-gray">
                  <span className="flex items-center gap-1">
                    <UserCheck className="h-3 w-3 text-nc-blue-500" />
                    {alloc.allocatedBy.name}
                  </span>
                  <span>{new Date(alloc.allocatedAt).toLocaleDateString("id-ID")}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT 2: USAGE LIST */}
      {activeTab === "USAGE" && (
        <div className="space-y-2">
          {usages.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              <Receipt className="h-6 w-6 text-nc-gray/40 mx-auto mb-1.5" />
              <p className="font-semibold text-nc-navy">Belum ada pencatatan pengeluaran</p>
              <p className="mt-0.5">Setiap realisasi belanja wajib disertai bukti/kuitansi.</p>
            </Card>
          ) : (
            usages.map((u) => (
              <Card key={u.id} className="p-3 border border-nc-border bg-white text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="neutral" size="sm" className="font-bold text-[10px]">
                      {u.category}
                    </Badge>
                    <span className="font-mono text-[10px] text-nc-gray">{u.id}</span>
                  </div>
                  <span className="font-extrabold text-purple-700 text-sm">
                    - Rp {u.amount.toLocaleString("id-ID")}
                  </span>
                </div>
                <p className="text-nc-gray text-xs">{u.description}</p>
                <div className="flex items-center justify-between pt-1 border-t border-nc-border/50 text-[10px] text-nc-gray">
                  <span className="flex items-center gap-1">
                    <UserCheck className="h-3 w-3 text-nc-blue-500" />
                    {u.responsibleOfficer.name}
                  </span>
                  {u.receiptUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setReceiptPhotoPreview({
                          url: u.receiptUrl!,
                          title: `${u.category} - ${u.description}`,
                        })
                      }
                      className="font-bold text-nc-pink-500 hover:text-nc-pink-600 hover:underline flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ImageIcon className="h-3 w-3" />
                      <span>Lihat Foto Struk</span>
                    </button>
                  )}
                  <span>{new Date(u.transactionDate).toLocaleDateString("id-ID")}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* MODAL 1: CREATE ALLOCATION */}
      <Modal
        isOpen={showAllocModal}
        onClose={() => setShowAllocModal(false)}
        title="Alokasikan Anggaran Kasus"
        size="md"
      >
        <form onSubmit={handleCreateAllocation} className="space-y-4 py-1 text-left text-xs">
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-emerald-800">
            <span className="block font-bold">Dana Tersedia untuk Dialokasikan:</span>
            <span className="text-sm font-extrabold">
              Rp {(summary?.availableAmount || 0).toLocaleString("id-ID")}
            </span>
          </div>

          {allocError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
              {allocError}
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">Kategori Alokasi</label>
            <select
              value={allocCategory}
              onChange={(e) => setAllocCategory(e.target.value)}
              className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
            >
              {ALLOCATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Nominal Alokasi (Rp)</label>
            <Input
              type="text"
              placeholder="0"
              value={allocAmount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setAllocAmount(val ? parseInt(val, 10).toLocaleString("id-ID") : "");
                setAllocError(null);
              }}
              className="text-sm font-bold"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Rencana Penggunaan / Deskripsi</label>
            <Textarea
              placeholder="Rincian pos dan peruntukan alokasi..."
              value={allocDesc}
              onChange={(e) => setAllocDesc(e.target.value)}
              rows={2}
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAllocModal(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmittingAlloc}
              className="font-bold"
            >
              Simpan Alokasi
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: RECORD USAGE */}
      <Modal
        isOpen={showUsageModal}
        onClose={handleCloseUsageModal}
        title="Catat Realisasi Penggunaan Dana"
        size="md"
      >
        <form onSubmit={handleRecordUsage} className="space-y-4 py-1 text-left text-xs">
          <div className="rounded-lg bg-purple-50 border border-purple-200 p-2.5 text-purple-800">
            <span className="block font-bold">Sisa Alokasi yang Dapat Direalisasikan:</span>
            <span className="text-sm font-extrabold">
              Rp {(summary?.remainingAllocatedAmount || 0).toLocaleString("id-ID")}
            </span>
          </div>

          {usageError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
              {usageError}
            </div>
          )}

          {allocations.length > 0 && (
            <div>
              <label className="block font-bold text-nc-navy mb-1">Hubungkan ke Pos Alokasi (Opsional)</label>
              <select
                value={usageAllocId}
                onChange={(e) => setUsageAllocId(e.target.value)}
                className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              >
                <option value="">-- Umum / Tanpa Alokasi Tertentu --</option>
                {allocations.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.category} - Rp {a.allocatedAmount.toLocaleString("id-ID")}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">Kategori Pengeluaran</label>
            <select
              value={usageCategory}
              onChange={(e) => setUsageCategory(e.target.value)}
              className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
            >
              {ALLOCATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Nominal Pengeluaran (Rp)</label>
            <Input
              type="text"
              placeholder="0"
              value={usageAmount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setUsageAmount(val ? parseInt(val, 10).toLocaleString("id-ID") : "");
                setUsageError(null);
              }}
              className="text-sm font-bold"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Keterangan / Pos Belanja</label>
            <Textarea
              placeholder="Keterangan barang/jasa yang dibelanjakan..."
              value={usageDesc}
              onChange={(e) => setUsageDesc(e.target.value)}
              rows={2}
              required
            />
          </div>

          {/* Upload Foto Struk Belanjaan */}
          <div>
            <label className="block font-bold text-nc-navy mb-1 text-xs">
              Upload Foto Struk Belanjaan (Opsional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleReceiptFileChange}
              id="receipt-photo-upload"
            />

            {!usageReceipt ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-nc-border p-4 text-center cursor-pointer transition-all hover:border-nc-pink-400 hover:bg-nc-pink-50/20"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label="Upload foto struk belanjaan"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-nc-surface text-nc-gray group-hover:bg-nc-pink-100 group-hover:text-nc-pink-600 transition-colors">
                  <Camera className="h-5 w-5" />
                </div>
                <p className="mt-2 text-xs font-semibold text-nc-navy group-hover:text-nc-pink-600">
                  Klik untuk mengunggah foto struk belanjaan
                </p>
                <p className="mt-0.5 text-[10px] text-nc-gray">
                  Format gambar JPG, PNG, atau WebP (Maksimal 5MB)
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-nc-border bg-nc-surface p-2.5">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-nc-border bg-white shadow-2xs">
                  <img
                    src={usageReceipt}
                    alt="Preview Struk"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-[11px] font-bold">Foto Struk Siap Dilampirkan</span>
                  </div>
                  <p className="truncate text-[11px] text-nc-gray mt-0.5 font-mono">
                    {receiptFileName || "foto_struk_belanjaan.jpg"}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[10px] font-bold text-nc-blue-600 hover:underline cursor-pointer"
                    >
                      Ganti Foto
                    </button>
                    <span className="text-nc-gray/40 text-[10px]">•</span>
                    <button
                      type="button"
                      onClick={handleRemoveReceiptPhoto}
                      className="text-[10px] font-bold text-red-600 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <Trash2 className="h-2.5 w-2.5" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCloseUsageModal}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmittingUsage}
              className="font-bold"
            >
              Catat Pengeluaran
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: VIEW RECEIPT PHOTO PREVIEW */}
      <Modal
        isOpen={!!receiptPhotoPreview}
        onClose={() => setReceiptPhotoPreview(null)}
        title="Foto Bukti Struk Belanjaan"
        size="md"
      >
        <div className="space-y-3 py-1 text-left text-xs">
          {receiptPhotoPreview && (
            <>
              <div className="rounded-xl overflow-hidden border border-nc-border bg-black/5 flex items-center justify-center max-h-[70vh]">
                <img
                  src={receiptPhotoPreview.url}
                  alt={receiptPhotoPreview.title}
                  className="max-h-[65vh] w-auto max-w-full object-contain rounded-lg"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.style.display = "none";
                    if (target.parentElement) {
                      target.parentElement.innerHTML = `
                        <div class="p-8 text-center text-xs text-nc-gray">
                          <p class="font-bold text-nc-navy">Dokumen Bukti Terdaftar</p>
                          <p class="mt-1 font-mono text-[11px]">${receiptPhotoPreview.url}</p>
                        </div>
                      `;
                    }
                  }}
                />
              </div>
              <p className="text-xs text-nc-navy font-semibold">
                Keterangan: <span className="text-nc-gray font-normal">{receiptPhotoPreview.title}</span>
              </p>
              <div className="pt-2 flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReceiptPhotoPreview(null)}
                >
                  Tutup
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
