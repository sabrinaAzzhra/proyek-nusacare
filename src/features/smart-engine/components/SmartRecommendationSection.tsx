"use client";

import React from "react";
import { useUserRecommendations } from "../hooks/useSmartEngine";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Sparkles, Heart, Users, AlertTriangle, ArrowRight, Radio } from "lucide-react";
import Link from "next/link";

const DEFAULT_USER_SKILLS = ["Logistik", "P3K"];

interface SmartRecommendationSectionProps {
  userRegion?: string;
  userSkills?: string[];
}

export function SmartRecommendationSection({
  userRegion = "Jawa Barat",
  userSkills = DEFAULT_USER_SKILLS,
}: SmartRecommendationSectionProps) {
  const { recommendations, isLoading, error } = useUserRecommendations(userRegion, userSkills);

  if (isLoading || error || recommendations.length === 0) {
    return null;
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "CAMPAIGN":
        return <Heart className="w-4 h-4 text-nc-pink-500" />;
      case "VOLUNTEER":
        return <Users className="w-4 h-4 text-nc-blue-500" />;
      case "UPDATE":
        return <Radio className="w-4 h-4 text-emerald-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "CAMPAIGN":
        return "Kampanye Donasi Terkait";
      case "VOLUNTEER":
        return "Peluang Relawan";
      case "UPDATE":
        return "Rilis Resmi Terkait";
      default:
        return "Insiden Sekitar Anda";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-nc-purple-100 text-nc-purple-700">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <h3 className="font-bold text-sm text-nc-navy">Rekomendasi untuk Anda</h3>
        </div>
        <span className="text-[11px] text-nc-gray">Berdasarkan domisili & keahlian</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {recommendations.map((rec) => (
          <Card
            key={rec.id}
            className="p-4 rounded-2xl border border-nc-border hover:border-nc-purple-300 transition-all bg-white shadow-2xs flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  {getTypeIcon(rec.type)}
                  <span>{getTypeLabel(rec.type)}</span>
                </span>
                <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-600">
                  {rec.status}
                </Badge>
              </div>

              <h4 className="font-bold text-sm text-nc-navy line-clamp-2 mb-1.5">
                {rec.title}
              </h4>

              <p className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100">
                {rec.relevanceReason}
              </p>
            </div>

            <Link href={rec.targetRoute}>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-nc-primary hover:text-nc-navy transition-colors cursor-pointer pt-1">
                <span>Buka Detail</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
