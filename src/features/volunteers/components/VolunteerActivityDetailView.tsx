"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { VolunteerCampaign, VolunteerUpdate } from "@/types/volunteers";
import { getDefaultDisasterImage } from "@/lib/data/mockStore";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Image as ImageIcon,
  Info,
  Layers,
  MapPin,
  Radio,
  Smartphone,
  Users,
} from "lucide-react";

interface VolunteerActivityDetailViewProps {
  campaign: VolunteerCampaign;
  updates?: VolunteerUpdate[];
  backHref?: string;
  backLabel?: string;
  incidentHref?: string;
}

export function VolunteerActivityDetailView({
  campaign,
  updates,
  backHref = "/app/volunteer",
  backLabel = "Kembali ke Daftar Kegiatan Relawan",
  incidentHref,
}: VolunteerActivityDetailViewProps) {
  const [selectedDocUrl, setSelectedDocUrl] = useState<string | null>(null);
  const resolvedUpdates = updates ?? campaign.updates ?? [];

  const disasterLabel = campaign.disasterType || "Kegiatan Kemanusiaan";
  const locationLabel =
    campaign.location ||
    campaign.opportunities?.[0]?.location ||
    campaign.incidentTitle ||
    "Wilayah Operasional NusaCare";
  const fallbackImage = getDefaultDisasterImage(
    campaign.disasterType,
    `relawan ${campaign.id} ${campaign.title}`
  );
  const bannerImage = campaign.imageUrl || fallbackImage;

  const allSkills = Array.from(
    new Set((campaign.opportunities || []).flatMap((o) => o.requiredSkills || []))
  );

  const allDocs = Array.from(
    new Set([
      ...(campaign.documentationUrls || []),
      ...resolvedUpdates.flatMap((u) => u.documentationUrls || []),
    ])
  ).filter(Boolean);

  const formatDate = (iso?: string) => {
    if (!iso) return "-";
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6 pb-16 text-left">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-nc-slate hover:text-nc-navy transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </Link>

        {incidentHref && campaign.incidentId && (
          <Link href={incidentHref}>
            <Button variant="outline" size="sm" className="text-xs font-semibold">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Lihat Kejadian Bencana Terkait
            </Button>
          </Link>
        )}
      </div>

      {/* 1. Hero & Ringkasan Informasi Kegiatan */}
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
              <Layers className="h-3.5 w-3.5 text-nc-blue-400" />
              {disasterLabel}
            </span>
            <StatusBadge status={campaign.status} />
          </div>

          <div className="absolute bottom-4 left-4 right-4 text-white space-y-1.5">
            <p className="text-xs font-semibold text-nc-blue-200 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{locationLabel}</span>
            </p>
            <h1 className="text-lg sm:text-2xl font-extrabold leading-tight tracking-tight">
              {campaign.title}
            </h1>
            <p className="text-xs text-slate-200">
              {campaign.isGeneralActivity
                ? "Kegiatan Relawan Kemanusiaan Umum NusaCare"
                : `Kejadian Terkait: ${campaign.incidentTitle}`}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Meta Strip */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-nc-slate border-b border-nc-border/70 pb-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-nc-navy">
              <Calendar className="h-4 w-4 text-nc-blue-500" />
              Periode: {formatDate(campaign.startDate)} s/d {formatDate(campaign.endDate)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-nc-navy">
              <Users className="h-4 w-4 text-nc-purple-500" />
              Kebutuhan Publik: {campaign.totalNeeded} relawan ({campaign.totalApproved} telah terverifikasi)
            </span>
          </div>

          {/* Deskripsi & Informasi Hasil Kegiatan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5">
                <Info className="h-4 w-4 text-nc-blue-500" />
                Deskripsi Kegiatan
              </h2>
              <p className="text-xs sm:text-sm text-nc-slate leading-relaxed">
                {campaign.description}
              </p>
            </div>

            <div className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Informasi Hasil Kegiatan
              </h2>
              {campaign.activityResultSummary ? (
                <p className="text-xs sm:text-sm text-nc-slate leading-relaxed">
                  {campaign.activityResultSummary}
                </p>
              ) : (
                <p className="text-xs text-nc-gray leading-relaxed">
                  Ringkasan hasil kegiatan belum tersedia atau kegiatan masih berlangsung.
                </p>
              )}
            </div>
          </div>

          {/* Info Kesiapan Pendaftaran Mobile (Tanpa Form Web) */}
          <div className="rounded-2xl border border-nc-blue-200/80 bg-nc-blue-50/40 p-4 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-nc-blue-100 text-nc-blue-600">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="space-y-1 text-xs">
              <p className="font-bold text-nc-navy">
                Informasi & Pemantauan Publik NusaCare
              </p>
              <p className="text-nc-slate leading-relaxed">
                Website NusaCare berfokus pada informasi dan pemantauan kegiatan relawan. Pendaftaran relawan secara langsung dijadwalkan melalui aplikasi mobile resmi NusaCare (tidak tersedia melalui formulir website).
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* 7. Informasi Kebutuhan & Keahlian Relawan (Tanpa Data Pribadi) */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-purple-50 text-nc-purple-600">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Informasi Kebutuhan & Keahlian Relawan
              </h2>
              <p className="text-[11px] text-nc-gray">
                Peran tugas dan kompetensi yang dipublikasikan untuk penanganan di lapangan.
              </p>
            </div>
          </div>
          <Badge variant="neutral" size="sm" className="text-[11px]">
            {(campaign.opportunities || []).length} Posisi
          </Badge>
        </div>

        {allSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {allSkills.map((skill) => (
              <Badge key={skill} variant="purple" size="sm" className="text-[11px]">
                {skill}
              </Badge>
            ))}
          </div>
        )}

        {(campaign.opportunities || []).length === 0 ? (
          <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center text-xs text-nc-gray">
            Informasi rincian kebutuhan posisi relawan belum dipublikasikan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {campaign.opportunities.map((opp) => (
              <div
                key={opp.id}
                className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="blue" size="sm" className="text-[10px]">
                      {opp.taskCategory}
                    </Badge>
                    <h3 className="text-xs sm:text-sm font-bold text-nc-navy mt-1">
                      {opp.taskTitle}
                    </h3>
                  </div>
                  <StatusBadge status={opp.status} />
                </div>
                <p className="text-xs text-nc-slate leading-relaxed">{opp.description}</p>
                <div className="flex flex-wrap gap-1">
                  {opp.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-nc-border bg-white px-2 py-0.5 text-[10px] font-semibold text-nc-navy"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="pt-2 border-t border-nc-border/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-nc-gray">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-nc-pink-500" />
                    {opp.location}
                  </span>
                  <span className="font-semibold text-nc-navy">
                    Kuota: {opp.quantityApproved}/{opp.quantityNeeded} terisi
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 9. Perkembangan Kegiatan */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-600">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Perkembangan Kegiatan Relawan
              </h2>
              <p className="text-[11px] text-nc-gray">
                Laporan progres pelaksanaan kegiatan dari petugas dan mitra terverifikasi.
              </p>
            </div>
          </div>
          <Badge variant="neutral" size="sm" className="text-[11px]">
            {resolvedUpdates.length} Pembaruan
          </Badge>
        </div>

        {resolvedUpdates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center text-xs text-nc-gray">
            Belum ada pembaruan perkembangan kegiatan yang dipublikasikan.
          </div>
        ) : (
          <div className="space-y-3">
            {resolvedUpdates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-2xl border border-nc-border/80 bg-nc-surface p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-nc-navy">
                    {upd.title}
                  </span>
                  <span className="text-[11px] text-nc-gray">{formatDate(upd.createdAt)}</span>
                </div>
                <p className="text-xs text-nc-slate leading-relaxed">{upd.content}</p>
                {upd.activityResult && (
                  <p className="text-[11px] font-semibold text-emerald-700">
                    Hasil: {upd.activityResult}
                  </p>
                )}
                <p className="text-[11px] text-nc-gray">
                  Dilaporkan oleh: {upd.authorName} ({upd.authorRole})
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 10. Dokumentasi Kegiatan */}
      <Card className="rounded-[20px] border border-nc-border/90 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-nc-border/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-nc-navy">
                Dokumentasi Kegiatan Relawan
              </h2>
              <p className="text-[11px] text-nc-gray">
                Arsip foto atau berkas pelaksanaan penanganan bencana di lapangan.
              </p>
            </div>
          </div>
          <Badge variant="neutral" size="sm" className="text-[11px]">
            {allDocs.length} Dokumentasi
          </Badge>
        </div>

        {allDocs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-nc-border bg-nc-surface p-5 text-center text-xs text-nc-gray">
            Dokumentasi pelaksanaan kegiatan belum tersedia.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allDocs.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setSelectedDocUrl(url)}
                className="group overflow-hidden rounded-2xl border border-nc-border bg-nc-surface text-left transition-all hover:border-nc-blue-300"
              >
                <div className="h-36 w-full overflow-hidden bg-slate-900">
                  <img
                    src={url}
                    alt={`Dokumentasi relawan ${idx + 1}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-2.5 text-[11px] font-semibold text-nc-navy">
                  Dokumentasi Lapangan #{idx + 1}
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Preview Modal */}
      <Modal
        isOpen={Boolean(selectedDocUrl)}
        onClose={() => setSelectedDocUrl(null)}
        title="Pratinjau Dokumentasi Kegiatan"
        size="md"
      >
        {selectedDocUrl && (
          <div className="space-y-3 text-right">
            <div className="overflow-hidden rounded-xl border border-nc-border bg-nc-surface">
              <img
                src={selectedDocUrl}
                alt="Dokumentasi Kegiatan Relawan"
                className="max-h-96 w-full object-contain"
              />
            </div>
            <Button size="sm" variant="outline" onClick={() => setSelectedDocUrl(null)}>
              Tutup
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

