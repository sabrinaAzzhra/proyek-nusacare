"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAuth } from "@/lib/auth/AuthContext";
import { ClipboardList, Eye, ShieldAlert } from "lucide-react";

export default function PartnerAssessmentsQueuePage() {
  const { hasPermission, isInScope } = useAuth();
  const { allIncidents, isLoading } = useIncidents();

  const canAssess = hasPermission("partner.assessment") || hasPermission("assessment");
  const assignedIncidents = allIncidents.filter((inc) => isInScope(inc.scope));

  if (!canAssess) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Asesmen Kebutuhan" }]}>
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Akses Ditolak</p>
          <p className="mt-1">Akun mitra Anda tidak memiliki izin partner.assessment.</p>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Asesmen Kebutuhan" }]}>
      <div className="space-y-6 text-left">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nc-navy">
            Asesmen Kebutuhan Bersama Mitra
          </h1>
          <p className="mt-1 text-xs text-nc-gray sm:text-sm">
            Bantu pengumpulan data dampak warga dan ketersediaan logistik pada wilayah penugasan mitra Anda.
          </p>
        </div>

        <Card className="overflow-hidden border border-nc-border p-0 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-nc-surface border-b border-nc-border text-nc-navy uppercase tracking-wider font-bold text-[11px]">
                <tr>
                  <th className="px-4 py-3.5">ID Kasus</th>
                  <th className="px-4 py-3.5">Nama Kasus Bencana</th>
                  <th className="px-4 py-3.5">Wilayah</th>
                  <th className="px-4 py-3.5">Status Asesmen</th>
                  <th className="px-4 py-3.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-nc-gray">
                      Memuat data asesmen...
                    </td>
                  </tr>
                ) : assignedIncidents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-nc-gray">
                      <ClipboardList className="mx-auto mb-2 h-7 w-7 text-nc-gray/40" />
                      Tidak ada kasus bencana yang ditugaskan untuk asesmen saat ini.
                    </td>
                  </tr>
                ) : (
                  assignedIncidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-nc-surface/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-nc-navy">{inc.id}</td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-nc-navy">{inc.title}</span>
                        <p className="text-[11px] text-nc-gray truncate max-w-xs">{inc.address}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-nc-navy">{inc.scope.name}</td>
                      <td className="px-4 py-3">
                        <Badge variant="purple" size="sm">{inc.assessmentStatus}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/partner/assessment/${inc.id}`}>
                          <Button size="sm" className="bg-nc-blue-500 text-white hover:bg-nc-blue-600 text-xs">
                            <Eye className="mr-1 h-3.5 w-3.5" /> Buka Asesmen
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
