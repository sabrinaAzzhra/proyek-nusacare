"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { VolunteerCampaign } from "@/types/volunteers";
import { getDefaultDisasterImage } from "@/lib/data/mockStore";
import {
  ArrowRight,
  Calendar,
  FileCheck2,
  Layers,
  MapPin,
  Users,
} from "lucide-react";

interface VolunteerActivityCardProps {
  campaign: VolunteerCampaign;
  detailHref?: string;
}

export function VolunteerActivityCard({
  campaign,
  detailHref,
}: VolunteerActivityCardProps) {
  const targetHref = detailHref || `/app/volunteer/${campaign.id}`;
  const disasterLabel = campaign.disasterType || "Kegiatan Kemanusiaan";
  const locationLabel =
    campaign.location ||
    campaign.opportunities?.[0]?.location ||
    campaign.incidentTitle ||
    "Wilayah Operasional NusaCare";
  const bannerImage =
    campaign.imageUrl || getDefaultDisasterImage(campaign.disasterType);

  const uniqueSkills = Array.from(
    new Set((campaign.opportunities || []).flatMap((o) => o.requiredSkills || []))
  ).slice(0, 4);

  const updatesCount = (campaign.updates || []).length;

  const formatShortDate = (iso: string) =>
    new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <Card className="group flex flex-col overflow-hidden rounded-[20px] border border-nc-border/90 bg-white p-0 shadow-xs hover:border-nc-blue-300/90 hover:shadow-md transition-all duration-200 text-left">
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
            <Layers className="h-3 w-3 text-nc-blue-300" />
            {disasterLabel}
          </span>
          <StatusBadge status={campaign.status} />
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1 text-[11px] font-semibold text-white">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-nc-pink-300" />
          <span className="truncate">{locationLabel}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="neutral" size="sm" className="text-[10px] font-semibold">
              {campaign.isGeneralActivity
                ? "Kegiatan Umum NusaCare"
                : campaign.incidentTitle}
            </Badge>
          </div>
          <h3 className="text-base font-extrabold text-nc-navy leading-snug line-clamp-2 group-hover:text-nc-blue-600 transition-colors">
            {campaign.title}
          </h3>
          <p className="text-xs text-nc-slate line-clamp-2 leading-relaxed">
            {campaign.description}
          </p>
        </div>

        {uniqueSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {uniqueSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-nc-border bg-nc-surface px-2 py-0.5 text-[10px] font-semibold text-nc-navy"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="rounded-2xl border border-nc-border/70 bg-nc-surface p-3.5 space-y-2 text-[11px] text-nc-slate">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" />
              {formatShortDate(campaign.startDate)} – {formatShortDate(campaign.endDate)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-nc-border/60">
            <span className="inline-flex items-center gap-1.5 font-semibold text-nc-navy">
              <Users className="h-3.5 w-3.5 text-nc-purple-500" />
              Kebutuhan: {campaign.totalNeeded} relawan
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <FileCheck2 className="h-3.5 w-3.5" />
              {updatesCount} pembaruan
            </span>
          </div>
        </div>

        <Link href={targetHref} className="block">
          <Button variant="primary" size="sm" fullWidth className="text-xs font-bold">
            <span>Lihat Detail Kegiatan</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
