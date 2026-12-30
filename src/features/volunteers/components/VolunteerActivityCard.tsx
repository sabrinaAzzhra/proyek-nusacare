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

import { cn } from "@/lib/utils";

interface VolunteerActivityCardProps {
  campaign: VolunteerCampaign;
  detailHref?: string;
  layout?: "grid" | "featured";
}

export function VolunteerActivityCard({
  campaign,
  detailHref,
  layout = "grid",
}: VolunteerActivityCardProps) {
  const targetHref = detailHref || `/app/volunteer/${campaign.id}`;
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

  const uniqueSkills = Array.from(
    new Set((campaign.opportunities || []).flatMap((o) => o.requiredSkills || []))
  ).slice(0, layout === "featured" ? 6 : 4);

  const updatesCount = (campaign.updates || []).length;
  const openPositionsCount = (campaign.opportunities || []).filter((o) => o.status === "OPEN").length;

  const formatShortDate = (iso: string) =>
    new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const isFeatured = layout === "featured";

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-card border border-nc-border bg-white p-0 shadow-nc-sm hover:border-nc-blue-500/50 hover:shadow-nc-md transition-all duration-200 text-left",
        isFeatured ? "grid grid-cols-1 lg:grid-cols-12" : "flex flex-col"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-nc-navy",
          isFeatured ? "h-56 sm:h-64 lg:h-auto lg:min-h-[280px] lg:col-span-5" : "h-48 w-full"
        )}
      >
        <img
          src={bannerImage}
          alt={campaign.title}
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            if (target.src !== fallbackImage) {
              target.src = fallbackImage;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/15 to-black/20 pointer-events-none" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-nc-navy/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white border border-white/15">
            <Layers className="h-3 w-3 text-nc-blue-300" />
            {disasterLabel}
          </span>
          <StatusBadge status={campaign.status} />
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 text-[11px] font-semibold text-white">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-nc-pink-300" />
          <span className="truncate">{locationLabel}</span>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col justify-between p-5 sm:p-6 space-y-4",
          isFeatured && "lg:col-span-7"
        )}
      >
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="neutral" size="sm" className="bg-nc-bg text-[10px] font-semibold">
              {campaign.isGeneralActivity
                ? "Kegiatan Umum NusaCare"
                : campaign.incidentTitle}
            </Badge>
            {openPositionsCount > 0 && (
              <Badge variant="blue" size="sm" className="text-[10px] font-semibold">
                {openPositionsCount} Posisi Terbuka
              </Badge>
            )}
          </div>
          <h3
            className={cn(
              "font-extrabold text-nc-navy leading-snug group-hover:text-nc-blue-600 transition-colors",
              isFeatured ? "text-lg sm:text-xl" : "text-base line-clamp-2"
            )}
          >
            {campaign.title}
          </h3>
          <p className={cn("text-xs sm:text-body-sm text-nc-gray leading-relaxed", !isFeatured && "line-clamp-2")}>
            {campaign.description}
          </p>
        </div>

        {uniqueSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {uniqueSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-nc-border bg-nc-bg px-2.5 py-1 text-[11px] font-semibold text-nc-navy"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="rounded-2xl border border-nc-border/80 bg-nc-bg/70 p-3.5 space-y-2 text-[11px] text-nc-slate">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-nc-navy">
              <Calendar className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" />
              {formatShortDate(campaign.startDate)} – {formatShortDate(campaign.endDate)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-nc-border/70">
            <span className="inline-flex items-center gap-1.5 font-semibold text-nc-navy tabular-nums">
              <Users className="h-3.5 w-3.5 text-nc-blue-500" />
              Kebutuhan: {campaign.totalNeeded} relawan
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 tabular-nums">
              <FileCheck2 className="h-3.5 w-3.5" />
              {updatesCount} pembaruan
            </span>
          </div>
        </div>

        <Link href={targetHref} className={isFeatured ? "inline-block sm:w-auto" : "block"}>
          <Button
            variant="secondary"
            size="sm"
            fullWidth={!isFeatured}
            className="text-xs font-bold"
          >
            <span>Lihat Detail Kegiatan</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
