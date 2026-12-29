"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import { useVolunteerCampaigns, useVolunteerOpportunities } from "@/features/volunteers/hooks/useVolunteers";
import { usePartners } from "@/features/partners/hooks/usePartners";
import { VolunteerOpportunity, VolunteerCampaign } from "@/types/volunteers";
import { Users, Calendar, ShieldCheck } from "lucide-react";

export default function PartnerVolunteersPage() {
  const { hasPermission, isInScope } = useAuth();
  const { campaigns } = useVolunteerCampaigns();
  const { opportunities, isLoading } = useVolunteerOpportunities();
  const { assignments } = usePartners();
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>("ALL");

  const canVolunteer = hasPermission("partner.volunteer") || hasPermission("volunteer.manage");

  if (!canVolunteer) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Relawan" }]}>
        <div className="py-12">
          <PermissionDenied
            title="Izin Diperlukan (partner.volunteer)"
            description="Organisasi mitra Anda belum diberikan wewenang koordinasi relawan lapangan. Hubungi Super Admin atau Petugas Komando untuk aktivasi wewenang relawan."
          />
        </div>
      </DashboardShell>
    );
  }

  // Scoped opportunities according to partner assignment and scope
  const volunteerAssignments = assignments.filter((a) => a.taskType === "VOLUNTEER");
  const assignedIncidentIds = new Set(volunteerAssignments.map((a) => a.incidentId));

  const filteredOpportunities = opportunities.filter((op: VolunteerOpportunity) => {
    // Must be in scope or assigned to incident
    const inScope = isInScope({ type: "incident", id: op.incidentId, name: op.incidentTitle });
    const isAssigned = assignedIncidentIds.has(op.incidentId);
    if (!inScope && !isAssigned) return false;

    if (selectedIncidentId !== "ALL" && op.incidentId !== selectedIncidentId) {
      return false;
    }
    return true;
  });

  return (
    <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Dukungan Relawan" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-nc-blue-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Koordinasi Dukungan Relawan Mitra
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Pengelolaan kebutuhan, penempatan keahlian, dan pemantauan kloter relawan mitra di posko lapangan.
          </p>
        </div>

        {/* Governance banner */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-nc-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Protokol Penempatan Relawan</p>
            <p className="text-nc-gray mt-0.5">
              Mitra dapat memobilisasi relawan sesuai mandat keahlian. Seluruh persetujuan akhir rekrutmen warga dan alokasi logistik posko tetap dikoordinasikan bersama Petugas Operasional NusaCare.
            </p>
          </div>
        </div>

        {/* Operational Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-nc-navy">Filter Kasus Insiden:</span>
            <select
              value={selectedIncidentId}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
              className="text-xs border border-nc-border rounded-lg px-2.5 py-1.5 bg-white text-nc-navy focus:outline-nc-blue-500"
            >
              <option value="ALL">Semua Kasus Ditugaskan</option>
              {campaigns.map((c: VolunteerCampaign) => (
                <option key={c.id} value={c.incidentId}>
                  {c.incidentTitle}
                </option>
              ))}
            </select>
          </div>

          <Badge variant="blue" size="sm">
            {filteredOpportunities.length} Posisi Relawan Terbuka
          </Badge>
        </div>

        {/* Opportunities List */}
        {isLoading ? (
          <Card>
            <CardContent className="py-12 text-center text-xs text-nc-gray">
              Memuat peluang relawan...
            </CardContent>
          </Card>
        ) : filteredOpportunities.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-2">
              <Users className="h-8 w-8 text-nc-gray mx-auto opacity-50" />
              <p className="text-sm font-bold text-nc-navy">Tidak ada posisi relawan yang membutuhkan alokasi mitra saat ini.</p>
              <p className="text-xs text-nc-gray">
                Kebutuhan relawan akan tampil secara otomatis saat Petugas menetapkan kebutuhan formasi ke posko lapangan.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOpportunities.map((op: VolunteerOpportunity) => (
              <Card key={op.id} className="border border-nc-border shadow-xs hover:border-nc-blue-500/50 transition-colors">
                <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                  <div>
                    <span className="font-mono text-xs text-nc-gray">{op.incidentId}</span>
                    <CardTitle className="text-sm font-bold text-nc-navy mt-0.5">{op.taskTitle}</CardTitle>
                  </div>
                  <Badge variant="purple" size="sm">{op.taskCategory}</Badge>
                </CardHeader>
                <CardContent className="pt-3.5 space-y-3">
                  <p className="text-xs text-nc-navy/80 leading-relaxed">{op.description}</p>

                  <div className="bg-slate-50 p-2.5 rounded-lg text-xs space-y-1">
                    <p className="text-nc-gray">
                      Lokasi Tugas: <strong className="text-nc-navy">{op.location}</strong>
                    </p>
                    <p className="text-nc-gray">
                      Kebutuhan Relawan: <strong className="text-nc-navy">{op.quantityNeeded} orang</strong> ({op.quantityApproved} disetujui)
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-nc-navy mb-1.5">Keahlian Diperlukan:</p>
                    <div className="flex flex-wrap gap-1">
                      {op.requiredSkills.map((sk: string, idx: number) => (
                        <Badge key={idx} variant="default" size="sm">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-nc-border/60">
                    <span className="text-[11px] text-nc-gray flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {new Date(op.scheduleStartDate).toLocaleDateString("id-ID")}
                    </span>
                    <Link href={`/partner/volunteers/${op.id}`}>
                      <Button size="sm" variant="outline" className="text-xs">
                        Koordinasikan Kloter
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
