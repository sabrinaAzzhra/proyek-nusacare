"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDonationTransactions } from "@/features/donations/hooks/useDonations";
import { useAuth } from "@/lib/auth/AuthContext";
import { DonationTransaction } from "@/types/donations";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Eye,
  Heart,
  Receipt,
  Wallet,
} from "lucide-react";

type TxFilter = "ALL" | "PENDING" | "WAITING_VERIFICATION" | "SUCCESS" | "REJECTED";

function UserDonationsContent() {
  const { user } = useAuth();
  const userId = user?.id || "";
  const searchParams = useSearchParams();
  const txQueryParam = searchParams.get("tx");

  const txFilters = useMemo(() => ({ donorId: userId || "__pending__" }), [userId]);
  const { transactions, isLoading } = useDonationTransactions(txFilters);

  const myTransactions = useMemo(
    () => (!userId ? [] : transactions.filter((t) => !t.donorId || t.donorId === userId)),
    [transactions, userId]
  );

  const [statusFilter, setStatusFilter] = useState<TxFilter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedTx, setSelectedTx] = useState<DonationTransaction | null>(null);

  useEffect(() => {
    if (txQueryParam && myTransactions.length > 0) {
      const matched = myTransactions.find((t) => t.id === txQueryParam);
      if (matched) setSelectedTx(matched);
    }
  }, [txQueryParam, myTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myTransactions.filter((tx) => {
      if (statusFilter === "SUCCESS") {
        if (!["SUCCESS", "PAID", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(tx.status)) {
          return false;
        }
      } else if (statusFilter !== "ALL" && tx.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        tx.campaignTitle.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [myTransactions, statusFilter, search]);

  const verifiedTotal = myTransactions
    .filter((t) => ["SUCCESS", "PAID", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(t.status))
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <MobileShell title="Donasi Saya">
      <div className="mx-auto max-w-4xl space-y-5 pb-16 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-nc-navy">
              Donasi Saya
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Riwayat transaksi donasi, bukti pembayaran, dan status verifikasi akun Anda.
            </p>
          </div>

          <Link href="/campaigns">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-xs font-semibold"
              leftIcon={<Compass className="h-4 w-4 text-nc-pink-500" />}
            >
              Jelajahi Kampanye Publik
            </Button>
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Card className="rounded-2xl border border-nc-border bg-white p-4">
            <span className="text-xs font-semibold text-nc-gray">Total Transaksi</span>
            <p className="mt-1.5 text-2xl font-black text-nc-navy tabular-nums">
              {myTransactions.length}
            </p>
            <span className="text-[11px] text-nc-gray">Riwayat donasi akun Anda</span>
          </Card>
          <Card className="rounded-2xl border border-nc-border bg-white p-4">
            <span className="text-xs font-semibold text-nc-gray">Total Donasi Terverifikasi</span>
            <p className="mt-1.5 text-xl font-black text-nc-pink-600 tabular-nums">
              Rp {verifiedTotal.toLocaleString("id-ID")}
            </p>
            <span className="text-[11px] text-nc-gray">Telah diverifikasi Admin/Officer</span>
          </Card>
          <Card className="rounded-2xl border border-nc-border bg-white p-4">
            <span className="text-xs font-semibold text-nc-gray">Menunggu Verifikasi</span>
            <p className="mt-1.5 text-2xl font-black text-amber-600 tabular-nums">
              {
                myTransactions.filter(
                  (t) => t.status === "WAITING_VERIFICATION" || t.status === "PENDING"
                ).length
              }
            </p>
            <span className="text-[11px] text-nc-gray">Dalam antrean pemeriksaan</span>
          </Card>
        </div>

        {/* Search & Status Filters */}
        <div className="space-y-3">
          <SearchInput
            placeholder="Cari kampanye tujuan, nomor referensi, metode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />

          <div className="flex flex-wrap gap-1.5">
            {[
              { value: "ALL", label: "Semua" },
              { value: "PENDING", label: "Menunggu Pembayaran" },
              { value: "WAITING_VERIFICATION", label: "Menunggu Verifikasi" },
              { value: "SUCCESS", label: "Terverifikasi" },
              { value: "REJECTED", label: "Ditolak" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value as TxFilter)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === item.value
                    ? "bg-nc-pink-500 text-white"
                    : "bg-white border border-nc-border text-nc-gray hover:text-nc-navy"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction List */}
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
            <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
          </div>
        ) : myTransactions.length === 0 ? (
          <Card className="rounded-2xl border border-dashed border-nc-border bg-white p-10 text-center space-y-3">
            <Wallet className="mx-auto h-9 w-9 text-slate-300" />
            <div className="space-y-1 max-w-md mx-auto">
              <p className="text-sm font-bold text-nc-navy">Belum Ada Transaksi Donasi</p>
              <p className="text-xs text-nc-gray">
                Donasi yang Anda kirimkan melalui aplikasi NusaCare beserta status verifikasi bukti pembayarannya akan tercatat di halaman ini.
              </p>
            </div>
            <div className="pt-1">
              <Link href="/campaigns">
                <Button size="sm" variant="gradient">
                  Lihat Kampanye Donasi Publik
                </Button>
              </Link>
            </div>
          </Card>
        ) : filteredTransactions.length === 0 ? (
          <Card className="rounded-2xl border border-nc-border bg-white p-8 text-center text-xs text-nc-gray">
            Tidak ada transaksi donasi yang cocok dengan filter saat ini.
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((tx) => (
              <Card
                key={tx.id}
                className="rounded-2xl border border-nc-border bg-white p-5 hover:border-nc-pink-300 transition-colors space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-nc-navy">
                        {tx.reference}
                      </span>
                      <StatusBadge status={tx.status} />
                      <Badge variant="neutral" size="sm" className="text-[10px]">
                        {tx.paymentMethod}
                      </Badge>
                    </div>
                    <h2 className="text-sm sm:text-base font-bold text-nc-navy">
                      {tx.campaignTitle}
                    </h2>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-base font-black text-nc-pink-600 tabular-nums block">
                      Rp {tx.amount.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-nc-gray">
                      {new Date(tx.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {tx.verificationNote && (
                  <p className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs text-slate-700">
                    <strong>Catatan Verifikasi:</strong> {tx.verificationNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                  <Link
                    href={`/app/donations/${tx.campaignId}`}
                    className="inline-flex items-center gap-1 font-semibold text-nc-blue-600 hover:underline"
                  >
                    <Heart className="h-3.5 w-3.5" /> Transparansi Kampanye
                  </Link>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedTx(tx)}
                    className="text-xs font-semibold"
                  >
                    <Eye className="mr-1.5 h-3.5 w-3.5" /> Detail Transaksi
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title="Detail Transaksi Donasi"
        size="md"
      >
        {selectedTx && (
          <div className="space-y-4 text-xs text-left">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono font-bold text-nc-navy block">
                  {selectedTx.reference}
                </span>
                <span className="text-[11px] text-nc-gray">
                  ID Transaksi: {selectedTx.id}
                </span>
              </div>
              <StatusBadge status={selectedTx.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
              <div className="col-span-2">
                <span className="text-nc-gray block">Kampanye Tujuan</span>
                <span className="font-bold text-nc-navy text-sm">
                  {selectedTx.campaignTitle}
                </span>
              </div>
              <div>
                <span className="text-nc-gray block">Nominal Donasi</span>
                <span className="font-extrabold text-nc-pink-600 text-sm tabular-nums">
                  Rp {selectedTx.amount.toLocaleString("id-ID")}
                </span>
              </div>
              <div>
                <span className="text-nc-gray block">Metode Pembayaran</span>
                <span className="font-bold text-nc-navy">{selectedTx.paymentMethod}</span>
              </div>
              <div>
                <span className="text-nc-gray block">Tanggal Transaksi</span>
                <span className="font-medium text-nc-navy">
                  {new Date(selectedTx.createdAt).toLocaleString("id-ID")}
                </span>
              </div>
              {selectedTx.verifiedAt && (
                <div>
                  <span className="text-nc-gray block">Diverifikasi Pada</span>
                  <span className="font-medium text-nc-navy">
                    {new Date(selectedTx.verifiedAt).toLocaleString("id-ID")}
                  </span>
                </div>
              )}
            </div>

            {selectedTx.verificationNote && (
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <span className="font-bold text-nc-navy block mb-0.5">
                  Catatan Verifikasi Petugas
                </span>
                <p className="text-slate-600">{selectedTx.verificationNote}</p>
              </div>
            )}

            {selectedTx.paymentProofUrl ? (
              <div className="space-y-2">
                <span className="font-bold text-nc-navy block">Bukti Pembayaran Terunggah</span>
                <div className="rounded-xl overflow-hidden border border-nc-border bg-slate-100 max-h-64 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedTx.paymentProofUrl}
                    alt="Bukti Pembayaran"
                    className="max-h-60 w-auto object-contain"
                  />
                </div>
                <a
                  href={selectedTx.paymentProofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-nc-blue-600 font-bold hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Buka Bukti di Tab Baru
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
                <Receipt className="h-4 w-4 shrink-0" />
                <span>Belum ada bukti pembayaran yang diunggah untuk transaksi ini.</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <Link
                href={`/app/donations/${selectedTx.campaignId}`}
                className="inline-flex items-center gap-1 font-bold text-nc-pink-600 hover:underline"
              >
                <span>Buka Transparansi Kampanye</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Button size="sm" variant="outline" onClick={() => setSelectedTx(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </MobileShell>
  );
}

export default function UserDonationsIndexPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />}>
      <UserDonationsContent />
    </Suspense>
  );
}
