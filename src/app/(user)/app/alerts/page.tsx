"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useAlerts } from "@/features/alerts/hooks/useAlerts";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  Megaphone,
  Clock,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function UserAlertsFeedPage() {
  const { user } = useAuth();
  const userId = user?.id || "user-1";

  const { alerts, isLoading } = useAlerts();
  const [filter, setFilter] = useState<"all" | "active" | "resolved">("all");

  const filteredAlerts = alerts.filter((a) => {
    if (filter === "active") return a.status === "SENT" || a.status === "UPDATED";
    if (filter === "resolved") return a.status === "RESOLVED";
    return a.status !== "DRAFT";
  });

  return (
    <MobileShell title="Peringatan Darurat">
      <div className="space-y-4 pb-16 text-left">
        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-nc-border pb-2 scrollbar-none">
          {[
            { id: "all", label: "Semua Siaran" },
            { id: "active", label: "Aktif Siaga" },
            { id: "resolved", label: "Dicabut / Selesai" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? "bg-red-600 text-white font-bold"
                  : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
            <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
          </div>
        ) : filteredAlerts.length === 0 ? (
          <Card className="border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
            <Megaphone className="mx-auto mb-2 h-8 w-8 text-nc-gray/40" />
            <h4 className="text-sm font-bold text-nc-navy">Tidak Ada Peringatan Darurat</h4>
            <p className="mt-1">Kondisi saat ini relatif aman dan terkendali. Tidak ada peringatan siaga aktif.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alt) => {
              const isSeen = alt.seenBy?.includes(userId);
              const isCritical = alt.urgency === "CRITICAL";

              return (
                <Card
                  key={alt.id}
                  className={`border p-4 shadow-xs transition-all text-left ${
                    isCritical
                      ? "border-red-300 bg-red-50/40 hover:border-red-400"
                      : "border-nc-border bg-nc-surface hover:border-nc-pink-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-nc-border/60 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={isCritical ? "critical" : "warning"} size="sm">
                        {alt.urgency}
                      </Badge>
                      <StatusBadge status={alt.status} />
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-nc-gray">
                      <Clock className="h-3 w-3" />
                      <span>
                        {new Date(alt.createdAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1.5">
                    <h4 className="text-sm font-bold text-nc-navy leading-snug">
                      {alt.title}
                    </h4>

                    <div className="flex items-center gap-1 text-xs text-red-900 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-red-600 shrink-0" />
                      <span>{alt.targetArea}</span>
                    </div>

                    <p className="text-xs text-nc-navy/85 line-clamp-2 leading-relaxed bg-white/70 p-2.5 rounded-xl border border-nc-border/40">
                      {alt.message}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-nc-border/60 pt-2.5 text-[11px]">
                    <div className="flex items-center gap-1 text-nc-gray">
                      {isSeen ? (
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle2 className="h-3 w-3" /> Sudah Dilihat
                        </span>
                      ) : (
                        <span className="font-bold text-red-600">Belum Dibaca</span>
                      )}
                    </div>

                    <Link href={`/app/alerts/${alt.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        rightIcon={<ArrowRight className="h-3 w-3" />}
                      >
                        Buka Instruksi
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
