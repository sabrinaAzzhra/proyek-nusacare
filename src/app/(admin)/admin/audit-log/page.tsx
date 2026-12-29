"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { AuditLogEntry } from "@/types/administration";
import { History, Search, Eye, Lock, Clock } from "lucide-react";

export default function AdminAuditLogPage() {
  const { auditLogs, isLoading } = useAdministration();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const filteredLogs = auditLogs.filter((log) => {
    if (selectedRole !== "ALL" && log.actorRole !== selectedRole) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.objectType.toLowerCase().includes(q) ||
        log.objectId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Audit Log" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-6 w-6 text-nc-purple-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Jejak Audit Tata Kelola (Audit Log)
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Rekaman historis permanen seluruh tindakan eskalasi, verifikasi, keputusan keuangan, hak akses, dan tata kelola akun.
          </p>
        </div>

        {/* Immutability Banner */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <Lock className="h-5 w-5 text-nc-purple-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Integritas Bukti Audit (Append-Only / Immutable Records)</p>
            <p className="text-nc-gray mt-0.5">
              Seluruh catatan audit bersifat permanen dan tidak dapat diedit atau dihapus oleh pihak mana pun (termasuk Super Admin). Rekaman berfungsi sebagai bukti kepatuhan hukum dan transparansi tanggap bencana nasional.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-nc-gray" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aksi, aktor, objek..."
                className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-purple-500 w-60"
              />
            </div>

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="text-xs border border-nc-border rounded-lg px-2.5 py-1.5 bg-white text-nc-navy focus:outline-nc-purple-500"
            >
              <option value="ALL">Semua Role Aktor</option>
              <option value="admin">Super Admin</option>
              <option value="officer">NusaCare Officer</option>
              <option value="partner">Partner</option>
              <option value="user">User</option>
            </select>
          </div>

          <Badge variant="purple" size="sm">
            {filteredLogs.length} Catatan Audit
          </Badge>
        </div>

        {/* Audit Table */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Waktu & Stempel</th>
                  <th className="py-3 px-4">Aktor Pelaksana</th>
                  <th className="py-3 px-4">Aksi Tata Kelola</th>
                  <th className="py-3 px-4">Objek Terkait</th>
                  <th className="py-3 px-4">Hasil Aksi</th>
                  <th className="py-3 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Memuat catatan audit...
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Tidak ada catatan audit yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 text-nc-gray whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-nc-blue-500" />
                          <span>{new Date(log.timestamp).toLocaleString("id-ID")}</span>
                        </div>
                        <span className="font-mono text-[10px] text-nc-gray block mt-0.5">{log.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-nc-navy">{log.actorName}</p>
                        <Badge variant="default" size="sm">
                          {log.actorRole}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-nc-navy">
                        {log.action}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-nc-blue-600">{log.objectType}</span>
                        <p className="font-mono text-[10px] text-nc-gray truncate max-w-[140px]">{log.objectId}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={log.result === "SUCCESS" ? "green" : "pink"} size="sm">
                          {log.result}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedLog(log)}
                          className="text-xs p-1.5"
                          title="Lihat Detail Nilai Perubahan"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Audit Detail Modal */}
        {selectedLog && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-white border border-nc-border shadow-xl">
              <CardHeader className="pb-3 border-b border-nc-border flex flex-row items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-nc-gray">{selectedLog.id}</span>
                  <CardTitle className="text-base font-bold text-nc-navy mt-0.5">
                    Detail Log: {selectedLog.action}
                  </CardTitle>
                </div>
                <Badge variant={selectedLog.result === "SUCCESS" ? "green" : "pink"} size="sm">
                  {selectedLog.result}
                </Badge>
              </CardHeader>

              <CardContent className="pt-4 space-y-3.5 text-xs text-nc-navy">
                <div className="bg-slate-50 p-3 rounded-lg space-y-1">
                  <p><strong>Aktor:</strong> {selectedLog.actorName} ({selectedLog.actorRole})</p>
                  <p><strong>Waktu:</strong> {new Date(selectedLog.timestamp).toLocaleString("id-ID")}</p>
                  <p><strong>Objek:</strong> {selectedLog.objectType} (#{selectedLog.objectId})</p>
                  {selectedLog.metadata?.ip && (
                    <p className="text-nc-gray"><strong>IP Address:</strong> {selectedLog.metadata.ip}</p>
                  )}
                  {selectedLog.metadata?.notes && (
                    <p className="text-nc-navy"><strong>Catatan Sistem:</strong> {selectedLog.metadata.notes}</p>
                  )}
                </div>

                {selectedLog.oldValue && (
                  <div>
                    <span className="text-[11px] font-bold text-red-600 block mb-1">Nilai Sebelumnya (Old Value):</span>
                    <pre className="bg-red-50/60 p-2.5 rounded-lg border border-red-200 text-red-900 font-mono text-[11px] whitespace-pre-wrap">
                      {selectedLog.oldValue}
                    </pre>
                  </div>
                )}

                {selectedLog.newValue && (
                  <div>
                    <span className="text-[11px] font-bold text-green-600 block mb-1">Nilai Baru (New Value):</span>
                    <pre className="bg-green-50/60 p-2.5 rounded-lg border border-green-200 text-green-900 font-mono text-[11px] whitespace-pre-wrap">
                      {selectedLog.newValue}
                    </pre>
                  </div>
                )}

                <div className="pt-3 border-t border-nc-border flex justify-end">
                  <Button size="sm" variant="ghost" onClick={() => setSelectedLog(null)} className="text-xs">
                    Tutup
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
