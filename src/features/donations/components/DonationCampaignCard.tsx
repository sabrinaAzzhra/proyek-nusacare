"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DonationCampaign } from "@/types/donations";
import { getDefaultDisasterImage } from "@/lib/data/mockStore";
import { MapPin, Users, ArrowRight, ShieldCheck, Layers } from "lucide-react";

interface DonationCampaignCardProps {
  campaign: DonationCampaign;
  detailHref?: string;
  showManageActions?: boolean;
  onManage?: (campaign: DonationCampaign) => void;
}

export function DonationCampaignCard({
  campaign,
  detailHref,
  showManageActions = false,
  onManage,
}: DonationCampaignCardProps) {
  const rawPercent =
    campaign.targetAmount > 0
      ? (campaign.collectedAmount / campaign.targetAmount) * 100
      : 0;
  const barPercent = Math.min(100, Math.max(0, Math.round(rawPercent)));
  const isTargetExceeded = campaign.targetAmount > 0 && campaign.collectedAmount > campaign.targetAmount;

  const targetHref = detailHref || `/app/donations/${campaign.id}`;
  const disasterLabel = campaign.disasterType || campaign.category || "Tanggap Darurat";
  const locationLabel = campaign.location || campaign.incidentTitle;
  const bannerImage = campaign.imageUrl || getDefaultDisasterImage(campaign.disasterType);

  return (
    <Card className="group flex flex-col overflow-hidden rounded-[20px] border border-nc-border/90 bg-white p-0 shadow-xs hover:border-nc-pink-300/80 hover:shadow-md transition-all duration-200 text-left">
      {/* Campaign Banner Image */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-900">
        <img
          src={bannerImage}
          alt={campaign.title}
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            const fallback = getDefaultDisasterImage(campaign.disasterType);
            if (target.src !== fallback) {
              target.src = fallback;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/15 to-black/25 pointer-events-none" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white border border-white/15">
            <Layers className="h-3 w-3 text-nc-pink-400" />
            {disasterLabel}
          </span>
          <StatusBadge status={campaign.status} />
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold truncate drop-shadow-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-nc-pink-300" />
            <span className="truncate">{locationLabel}</span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        {/* 1. Nama kampanye & 2. Kondisi bencana */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="neutral" size="sm" className="text-[10px] font-semibold">
              {campaign.incidentTitle}
            </Badge>
          </div>
          <h3 className="text-base font-extrabold text-nc-navy leading-snug line-clamp-2 group-hover:text-nc-pink-600 transition-colors">
            {campaign.title}
          </h3>
          <p className="text-xs text-nc-slate line-clamp-2 leading-relaxed">
            {campaign.description}
          </p>
        </div>

        {/* 3. Dana terkumpul & target, 4. Progress bar & persentase, 5. Jumlah donatur */}
        <div className="space-y-2.5 rounded-2xl border border-nc-border/70 bg-nc-surface p-3.5">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <div>
              <span className="text-[11px] font-medium text-nc-gray block">
                Dana Terkumpul
              </span>
              <span className="text-sm font-extrabold text-nc-navy tabular-nums">
                Rp {campaign.collectedAmount.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-medium text-nc-gray block">
                Target Kebutuhan
              </span>
              <span className="text-xs font-bold text-nc-slate tabular-nums">
                Rp {campaign.targetAmount.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <Progress value={barPercent} className="h-2.5" variant="gradient" />

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-nc-pink-600 tabular-nums">
              {barPercent}% tercapai
              {isTargetExceeded ? " (Target Terlampaui)" : ""}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-nc-slate tabular-nums">
              <Users className="h-3.5 w-3.5 text-nc-blue-500" />
              {campaign.donorCount.toLocaleString("id-ID")} donatur
            </span>
          </div>
        </div>

        {/* 6. Transparansi & CTA */}
        <div className="space-y-2.5 pt-0.5">
          <div className="flex items-center gap-1.5 text-[11px] text-nc-gray">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="truncate">
              {campaign.organizer || "NusaCare Peduli & BPBD"}
            </span>
          </div>

          {showManageActions && onManage ? (
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onClick={() => onManage(campaign)}
              className="text-xs font-bold"
            >
              Kelola Keuangan
            </Button>
          ) : (
            <Link href={targetHref} className="block">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                className="text-xs font-bold shadow-xs group-hover:shadow-md transition-shadow"
              >
                <span>Lihat Detail Kampanye</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
