"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useAlerts } from "@/features/alerts/hooks/useAlerts";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAuth } from "@/lib/auth/AuthContext";
import { CreateAlertModal } from "@/features/alerts/components/CreateAlertModal";
import { AlertDetailModal } from "@/features/alerts/components/AlertDetailModal";
import { OfficialSourcesSyncPanel } from "@/features/alerts/components/OfficialSourcesSyncPanel";
import { CandidateAlertInsightWidget } from "@/features/smart-engine/components";
import { EmergencyAlert, AlertUrgency } from "@/types/alerts";
import {
  Megaphone,
  AlertTriangle,
} from "lucide-react";

export default function OfficerEmergencyAlertsPage() {
  const { user, hasPermission, activeScope, isInScope } = useAuth();
  const canManageAlerts = hasPermission("emergency_alert.create");

  const {
    alerts,
    isLoading,
    refresh,
    createAlert,
    sendAlert,
    resolveAlert,
  } = useAlerts();

  const { incidents } = useIncidents("ALL");

  const [activeTab, setActiveTab] = useState<"all" | "active" | "draft" | "resolved">("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("ALL");

  const [selectedAlertForDetail, setSelectedAlertForDetail] = useState<EmergencyAlert | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [insightInitialData, setInsightInitialData] = useState<{
    title?: string;
    message?: string;
    targetArea?: string;
    urgency?: AlertUrgency;
  } | undefined>(undefined);
  const [selectedInsightIncidentId, setSelectedInsightIncidentId] = useState<string | undefined>(undefined);

  // Scope & filter check
  const filteredAlerts = alerts.filter((alt) => {
    // Scope checking: if officer has province/regency scope, check parent incident
    if (activeScope && activeScope.type !== "national") {
      const parentInc = incidents.find((i) => i.id === alt.incidentId);
      if (parentInc && !isInScope(parentInc.scope)) {
        return false;
      }
    }

    // Tab filtering
    if (activeTab === "active" && alt.status !== "SENT" && alt.status !== "UPDATED") return false;
    if (activeTab === "draft" && alt.status !== "DRAFT" && alt.status !== "APPROVED") return false;
    if (activeTab === "resolved" && alt.status !== "RESOLVED") return false;

    // Dropdown filters
    if (statusFilter !== "ALL" && alt.status !== statusFilter) return false;
    if (urgencyFilter !== "ALL" && alt.urgency !== urgencyFilter) return false;

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        alt.id.toLowerCase().includes(q) ||
        alt.title.toLowerCase().includes(q) ||
        alt.targetArea.toLowerCase().includes(q) ||
        alt.authorName.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  return (
    <DashboardShell>
      <div className="space-y-6 text-left">
        <div>
          <h1 className="text-xl font-bold text-nc-navy">Siaran Peringatan Darurat (Emergency Alerts)</h1>
          <p className="text-sm text-nc-gray mt-1">Kanal komando penyiaran peringatan dini resmi dan instruksi keselamatan warga terdampak bencana</p>
        </div>
        {/* Permission Banner */}
        {!canManageAlerts && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <div>
              <span className="font-bold block">Akses Terbatas: Hanya Baca</span>
              <p className="mt-0.5">
                Akun Anda tidak memiliki izin <code>emergency_alert.create</code> untuk menerbitkan siaran darurat.
              </p>
            </div>
          </div>
        )}

        {/* Operational Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
          <div>
            <span className="text-xs text-nc-gray font-medium">Cakupan Wilayah Otoritas:</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-bold text-sm text-nc-navy">{activeScope?.name || "Nasional (Seluruh Indonesia)"}</span>
              <Badge variant="purple" size="sm">{activeScope?.type || "national"}</Badge>
            </div>
          </div>

          {canManageAlerts && (
            <Button
              variant="danger"
              size="sm"
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                setInsightInitialData(undefined);
                setSelectedInsightIncidentId(undefined);
                setIsCreateModalOpen(true);
              }}
              leftIcon={<Megaphone className="h-4 w-4" />}
            >
              Buat Peringatan Darurat
            </Button>
          )}
        </div>

        {/* Phase 4: Smart Alert Assistance */}
        {canManageAlerts && incidents.length > 0 && (
          <CandidateAlertInsightWidget
            incidentId={incidents[0].id}
            onSelectInsight={(ins) => {
              setSelectedInsightIncidentId(incidents[0].id);
              setInsightInitialData(ins);
              setIsCreateModalOpen(true);
            }}
          />
        )}

        <OfficialSourcesSyncPanel onSynced={refresh} />

        {/* Tabs Bar */}
        <div className="flex gap-1 overflow-x-auto border-b border-nc-border pb-px">
          {[
            { id: "all", label: "Semua Peringatan", count: alerts.length },
            {
              id: "active",
              label: "Aktif Tersiar (Sent)",
              count: alerts.filter((a) => a.status === "SENT" || a.status === "UPDATED").length,
            },
            {
              id: "draft",
              label: "Draf & Pengajuan",
              count: alerts.filter((a) => a.status === "DRAFT" || a.status === "APPROVED").length,
            },
            {
              id: "resolved",
              label: "Dicabut / Selesai",
              count: alerts.filter((a) => a.status === "RESOLVED").length,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-red-500 text-red-600 bg-red-50/40"
                    : "border-transparent text-nc-gray hover:text-nc-navy"
                }`}
              >
                <span>{tab.label}</span>
                <span className="rounded-full bg-nc-navy/5 px-2 py-0.5 text-[10px] text-nc-navy font-bold">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput
            placeholder="Cari ID, judul, sasaran wilayah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />

          <Select
            options={[
              { value: "ALL", label: "Semua Status" },
              { value: "SENT", label: "Tersiar (Sent)" },
              { value: "DRAFT", label: "Draf (Draft)" },
              { value: "APPROVED", label: "Disetujui (Approved)" },
              { value: "UPDATED", label: "Diperbarui (Updated)" },
              { value: "RESOLVED", label: "Dicabut / Selesai (Resolved)" },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />

          <Select
            options={[
              { value: "ALL", label: "Semua Urgensi" },
              { value: "CRITICAL", label: "Kritis (Critical - Siaga 1)" },
              { value: "HIGH", label: "Tinggi (High - Siaga 2)" },
              { value: "MEDIUM", label: "Waspada (Medium - Siaga 3)" },
              { value: "LOW", label: "Rendah (Low)" },
            ]}
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
          />
        </div>

        {/* Alerts Table */}
        <Card className="overflow-hidden border border-nc-border shadow-xs">
          {isLoading ? (
            <div className="p-8 space-y-3">
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="p-12 text-center text-xs text-nc-gray">
              <Megaphone className="mx-auto mb-2 h-10 w-10 text-nc-gray/40" />
              <h4 className="text-sm font-bold text-nc-navy">Tidak Ada Peringatan Darurat</h4>
              <p className="mt-1">Tidak ada siaran yang sesuai dengan kriteria filter Anda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-nc-bg border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">ID Alert</th>
                    <th className="py-3 px-4">Judul & Pesan</th>
                    <th className="py-3 px-4">Wilayah Sasaran</th>
                    <th className="py-3 px-4">Urgensi</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Waktu Siar</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nc-border">
                  {filteredAlerts.map((alt) => (
                    <tr key={alt.id} className="hover:bg-nc-bg/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-red-600">
                        {alt.id}
                      </td>
                      <td className="py-3 px-4 max-w-[280px]">
                        <span className="font-bold text-nc-navy block leading-snug">{alt.title}</span>
                        <span className="text-nc-gray text-[11px] line-clamp-1 mt-0.5">{alt.message}</span>
                      </td>
                      <td className="py-3 px-4 text-nc-navy/90 max-w-[180px] truncate">
                        {alt.targetArea}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={alt.urgency === "CRITICAL" ? "critical" : alt.urgency === "HIGH" ? "warning" : "neutral"}
                          size="sm"
                        >
                          {alt.urgency}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={alt.status} />
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        {alt.sentAt
                          ? new Date(alt.sentAt).toLocaleString("id-ID", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })
                          : "Belum disiarkan"}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {canManageAlerts && alt.status === "DRAFT" && (
                          <Button
                            variant="primary"
                            size="sm"
                            className="bg-red-600 hover:bg-red-700"
                            onClick={async () => {
                              await sendAlert(alt.id, { id: user?.id || "off-01", name: user?.name || "Officer" });
                              await refresh();
                            }}
                          >
                            Siarkan (Send)
                          </Button>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedAlertForDetail(alt)}
                        >
                          Rincian
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Modal Detail Alert */}
      {selectedAlertForDetail && (
        <AlertDetailModal
          isOpen={!!selectedAlertForDetail}
          onClose={() => setSelectedAlertForDetail(null)}
          alert={selectedAlertForDetail}
          isOfficer={canManageAlerts}
          onResolve={async (id) => {
            await resolveAlert(id, "Status darurat telah dicabut dan kondisi wilayah kembali terkendali.", { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
        />
      )}

      {/* Modal Create Alert */}
      {isCreateModalOpen && (
        <CreateAlertModal
          isOpen={isCreateModalOpen}
          onClose={() => {
            setIsCreateModalOpen(false);
            setInsightInitialData(undefined);
            setSelectedInsightIncidentId(undefined);
          }}
          defaultIncidentId={selectedInsightIncidentId}
          initialData={insightInitialData}
          incidents={incidents.map((i) => ({ id: i.id, title: i.title }))}
          onSubmit={async (dto, sendImmediately) => {
            const newAlert = await createAlert(dto, {
              id: user?.id || "off-01",
              name: user?.name || "Officer Komando",
            });
            if (sendImmediately) {
              await sendAlert(newAlert.id, {
                id: user?.id || "off-01",
                name: user?.name || "Officer Komando",
              });
            }
            await refresh();
          }}
        />
      )}
    </DashboardShell>
  );
}
