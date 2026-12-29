"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useReports } from "@/features/reports/hooks/useReports";
import { useAuth } from "@/lib/auth/AuthContext";
import { FileCheck, Eye, ShieldAlert } from "lucide-react";

export default function PartnerVerificationQueuePage() {
  const { hasPermission, isInScope } = useAuth();
  const { allReports, isLoading } = useReports();

  const canVerify = hasPermission("partner.verification") || hasPermission("verification");

  // Partner only sees reports within their assigned scope
  const assignedReports = allReports.filter((r) => isInScope(r.scope));

  if (!canVerify) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Verifikasi Lapangan" }]}>
        <Card className="border border-red-200 bg-red-50 p-6 text-center text-xs text-red-800">
          <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-red-600" />
          <p className="font-bold text-sm">Akses Ditolak</p>
          <p className="mt-1">Akun mitra Anda tidak memiliki izin partner.verification.</p>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell breadcrumbs={[{ label: "Partner", href: "/partner" }, { label: "Tugas Verifikasi Lapangan" }]}>
      <div className="space-y-6 text-left">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nc-navy">
            Tugas Verifikasi Lapangan Mitra
          </h1>
          <p className="mt-1 text-xs text-nc-gray sm:text-sm">
            Daftar laporan warga yang memerlukan konfirmasi atau bukti verifikasi fisik dari tim mitra di lapangan.
          </p>
        </div>

        <Card className="overflow-hidden border border-nc-border p-0 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-nc-surface border-b border-nc-border text-nc-navy uppercase tracking-wider font-bold text-[11px]">
                <tr>
                  <th className="px-4 py-3.5">ID Laporan</th>
                  <th className="px-4 py-3.5">Jenis Bencana</th>
                  <th className="px-4 py-3.5">Lokasi</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-nc-gray">
                      Memuat antrean tugas verifikasi...
                    </td>
                  </tr>
                ) : assignedReports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-nc-gray">
                      <FileCheck className="mx-auto mb-2 h-7 w-7 text-nc-gray/40" />
                      Tidak ada laporan yang ditugaskan untuk verifikasi mitra saat ini.
                    </td>
                  </tr>
                ) : (
                  assignedReports.map((r) => (
                    <tr key={r.id} className="hover:bg-nc-surface/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-nc-navy">{r.id}</td>
                      <td className="px-4 py-3">
                        <Badge variant="purple" size="sm">{r.disasterType}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-nc-navy truncate max-w-xs">{r.address}</p>
                        <span className="text-[10px] text-nc-gray">{r.scope.name}</span>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/partner/verification/${r.id}`}>
                          <Button size="sm" variant="outline" className="text-xs">
                            <Eye className="mr-1 h-3.5 w-3.5" /> Konfirmasi Lapangan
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
