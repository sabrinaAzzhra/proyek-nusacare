"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAuth } from "@/lib/auth/AuthContext";
import { AlertTriangle, Eye } from "lucide-react";

export default function PartnerIncidentsPage() {
  const { isInScope } = useAuth();
  const { allIncidents, isLoading } = useIncidents();

  // Partner only sees assigned / in-scope incidents
  const scoped = allIncidents.filter((inc) => isInScope(inc.scope));

  return (
    <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Assigned Incidents" }]}>
      <div className="space-y-6 text-left">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nc-navy">
            Kasus Bencana Ditugaskan (Assigned Incidents)
          </h1>
          <p className="mt-1 text-xs text-nc-gray sm:text-sm">
            Hanya menampilkan kasus bencana yang berada dalam lingkup penugasan organisasi mitra Anda.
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
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Rincian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-nc-gray">
                      Memuat kasus bencana mitra...
                    </td>
                  </tr>
                ) : scoped.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-nc-gray">
                      <AlertTriangle className="mx-auto mb-2 h-7 w-7 text-nc-gray/40" />
                      Tidak ada kasus bencana dalam wilayah penugasan mitra Anda saat ini.
                    </td>
                  </tr>
                ) : (
                  scoped.map((inc) => (
                    <tr key={inc.id} className="hover:bg-nc-surface/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-nc-navy">{inc.id}</td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-nc-navy">{inc.title}</span>
                        <p className="text-[11px] text-nc-gray truncate max-w-xs">{inc.address}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-nc-navy">{inc.scope.name}</td>
                      <td className="px-4 py-3"><StatusBadge status={inc.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/partner/assessment/${inc.id}`}>
                          <Button size="sm" variant="outline" className="text-xs">
                            <Eye className="mr-1 h-3.5 w-3.5" /> Buka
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
