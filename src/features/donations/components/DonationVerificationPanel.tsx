"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { DonationTransaction } from "@/types/donations";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  ExternalLink,
  ShieldCheck,
  Receipt,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";

interface DonationVerificationPanelProps {
  transactions: DonationTransaction[];
  isLoading?: boolean;
  canVerify: boolean;
  onVerify: (
    txId: string,
    decision: "APPROVE" | "REJECT",
    note?: string
  ) => Promise<unknown>;
  onRefresh?: () => Promise<void> | void;
}

export function DonationVerificationPanel({
  transactions,
  isLoading = false,
  canVerify,
  onVerify,
  onRefresh,
}: DonationVerificationPanelProps) {
  const [subFilter, setSubFilter] = useState<"QUEUE" | "HISTORY" | "ALL">("QUEUE");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);
  const [proofZoom, setProofZoom] = useState<number>(1);
  const [rejectTarget, setRejectTarget] = useState<DonationTransaction | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const queueItems = useMemo(
    () =>
      transactions.filter(
        (t) => t.status === "WAITING_VERIFICATION" || t.status === "PENDING"
      ),
    [transactions]
  );

  const historyItems = useMemo(
    () =>
      transactions.filter((t) =>
        ["SUCCESS", "PAID", "CONFIRMED", "REJECTED", "ALLOCATED", "USED", "REPORTED"].includes(
          t.status
        )
      ),
    [transactions]
  );

  const displayed =
    subFilter === "QUEUE" ? queueItems : subFilter === "HISTORY" ? historyItems : transactions;

  const handleDecision = async (
    tx: DonationTransaction,
    decision: "APPROVE" | "REJECT",
    note?: string
  ) => {
    try {
      setBusyId(tx.id);
      setBanner(null);
      await onVerify(tx.id, decision, note);
      if (onRefresh) await onRefresh();
      setBanner({
        type: "ok",
        text:
          decision === "APPROVE"
            ? `Pembayaran ${tx.reference} disetujui (SUCCESS). Saldo kampanye telah diperbarui.`
            : `Pembayaran ${tx.reference} ditolak (REJECTED) dan dicatat di audit log.`,
      });
    } catch (err: unknown) {
      setBanner({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memproses verifikasi pembayaran.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4 text-left">
      {banner && (
        <div
          className={`rounded-xl border p-3 text-xs flex items-center justify-between gap-2 ${
            banner.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span className="font-semibold">{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-[11px] font-bold hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubFilter("QUEUE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              subFilter === "QUEUE"
                ? "bg-nc-pink-500 text-white border-nc-pink-500"
                : "bg-white text-nc-navy border-nc-border hover:bg-slate-50"
            }`}
          >
            Menunggu Verifikasi ({queueItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSubFilter("HISTORY")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              subFilter === "HISTORY"
                ? "bg-nc-blue-500 text-white border-nc-blue-500"
                : "bg-white text-nc-navy border-nc-border hover:bg-slate-50"
            }`}
          >
            Riwayat Verifikasi ({historyItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSubFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              subFilter === "ALL"
                ? "bg-nc-navy text-white border-nc-navy"
                : "bg-white text-nc-navy border-nc-border hover:bg-slate-50"
            }`}
          >
            Semua ({transactions.length})
          </button>
        </div>

        <Badge variant="neutral" size="sm" className="text-[11px]">
          <ShieldCheck className="h-3.5 w-3.5 mr-1 inline text-nc-pink-500" />
          Setiap keputusan tercatat di Audit Log
        </Badge>
      </div>

      <Card className="rounded-[20px] border border-nc-border bg-white p-4">
        {isLoading ? (
          <p className="py-8 text-center text-xs text-nc-gray">Memuat daftar transaksi donasi...</p>
        ) : displayed.length === 0 ? (
          <div className="py-8 text-center text-xs text-nc-gray space-y-1">
            <Clock className="h-6 w-6 mx-auto text-slate-300" />
            <p className="font-semibold text-nc-navy">Tidak ada transaksi pada tampilan ini.</p>
            <p>Donasi yang dikonfirmasi donatur dengan bukti transfer akan muncul di sini.</p>
          </div>
        ) : (
          <div className="divide-y divide-nc-border/70">
            {displayed.map((tx) => {
              const isActionable =
                tx.status === "WAITING_VERIFICATION" || tx.status === "PENDING";
              const isBusy = busyId === tx.id;

              return (
                <div
                  key={tx.id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-[11px] text-nc-navy">
                        {tx.reference}
                      </span>
                      <StatusBadge status={tx.status} />
                      <Badge variant="neutral" size="sm" className="text-[10px]">
                        {tx.paymentMethod}
                      </Badge>
                    </div>
                    <p className="font-bold text-nc-navy text-sm truncate">{tx.campaignTitle}</p>
                    <p className="text-[11px] text-nc-gray">
                      Donatur: <strong className="text-nc-navy">{tx.isAnonymous ? "Donatur Anonim" : tx.donorName}</strong> ({tx.donorId})
                      {tx.verifiedByName ? ` • Diverifikasi oleh: ${tx.verifiedByName}` : ""}
                    </p>
                    {tx.verificationNote && (
                      <p className="text-[11px] text-slate-600 italic">
                        Catatan: {tx.verificationNote}
                      </p>
                    )}
                    <p className="text-[10px] text-nc-gray">
                      Dibuat: {new Date(tx.createdAt).toLocaleString("id-ID")}
                      {tx.verifiedAt ? ` • Diverifikasi: ${new Date(tx.verifiedAt).toLocaleString("id-ID")}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="text-sm font-extrabold text-nc-navy tabular-nums block">
                        Rp {tx.amount.toLocaleString("id-ID")}
                      </span>
                      {tx.paymentProofUrl ? (
                        <button
                          type="button"
                          onClick={() => {
                            setProofZoom(1);
                            setPreviewProofUrl(tx.paymentProofUrl!);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-nc-blue-600 hover:underline mt-0.5"
                        >
                          <Eye className="h-3.5 w-3.5" /> Lihat Bukti Pembayaran
                        </button>
                      ) : (
                        <span className="text-[10px] text-amber-700 inline-flex items-center gap-1">
                          <Receipt className="h-3 w-3" /> Belum unggah bukti
                        </span>
                      )}
                    </div>

                    {isActionable && canVerify && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={isBusy}
                          onClick={() => handleDecision(tx, "APPROVE")}
                          className="text-[11px] flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Setujui
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectTarget(tx);
                            setRejectReason("");
                          }}
                          className="text-[11px] flex items-center gap-1 text-red-700 border-red-200 hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Tolak
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Proof Preview Modal */}
      <Modal
        isOpen={Boolean(previewProofUrl)}
        onClose={() => {
          setProofZoom(1);
          setPreviewProofUrl(null);
        }}
        title="Bukti Pembayaran Donatur"
        size="lg"
      >
        {previewProofUrl && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 bg-slate-50 border border-nc-border rounded-xl px-3 py-2">
              <span className="font-semibold text-nc-navy">
                Perbesar Bukti Pembayaran ({Math.round(proofZoom * 100)}%)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setProofZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  disabled={proofZoom <= 1}
                  className="text-[11px] px-2 py-1"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setProofZoom(1)}
                  className="text-[11px] px-2 py-1"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setProofZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
                  disabled={proofZoom >= 3.5}
                  className="text-[11px] px-2 py-1"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="rounded-xl overflow-auto border border-nc-border bg-slate-100 flex items-center justify-center max-h-[62vh] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewProofUrl}
                alt="Bukti Pembayaran"
                style={{ transform: `scale(${proofZoom})`, transformOrigin: "top center" }}
                className="max-h-[58vh] w-auto object-contain transition-transform duration-150"
              />
            </div>
            <div className="flex justify-between items-center">
              <a
                href={previewProofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-nc-blue-600 font-bold hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Buka Gambar Penuh
              </a>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setProofZoom(1);
                  setPreviewProofUrl(null);
                }}
              >
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Tolak Pembayaran Donasi"
        size="sm"
      >
        {rejectTarget && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await handleDecision(
                rejectTarget,
                "REJECT",
                rejectReason.trim() || "Bukti pembayaran tidak valid atau tidak sesuai mutasi."
              );
              setRejectTarget(null);
            }}
            className="space-y-3 text-xs text-left"
          >
            <p className="text-nc-navy">
              Transaksi <strong>{rejectTarget.reference}</strong> (Rp{" "}
              {rejectTarget.amount.toLocaleString("id-ID")}) akan ditandai{" "}
              <strong className="text-red-600">REJECTED</strong>.
            </p>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Alasan Penolakan</label>
              <Textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Cth: Bukti transfer buram / nominal tidak sesuai mutasi QRIS Ponhub"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setRejectTarget(null)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" size="sm" className="bg-red-600 hover:bg-red-700 border-red-600">
                Konfirmasi Tolak
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
