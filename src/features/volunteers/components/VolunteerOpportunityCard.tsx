"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { VolunteerOpportunity } from "@/types/volunteers";
import {
  Calendar,
  MapPin,
  Users,
  Briefcase,
  ArrowRight,
} from "lucide-react";

interface VolunteerOpportunityCardProps {
  opportunity: VolunteerOpportunity;
  detailHref?: string;
  showManageActions?: boolean;
  onManage?: (opp: VolunteerOpportunity) => void;
}

export function VolunteerOpportunityCard({
  opportunity,
  detailHref,
  showManageActions = false,
  onManage,
}: VolunteerOpportunityCardProps) {
  const targetHref = detailHref || `/app/volunteer/${opportunity.campaignId || opportunity.id}`;

  return (
    <Card className="p-4 border border-nc-border hover:border-nc-blue-300 transition-all text-left space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="neutral" size="sm" className="text-[10px] font-semibold">
              {opportunity.taskCategory}
            </Badge>
            <StatusBadge status={opportunity.status} />
          </div>
          <h3 className="font-bold text-nc-navy text-sm line-clamp-1">
            {opportunity.taskTitle}
          </h3>
        </div>
        <div className="rounded-full bg-nc-blue-50 p-2 text-nc-blue-500 shrink-0">
          <Briefcase className="h-4 w-4" />
        </div>
      </div>

      <p className="text-xs text-nc-gray line-clamp-2 leading-relaxed">
        {opportunity.description}
      </p>

      {/* Required Skills Tags */}
      <div className="flex flex-wrap gap-1">
        {opportunity.requiredSkills.map((skill) => (
          <span
            key={skill}
            className="rounded bg-nc-surface border border-nc-border px-2 py-0.5 text-[10px] font-medium text-nc-navy"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Operational details: schedule, location, capacity */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-nc-border/60 text-[11px] text-nc-gray">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-nc-gray/80 shrink-0" />
          <span className="truncate">
            {new Date(opportunity.scheduleStartDate).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
            })}{" "}
            -{" "}
            {new Date(opportunity.scheduleEndDate).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
            })}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-nc-gray/80 shrink-0" />
          <span className="truncate">{opportunity.location}</span>
        </div>

        <div className="flex items-center gap-1.5 col-span-2">
          <Users className="h-3.5 w-3.5 text-nc-gray/80 shrink-0" />
          <span>
            Kebutuhan: <strong className="text-nc-navy">{opportunity.quantityNeeded} orang</strong> (Terisi:{" "}
            {opportunity.quantityApproved} disetujui, {opportunity.quantityApplied} mendaftar)
          </span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-1">
        {showManageActions ? (
          <Button
            size="sm"
            variant="outline"
            fullWidth
            onClick={() => onManage && onManage(opportunity)}
            className="text-xs font-semibold"
          >
            Kelola Pendaftar & Penugasan
          </Button>
        ) : (
          <Link href={targetHref} className="block">
            <Button size="sm" variant="primary" fullWidth className="text-xs font-bold">
              <span>Lihat Detail Kegiatan</span>
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
