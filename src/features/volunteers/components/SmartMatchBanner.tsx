"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SmartMatchRecommendation } from "@/types/volunteers";
import { Sparkles, ArrowRight, Check, Info } from "lucide-react";

interface SmartMatchBannerProps {
  recommendation: SmartMatchRecommendation;
  detailHref?: string;
}

export function SmartMatchBanner({
  recommendation,
  detailHref,
}: SmartMatchBannerProps) {
  const { opportunity, matchScore, matchedSkills, explanation } = recommendation;
  const targetHref =
    detailHref || `/app/volunteer/${opportunity.campaignId || opportunity.id}`;

  return (
    <Card className="p-4 border-2 border-nc-blue-300 bg-gradient-to-r from-nc-blue-50/50 to-nc-lavender/30 text-left space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <div className="rounded-full bg-nc-blue-500 p-1 text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold text-nc-navy">
            Kegiatan Relawan Relevan di Sekitar Anda
          </span>
        </div>
        <span className="rounded-full bg-nc-blue-100 border border-nc-blue-200 px-2 py-0.5 text-[10px] font-extrabold text-nc-blue-700">
          {matchScore}% Relevan
        </span>
      </div>

      <div>
        <h4 className="font-bold text-sm text-nc-navy">{opportunity.taskTitle}</h4>
        <p className="text-xs text-nc-gray mt-0.5 line-clamp-1">{opportunity.description}</p>
      </div>

      <div className="rounded-lg bg-white/70 border border-nc-border/60 p-2 text-[11px] text-nc-navy space-y-1">
        <p className="leading-relaxed">{explanation}</p>
        {matchedSkills.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            <span className="text-nc-gray text-[10px]">Kebutuhan keahlian:</span>
            {matchedSkills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-0.5 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-700"
              >
                <Check className="h-2.5 w-2.5" /> {s}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-[10px] text-nc-gray flex items-center gap-1">
          <Info className="h-3 w-3" /> Pendaftaran tersedia melalui aplikasi mobile NusaCare.
        </span>
        <Link href={targetHref}>
          <Button
            size="sm"
            variant="primary"
            className="text-xs font-bold flex items-center gap-1"
          >
            Lihat Detail Kegiatan <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
