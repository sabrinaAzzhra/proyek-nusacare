"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { Incident } from "@/types/incidents";
import { AlertTriangle, Search, Eye, Clock, ShieldCheck } from "lucide-react";

export default function AdminIncidentsPage() {
  const { allIncidents, isLoading } = useIncidents();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const filtered = allIncidents.filter((inc) => {
    if (selectedStatus !== "ALL" && inc.status !== selectedStatus) return false;
    if (selectedPriority !== "ALL" && inc.priority !== selectedPriority) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        inc.title.toLowerCase().includes(q) ||
        inc.id.toLowerCase().includes(q) ||
        inc.address.toLowerCase().includes(q) ||
        inc.disasterType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Pengawasan Insiden" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-nc-blue-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Pengawasan Insiden Bencana Nasional
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Pemantauan platform-wide terhadap siklus hidup seluruh insiden, timeline respon, dan integritas eskalasi operasional.
          </p>
        </div>

        {/* Governance Oversight Invariant */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-nc-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Peran Pengawasan Administratif (Administrative Oversight)</p>
            <p className="text-nc-gray mt-0.5">
              Super Admin memantau kepatuhan tata kelola penanganan bencana nasional. Eksekusi lapangan sehari-hari (verifikasi bukti, penilaian kebutuhan, mobilisasi bantuan) dijalankan oleh Petugas Operasional berwenang sesuai SOP.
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
                placeholder="Cari ID, judul, lokasi..."
                className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-blue-500 w-56"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs border border-nc-border rounded-lg px-2.5 py-1.5 bg-white text-nc-navy focus:outline-nc-blue-500"
            >
              <option value="ALL">Semua Status</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="ASSESSMENT">ASSESSMENT</option>
              <option value="RESPONSE_READY">RESPONSE_READY</option>
              <option value="ACTIVE_RESPONSE">ACTIVE_RESPONSE</option>
              <option value="RECOVERY">RECOVERY</option>
              <option value="CLOSED">CLOSED</option>
            </select>

            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="text-xs border border-nc-border rounded-lg px-2.5 py-1.5 bg-white text-nc-navy focus:outline-nc-blue-500"
            >
              <option value="ALL">Semua Prioritas</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <Badge variant="blue" size="sm">
            {filtered.length} Insiden Nasional
          </Badge>
        </div>

        {/* Incidents Table */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">ID & Judul Kasus</th>
                  <th className="py-3 px-4">Tipe Bencana</th>
                  <th className="py-3 px-4">Wilayah (Scope)</th>
                  <th className="py-3 px-4">Prioritas</th>
                  <th className="py-3 px-4">Status Siklus</th>
                  <th className="py-3 px-4">Petugas PIC</th>
                  <th className="py-3 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-nc-gray">
                      Memuat data insiden nasional...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-nc-gray">
                      Tidak ada insiden yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-nc-navy">
                        <span className="font-mono text-[10px] text-nc-blue-600 block">{inc.id}</span>
                        <p className="mt-0.5">{inc.title}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="purple" size="sm">
                          {inc.disasterType}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        <p className="font-bold text-nc-navy">{inc.scope.name}</p>
                        <p className="text-[11px] truncate max-w-[180px]">{inc.address}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={inc.priority === "Critical" ? "pink" : "default"}
                          size="sm"
                        >
                          {inc.priority}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            inc.status === "ACTIVE_RESPONSE"
                              ? "pink"
                              : inc.status === "CLOSED"
                              ? "green"
                              : "blue"
                          }
                          size="sm"
                        >
                          {inc.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        <p className="font-bold text-nc-navy">{inc.responsibleOfficer.name}</p>
                        <p className="text-[10px]">{inc.responsibleOfficer.email}</p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedIncident(inc)}
                          className="text-xs"
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" /> Tinjau
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Incident Detail Oversight Drawer / Modal */}
        {selectedIncident && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl bg-white border border-nc-border shadow-xl max-h-[85vh] overflow-y-auto">
              <CardHeader className="pb-3 border-b border-nc-border flex flex-row items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-nc-blue-600">{selectedIncident.id}</span>
                  <CardTitle className="text-base font-bold text-nc-navy mt-0.5">
                    {selectedIncident.title}
                  </CardTitle>
                </div>
                <Badge variant="blue" size="sm">{selectedIncident.status}</Badge>
              </CardHeader>

              <CardContent className="pt-4 space-y-4 text-xs text-nc-navy">
                <p className="text-sm leading-relaxed">{selectedIncident.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-nc-border">
                  <div>
                    <span className="text-nc-gray block">Lokasi & Wilayah:</span>
                    <strong className="text-nc-navy">{selectedIncident.address}</strong>
                  </div>
                  <div>
                    <span className="text-nc-gray block">Petugas Penanggung Jawab:</span>
                    <strong className="text-nc-navy">{selectedIncident.responsibleOfficer.name} ({selectedIncident.responsibleOfficer.email})</strong>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold mb-1.5 flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-nc-blue-500" /> Timeline & Jejak Peristiwa Insiden
                  </h4>
                  <div className="space-y-2 border-l-2 border-nc-blue-500 pl-3">
                    {selectedIncident.timeline && selectedIncident.timeline.length > 0 ? (
                      selectedIncident.timeline.map((ev, i) => (
                        <div key={i} className="text-xs space-y-0.5">
                          <p className="font-bold text-nc-navy">{ev.title}</p>
                          <p className="text-nc-gray">{ev.description}</p>
                          <span className="text-[10px] text-nc-gray">{new Date(ev.timestamp).toLocaleString("id-ID")}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-nc-gray italic">Belum ada peristiwa timeline tercatat.</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-nc-border flex justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedIncident(null)}
                    className="text-xs"
                  >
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
