"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Incident } from "@/types/incidents";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MapPin, Calendar, ArrowRight, ShieldCheck } from "lucide-react";
import { getDefaultDisasterImage } from "@/lib/data/mockStore";

interface IncidentCardProps {
  incident: Incident;
  baseHref?: string;
}

export function IncidentCard({ incident, baseHref = "/app/incidents" }: IncidentCardProps) {
  const fallbackImg = getDefaultDisasterImage(incident.disasterType);
  const [imgSrc, setImgSrc] = useState<string>(incident.imageUrl || fallbackImg);

  const isCritical = incident.priority === "Critical";

  // Sanitize officer name from demo string to clean officer display
  const officerName = incident.responsibleOfficer?.name?.toLowerCase().includes("demo")
    ? incident.responsibleOfficer.name.replace(/demo\s*/i, "Petugas ")
    : incident.responsibleOfficer?.name;

  return (
    <Card className="group relative overflow-hidden border border-nc-border/80 bg-white p-0 transition-all duration-300 hover:border-nc-pink-300 hover:shadow-lg rounded-2xl flex flex-col sm:flex-row sm:items-stretch">
      {/* Media Thumbnail Container with Strictly Uniform Fixed Dimensions */}
      <div className="relative h-52 sm:h-56 w-full sm:w-64 md:w-72 shrink-0 overflow-hidden bg-slate-100">
        <img
          src={imgSrc}
          alt={incident.title}
          onError={() => {
            if (imgSrc !== fallbackImg) {
              setImgSrc(fallbackImg);
            }
          }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Disaster Type Floating Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <Badge variant="purple" size="sm" className="font-bold shadow-xs backdrop-blur-md bg-white/95 text-nc-navy">
            {incident.disasterType}
          </Badge>
        </div>

        {/* Priority Pill */}
        {isCritical ? (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full bg-rose-600/90 text-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase shadow-xs backdrop-blur-md">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
            </span>
            Kritis
          </div>
        ) : incident.priority === "High" ? (
          <div className="absolute top-3 right-3 z-10 rounded-full bg-amber-500/90 text-white px-2 py-0.5 text-[10px] font-bold uppercase shadow-xs backdrop-blur-md">
            Tinggi
          </div>
        ) : null}

        {/* Code badge over thumbnail bottom on mobile */}
        <div className="absolute bottom-2.5 left-3 z-10 sm:hidden text-[10px] font-mono text-white/90 bg-black/50 px-2 py-0.5 rounded-md backdrop-blur-xs">
          {incident.id}
        </div>
      </div>

      {/* Content Details Block */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 min-w-0">
        <div>
          {/* Top row: Status, ID & Verification hint */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <StatusBadge status={incident.status} />
              <span className="hidden sm:inline-block font-mono text-[11px] font-semibold text-nc-slate bg-nc-bg px-2 py-0.5 rounded-md border border-nc-border">
                {incident.id}
              </span>
            </div>
            {incident.status === "VERIFIED" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                <ShieldCheck className="h-3.5 w-3.5" /> Resmi Diverifikasi
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="line-clamp-2 text-base sm:text-lg font-bold text-nc-navy group-hover:text-nc-pink-600 transition-colors">
            {incident.title}
          </h3>

          {/* Location & Time info */}
          <div className="mt-2 space-y-1 text-xs text-nc-gray">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-nc-pink-500" />
              <span className="truncate font-medium text-nc-slate">{incident.address}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-nc-blue-500" />
              <span className="text-nc-gray">
                {new Date(incident.occurredAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="mt-2 line-clamp-2 text-xs text-nc-navy/80 leading-relaxed">
            {incident.description}
          </p>

          {/* Impacts Badges */}
          {incident.impacts && incident.impacts.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1">
              {incident.impacts.slice(0, 3).map((imp) => (
                <Badge key={imp} variant="neutral" size="sm" className="text-[10px] bg-nc-bg text-nc-slate border border-nc-border/60">
                  {imp}
                </Badge>
              ))}
              {incident.impacts.length > 3 && (
                <Badge variant="neutral" size="sm" className="text-[10px] bg-nc-bg text-nc-slate border border-nc-border/60">
                  +{incident.impacts.length - 3} lainnya
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="mt-3.5 flex items-center justify-between border-t border-nc-border pt-3">
          <span className="text-[11px] text-nc-gray">
            {officerName ? (
              <span>Petugas: <strong className="font-semibold text-nc-navy">{officerName}</strong></span>
            ) : (
              <span className="font-mono text-nc-gray sm:hidden">{incident.id}</span>
            )}
          </span>
          <Link
            href={`${baseHref}/${incident.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-nc-pink-50 text-nc-pink-600 hover:bg-nc-pink-500 hover:text-white text-xs font-bold transition-all shadow-xs group-hover:shadow-nc-sm"
          >
            Buka Kasus <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
