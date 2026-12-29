"use client";

import React, { use } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AssessmentForm } from "@/features/assessments/components/AssessmentForm";
import { useIncidentDetail } from "@/features/incidents/hooks/useIncidents";
import { useAssessment } from "@/features/assessments/hooks/useAssessment";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function OfficerAssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const incidentId = resolvedParams.id;
  const { incident, isLoading: incLoading } = useIncidentDetail(incidentId);
  const { assessment, isLoading: asmLoading, refresh } = useAssessment(incidentId);

  if (incLoading || asmLoading) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Assessments", href: "/officer/assessments" }, { label: "Memuat..." }]}>
        <div className="space-y-4">
          <div className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </DashboardShell>
    );
  }

  if (!incident) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Assessments", href: "/officer/assessments" }, { label: "Error" }]}>
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Kasus Bencana Tidak Ditemukan</p>
          <div className="mt-4">
            <Link href="/officer/assessments">
              <Button size="sm" variant="outline">
                Kembali ke Antrean Asesmen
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
        { label: "Assessments", href: "/officer/assessments" },
        { label: `Asesmen #${incident.id}` },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/officer/assessments"
            className="inline-flex items-center gap-1.5 text-xs text-nc-gray hover:text-nc-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Antrean Asesmen
          </Link>
          <Link href={`/officer/incidents/${incident.id}`}>
            <Button size="sm" variant="outline" className="text-xs">
              Buka Detail Kasus ({incident.id})
            </Button>
          </Link>
        </div>

        {/* Incident Summary Banner */}
        <Card className="p-4 border border-nc-border bg-nc-surface/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="purple" size="sm">{incident.disasterType}</Badge>
              <h2 className="font-bold text-sm text-nc-navy">{incident.title}</h2>
            </div>
            <p className="mt-1 text-nc-gray">{incident.address}</p>
          </div>
          <div className="text-right">
            <span className="text-nc-gray">Wilayah:</span>
            <p className="font-bold text-nc-navy">{incident.scope.name}</p>
          </div>
        </Card>

        {/* Form */}
        <AssessmentForm
          incidentId={incident.id}
          initialAssessment={assessment}
          onSuccess={refresh}
        />
      </div>
    </DashboardShell>
  );
}
