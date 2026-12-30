"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Progress } from "@/components/ui/Progress";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DonationCampaign, FundAllocation, FundSummary, FundUsage } from "@/types/donations";
import { getDefaultDisasterImage } from "@/lib/data/mockStore";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Info,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

interface CampaignDetailViewProps {
  campaign: DonationCampaign;
  fundSummary: FundSummary | null;
  allocations: FundAllocation[];
  usages: FundUsage[];
  backHref: string;
  backLabel?: string;
  incidentHref?: string;
}

export function CampaignDetailView({
  campaign,
  fundSummary,
  allocations,
  usages,
  backHref,
  backLabel = "Kembali ke Daftar Kampanye",
  incidentHref,
}: CampaignDetailViewProps) {
  const [selectedDoc, setSelectedDoc] = useState<{ title: string; url: string } | null>(null);

  const rawPercent =
    campaign.targetAmount > 0
      ? (campaign.collectedAmount / campaign.targetAmount) * 100
      : 0;
  const barPercent = Math.min(100, Math.max(0, Math.round(rawPercent)));
  const isTargetExceeded =
    campaign.targetAmount > 0 && campaign.collectedAmount > campaign.targetAmount;

  const collected = fundSummary?.collectedAmount ?? campaign.collectedAmount;
  const allocated =
    fundSummary?.allocatedAmount ??
    allocations.reduce((sum, a) => sum + a.allocatedAmount, 0);
  const used =
    fundSummary?.usedAmount ?? usages.reduce((sum, u) => sum + u.amount, 0);
  const availableUnallocated = Math.max(0, collected - allocated);

  const fallbackImage = getDefaultDisasterImage(
    campaign.disasterType,
    `${campaign.id} ${campaign.title} ${campaign.location || ""}`
  );
  const bannerImage = campaign.imageUrl || fallbackImage;
  const disasterLabel = campaign.disasterType || campaign.category || "Tanggap Darurat";
  const locationLabel = campaign.location || campaign.incidentTitle;
  const needsList = campaign.needsBreakdown || [];
  const updatesList = campaign.updates || [];

  const usageDocs = usages
    .filter((u) => Boolean(u.receiptUrl))
    .map((u) => ({
      id: u.id,
      title: `Bukti: ${u.category} — ${u.description}`,
      url: u.receiptUrl!,
      date: u.transactionDate,
      amount: u.amount,
      officer: u.responsibleOfficer.name,
    }));

  const extraDocs = (campaign.documentationUrls || []).map((d) => ({
    id: d.id,
    title: d.title,
    url: d.url,
    date: d.uploadedAt,
    amount: undefined as number | undefined,
    officer: campaign.organizer || "NusaCare Officer",
  }));

  const allDocs = [...usageDocs, ...extraDocs];

  const isImageUrl = (url: string) =>
    url.startsWith("data:image") || /\.(png|jpe?g|webp|gif)$/i.test(url);

  const formatDate = (iso?: string) => {
    if (!iso) return "-";
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getNeedStatusBadge = (status?: string) => {
    switch (status) {
      case "FULFILLED":
        return (
          <Badge variant="green" size="sm" className="text-[10px]">
            Terpenuhi
          </Badge>
        );
      case "PARTIAL":
        return (
          <Badge variant="warning" size="sm" className="text-[10px]">
            Sebagian Terpenuhi
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" size="sm" className="text-[10px]">
            Dibutuhkan
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6 pb-16 text-left">
      {/* Navigation Back */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-nc-slate hover:text-nc-navy transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </Link>

        {incidentHref && (
          <Link href={incidentHref}>
            <Button variant="outline" size="sm" className="text-xs font-semibold">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Lihat Kasus Bencana
            </Button>
          </Link>
        )}
      </div>

      {/* 1. HIERARCHY STEP 1-2: HERO IMAGE, NAMA KAMPANYE, BENCANA & LOKASI */}
      <Card className="overflow-hidden rounded-[20px] border border-nc-border/90 bg-white p-0 shadow-sm">
        <div className="relative h-56 sm:h-72 w-full bg-slate-900">
          <img
            src={bannerImage}
            alt={campaign.title}
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              if (target.src !== fallbackImage) {
                target.src = fallbackImage;
              }
            }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-black/25 pointer-events-none" />

          <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 backdrop-blur-md px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white border border-white/15">
              <Layers className="h-3.5 w-3.5 text-nc-pink-400" />
              {disasterLabel}
            </span>
            <StatusBadge status={campaign.status} />
          </div>

          <div className="absolute bottom-4 left-4 right-4 text-white space-y-1.5">
            <p className="text-xs font-semibold text-nc-pink-200 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{locationLabel}</span>
            </p>
            <h1 className="text-lg sm:text-2xl font-extrabold leading-tight tracking-tight">
              {campaign.title}
            </h1>
            <p className="text-xs text-slate-200">
              Kasus Terkait: <span className="font-bold text-white">{campaign.incidentTitle}</span>
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Meta Info Strip */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-nc-slate border-b border-nc-border/70 pb-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-nc-navy">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Penyelenggara: {campaign.organizer || "NusaCare Peduli & BPBD"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-nc-gray">
              <Calendar className="h-4 w-4 text-nc-blue-500" />
              Periode: {formatDate(campaign.startDate)} s/d {formatDate(campaign.endDate)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-nc-gray font-mono text-[11px]">
              ID: {campaign.id}
            </span>
          </div>

          {/* 3, 4, 5: DANA TERKUMPUL, TARGET, PROGRESS BAR, PERSENTASE, DONATUR */}
          <div className="rounded-[20px] border border-nc-pink-200/70 bg-gradient-to-br from-nc-pink-50/40 via-white to-nc-blue-50/40 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-[11px] font-semibold text-nc-gray block">
                  Total Dana Terkumpul
                </span>
                <span className="text-xl sm:text-2xl font-black text-nc-navy tabular-nums">
                  Rp {collected.toLocaleString("id-ID")}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-nc-gray block">
                  Target Penggalangan Dana
                </span>
                <span className="text-lg font-extrabold text-nc-slate tabular-nums">
                  Rp {campaign.targetAmount.toLocaleString("id-ID")}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-nc-gray block">
                  Jumlah Donatur Tercatat
                </span>
                <span className="inline-flex items-center gap-1.5 text-lg font-extrabold text-nc-navy tabular-nums">
                  <Users className="h-4 w-4 text-nc-blue-500" />
                  {campaign.donorCount.toLocaleString("id-ID")} Donatur
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Progress value={barPercent} className="h-3" variant="gradient" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-nc-pink-600 tabular-nums">
                  {barPercent}% dari target tercapai
                  {isTargetExceeded
                    ? ` (Target terpenuhi — akumulasi aktual Rp ${collected.toLocaleString("id-ID")})`
                    : ""}
                </span>
                <span className="text-[11px] text-nc-gray">
                  Sumber Data: {campaign.fundProgressSource || "Catatan Terverifikasi NusaCare"}
                </span>
              </div>
            </div>
          </div>

          {/* 4 & 5: DESKRIPSI KONDISI, PENERIMA MANFAAT & TUJUAN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5">
                <Info className="h-4 w-4 text-nc-pink-500" />
                Kondisi & Kebutuhan Masyarakat
              </h2>
              <p className="text-xs sm:text-sm text-nc-slate leading-relaxed">
                {campaign.description}
              </p>
              <div className="pt-2 border-t border-nc-border/60">
                <span className="text-[11px] font-bold text-nc-navy block">
                  Penerima Manfaat Terdampak:
                </span>
                <p className="text-xs text-nc-slate mt-0.5 leading-relaxed">
                  {campaign.beneficiaryDescription}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5">
                <Target className="h-4 w-4 text-nc-blue-500" />
                Tujuan Penggalangan Dana
              </h2>
              <p className="text-xs sm:text-sm text-nc-slate leading-relaxed">
                {campaign.purpose}
              </p>
              {campaign.transparencySummary && (
                <div className="pt-2 border-t border-nc-border/60">
                  <span className="text-[11px] font-bold text-emerald-700 block">
                    Komitmen Pengawasan Penyaluran:
                  </span>
                  <p className="text-xs text-nc-slate mt-0.5 leading-relaxed">
                    {campaign.transparencySummary}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* 11. RINCIAN KEBUTUHAN YANG INGIN DIPENUHI */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-blue-50 text-nc-blue-600">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Rincian Kebutuhan Penanganan Bencana
              </h2>
              <p className="text-[11px] text-nc-gray">
                Daftar kebutuhan prioritas di lapangan berdasarkan hasil asesmen tim resmi.
              </p>
            </div>
          </div>
          <Badge variant="neutral" size="sm" className="text-[11px]">
            {needsList.length} Item
          </Badge>
        </div>

        {needsList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center text-xs text-nc-gray">
            Rincian kebutuhan item per pos belum dipublikasikan oleh petugas lapangan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {needsList.map((need) => (
              <div
                key={need.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-nc-navy">{need.item}</span>
                    {getNeedStatusBadge(need.status)}
                  </div>
                  {need.quantity && (
                    <span className="text-[11px] text-nc-slate block">
                      Volume / Jumlah: <strong>{need.quantity}</strong>
                    </span>
                  )}
                </div>
                {typeof need.estimatedCost === "number" && need.estimatedCost > 0 && (
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-nc-gray block">Estimasi Kebutuhan</span>
                    <span className="text-xs font-extrabold text-nc-navy tabular-nums">
                      Rp {need.estimatedCost.toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 13 & 14. INFORMASI ALOKASI DAN LAPORAN PENGGUNAAN DANA */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Transparansi Alokasi & Laporan Penggunaan Dana
              </h2>
              <p className="text-[11px] text-nc-gray">
                Seluruh angka alokasi dan realisasi berasal dari pencatatan audit petugas berwenang.
              </p>
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5">
            <span className="text-[11px] text-nc-gray font-medium block">Dana Terkumpul</span>
            <span className="text-sm sm:text-base font-extrabold text-nc-navy tabular-nums">
              Rp {collected.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5">
            <span className="text-[11px] text-nc-gray font-medium block">Sudah Dialokasikan</span>
            <span className="text-sm sm:text-base font-extrabold text-nc-blue-600 tabular-nums">
              Rp {allocated.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5">
            <span className="text-[11px] text-nc-gray font-medium block">Dana Tersedia</span>
            <span className="text-sm sm:text-base font-extrabold text-nc-purple-600 tabular-nums">
              Rp {availableUnallocated.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5">
            <span className="text-[11px] text-nc-gray font-medium block">Total Digunakan</span>
            <span className="text-sm sm:text-base font-extrabold text-emerald-700 tabular-nums">
              Rp {used.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Informasi Alokasi */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-nc-blue-500" />
            Rincian Alokasi Dana ({allocations.length})
          </h3>

          {allocations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-4 text-xs text-nc-gray">
              Alokasi pos anggaran dana belum dicatat untuk kampanye ini.
            </div>
          ) : (
            <div className="space-y-2">
              {allocations.map((alloc) => (
                <div
                  key={alloc.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="blue" size="sm" className="text-[10px]">
                        {alloc.category}
                      </Badge>
                      <span className="text-[11px] text-nc-gray">
                        Dialokasikan pada {formatDate(alloc.allocatedAt)}
                      </span>
                    </div>
                    <p className="text-xs text-nc-slate leading-relaxed">{alloc.description}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-sm font-extrabold text-nc-navy tabular-nums">
                      Rp {alloc.allocatedAmount.toLocaleString("id-ID")}
                    </span>
                    <span className="block text-[10px] text-nc-gray">
                      Oleh {alloc.allocatedBy.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Laporan Penggunaan Dana */}
        <div className="space-y-2.5 pt-2 border-t border-nc-border/70">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5">
            <FileCheck2 className="h-3.5 w-3.5 text-emerald-600" />
            Laporan Penggunaan Dana ({usages.length})
          </h3>

          {usages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center space-y-1">
              <p className="text-xs font-bold text-nc-navy">
                Laporan penggunaan dana belum tersedia
              </p>
              <p className="text-[11px] text-nc-gray">
                Petugas akan mempublikasikan rincian realisasi pengeluaran dan bukti penyaluran setelah pencairan dana dilaksanakan.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {usages.map((usage) => (
                <div
                  key={usage.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="green" size="sm" className="text-[10px]">
                        {usage.category}
                      </Badge>
                      <span className="text-[11px] text-nc-gray">
                        {formatDate(usage.transactionDate)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-nc-navy">{usage.description}</p>
                    <p className="text-[11px] text-nc-gray">
                      Penanggung Jawab: {usage.responsibleOfficer.name}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                      Rp {usage.amount.toLocaleString("id-ID")}
                    </span>
                    {usage.receiptUrl && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setSelectedDoc({
                            title: `${usage.category} — ${usage.description}`,
                            url: usage.receiptUrl!,
                          })
                        }
                        className="text-[11px] font-semibold"
                      >
                        <FileText className="mr-1 h-3 w-3" />
                        Lihat Bukti
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* 15. BUKTI DOKUMENTASI PENYALURAN BANTUAN */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-purple-50 text-nc-purple-600">
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Bukti Dokumentasi & Kwitansi Penyaluran Bantuan
              </h2>
              <p className="text-[11px] text-nc-gray">
                Arsip bukti belanja dan dokumentasi penyaluran bantuan kepada warga terdampak.
              </p>
            </div>
          </div>
          <Badge variant="neutral" size="sm" className="text-[11px]">
            {allDocs.length} Berkas
          </Badge>
        </div>

        {allDocs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center text-xs text-nc-gray">
            Bukti dokumentasi penyaluran bantuan belum tersedia untuk kampanye ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {allDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-nc-border/80 bg-nc-surface p-3.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-bold text-nc-navy truncate">{doc.title}</p>
                  <p className="text-[11px] text-nc-gray">
                    {formatDate(doc.date)} · {doc.officer}
                  </p>
                  {typeof doc.amount === "number" && (
                    <p className="text-[11px] font-bold text-emerald-700 tabular-nums">
                      Rp {doc.amount.toLocaleString("id-ID")}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedDoc({ title: doc.title, url: doc.url })}
                  className="text-xs font-semibold shrink-0"
                >
                  Buka
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 12. RIWAYAT PEMBARUAN KAMPANYE */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-600">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Riwayat Pembaruan Kampanye
              </h2>
              <p className="text-[11px] text-nc-gray">
                Perkembangan terbaru penyaluran dan kondisi di posko bencana terkait.
              </p>
            </div>
          </div>
          <Badge variant="neutral" size="sm" className="text-[11px]">
            {updatesList.length} Pembaruan
          </Badge>
        </div>

        {updatesList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center text-xs text-nc-gray">
            Belum ada pembaruan kampanye tambahan yang diterbitkan petugas.
          </div>
        ) : (
          <div className="space-y-3">
            {updatesList.map((upd) => (
              <div
                key={upd.id}
                className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-nc-navy">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    {upd.title}
                  </span>
                  <span className="text-[11px] text-nc-gray">{formatDate(upd.createdAt)}</span>
                </div>
                <p className="text-xs text-nc-slate leading-relaxed">{upd.content}</p>
                <p className="text-[11px] font-medium text-nc-gray">Oleh: {upd.authorName}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal Preview Bukti Dokumentasi / Kwitansi */}
      <Modal
        isOpen={Boolean(selectedDoc)}
        onClose={() => setSelectedDoc(null)}
        title="Bukti Dokumentasi & Kwitansi Penyaluran"
        size="md"
      >
        {selectedDoc && (
          <div className="space-y-4 text-left text-xs">
            <p className="font-bold text-nc-navy">{selectedDoc.title}</p>
            {isImageUrl(selectedDoc.url) ? (
              <div className="overflow-hidden rounded-xl border border-nc-border bg-nc-surface">
                <img
                  src={selectedDoc.url}
                  alt={selectedDoc.title}
                  className="max-h-96 w-full object-contain"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-nc-border bg-nc-surface p-4 space-y-2">
                <span className="font-semibold text-nc-navy block">Tautan Arsip Berkas:</span>
                <p className="font-mono text-[11px] text-nc-blue-600 break-all">{selectedDoc.url}</p>
                <p className="text-[11px] text-nc-gray">
                  Berkas arsip tercatat dalam sistem transparansi keuangan NusaCare.
                </p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedDoc(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
