"use client";

import React, { use } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { IncidentDetailView } from "@/features/incidents/components/IncidentDetailView";
import { useIncidentDetail } from "@/features/incidents/hooks/useIncidents";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function OfficerIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const incidentId = resolvedParams.id;
  const { incident, isLoading, error, updateStatus } = useIncidentDetail(incidentId);

  if (isLoading) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Incidents", href: "/officer/incidents" }, { label: "Memuat..." }]}>
        <div className="space-y-4">
          <div className="h-40 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </DashboardShell>
    );
  }

  if (error || !incident) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Incidents", href: "/officer/incidents" }, { label: "Error" }]}>
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Kasus Bencana Tidak Ditemukan</p>
          <div className="mt-4">
            <Link href="/officer/incidents">
              <Button size="sm" variant="outline">
                Kembali ke Daftar Insiden
              </Button>
            </Link>
          </div>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Incidents", href: "/officer/incidents" },
        { label: `${incident.id} (${incident.title})` },
      ]}
    >
      <div className="space-y-4 text-left pb-16">
        <Link
          href="/officer/incidents"
          className="inline-flex items-center gap-1.5 text-xs text-nc-gray hover:text-nc-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Manajemen Kasus
        </Link>

        {/* Officer Incident Workspace */}
        <IncidentDetailView incident={incident} viewMode="officer" onStatusChange={updateStatus} />
      </div>
    </DashboardShell>
  );
}
