"use client";

import React, { use } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { IncidentDetailView } from "@/features/incidents/components/IncidentDetailView";
import { useIncidentDetail } from "@/features/incidents/hooks/useIncidents";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function PublicIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const incidentId = resolvedParams.id;
  const { incident, isLoading, error } = useIncidentDetail(incidentId);

  if (isLoading) {
    return (
      <MobileShell title="Detail Kasus Bencana">
        <div className="space-y-4 pb-16">
          <div className="h-40 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </MobileShell>
    );
  }

  if (error || !incident) {
    return (
      <MobileShell title="Detail Kasus Bencana">
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Kasus Bencana Tidak Ditemukan</p>
          <p className="mt-1">{error || "ID kasus bencana tidak valid."}</p>
          <div className="mt-4">
            <Link href="/app/explore">
              <Button size="sm" variant="outline">
                Kembali ke Eksplorasi
              </Button>
            </Link>
          </div>
        </Card>
      </MobileShell>
    );
  }

  return (
    <MobileShell title={incident.title}>
      <div className="space-y-4 pb-16 text-left">
        <Link
          href="/app/explore"
          className="inline-flex items-center gap-1.5 text-xs text-nc-gray hover:text-nc-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Eksplorasi
        </Link>
        <IncidentDetailView incident={incident} viewMode="user" />
      </div>
    </MobileShell>
  );
}
