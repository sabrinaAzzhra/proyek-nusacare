"use client";

import React, { use } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AssessmentForm } from "@/features/assessments/components/AssessmentForm";
import { useIncidentDetail } from "@/features/incidents/hooks/useIncidents";
import { useAssessment } from "@/features/assessments/hooks/useAssessment";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";

export default function PartnerAssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const incidentId = resolvedParams.id;
  const { incident, isLoading: incLoading } = useIncidentDetail(incidentId);
  const { assessment, isLoading: asmLoading, refresh } = useAssessment(incidentId);
  const { isInScope, hasPermission } = useAuth();

  const canAssess = hasPermission("partner.assessment") || hasPermission("assessment");

  if (incLoading || asmLoading) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Memuat..." }]}>
        <div className="space-y-4">
          <div className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </DashboardShell>
    );
  }

  if (!incident) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Error" }]}>
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Kasus Bencana Tidak Ditemukan</p>
        </Card>
      </DashboardShell>
    );
  }

  if (!isInScope(incident.scope) || !canAssess) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Akses Ditolak" }]}>
        <Card className="border border-red-200 bg-red-50 p-8 text-center text-xs text-red-800">
          <ShieldAlert className="mx-auto mb-2 h-10 w-10 text-red-600" />
          <p className="font-bold text-base">Akses Asesmen Ditolak</p>
          <p className="mt-1">
            Kasus bencana ini berada di luar scope wilayah kemitraan yang ditugaskan kepada organisasi Anda ({incident.scope.name}).
          </p>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Partner", href: "/partner" },
        { label: "Asesmen Kebutuhan", href: "/partner/assessment" },
        { label: `#${incident.id}` },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        <Link
          href="/partner/assessment"
          className="inline-flex items-center gap-1.5 text-xs text-nc-gray hover:text-nc-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Antrean Asesmen
        </Link>

        {/* Incident Summary */}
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

        {/* Assessment Form */}
        <AssessmentForm
          incidentId={incident.id}
          initialAssessment={assessment}
          onSuccess={refresh}
        />
      </div>
    </DashboardShell>
  );
}
