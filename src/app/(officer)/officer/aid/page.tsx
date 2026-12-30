"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAuth } from "@/lib/auth/AuthContext";
import { AidDetailModal } from "@/features/aid/components/AidDetailModal";
import { CreateAidRequestModal } from "@/features/aid/components/CreateAidRequestModal";
import { AidRequest } from "@/types/aid";
import {
  Package,
  PlusCircle,
  AlertTriangle,
} from "lucide-react";

export default function OfficerAidManagementPage() {
  const { user, hasPermission, activeScope, isInScope } = useAuth();
  const canManageAid = hasPermission("aid.manage");

  const {
    requests,
    isLoading,
    refresh,
    createRequest,
    verifyRequest: verifyAidRequest,
    rejectRequest: rejectAidRequest,
    requestInfo: requestAidInfo,
    matchRequest: matchAidRequest,
    assignDelivery: assignAidDelivery,
    startDelivery,
    deliver,
  } = useAidRequests();

  const { incidents } = useIncidents("ALL");

  const [activeTab, setActiveTab] = useState<"all" | "verification" | "matching" | "distribution">("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("ALL");

  const [selectedAidForDetail, setSelectedAidForDetail] = useState<AidRequest | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Filtered Requests with Scope check
  const filteredRequests = requests.filter((req) => {
    // Scope checking: if officer has province/incident scope, match against incident
    if (activeScope && activeScope.type !== "national") {
      const parentInc = incidents.find((i) => i.id === req.incidentId);
      if (parentInc && !isInScope(parentInc.scope)) {
        return false;
      }
    }

    // Tab category filtering
    if (activeTab === "verification") {
      if (req.status !== "SUBMITTED" && req.status !== "UNDER_REVIEW" && req.status !== "NEEDS_INFO") return false;
    } else if (activeTab === "matching") {
      if (req.status !== "VERIFIED") return false;
    } else if (activeTab === "distribution") {
      if (req.status !== "MATCHED" && req.status !== "ASSIGNED" && req.status !== "IN_DELIVERY") return false;
    }

    // Status dropdown
    if (statusFilter !== "ALL" && req.status !== statusFilter) return false;

    // Urgency dropdown
    if (urgencyFilter !== "ALL" && req.urgency !== urgencyFilter) return false;

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        req.id.toLowerCase().includes(q) ||
        req.category.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.requesterName.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  return (
    <DashboardShell>
      <div className="space-y-6 text-left">
        <div>
          <h1 className="text-xl font-bold text-nc-navy">Manajemen Bantuan Logistik (Aid Management)</h1>
          <p className="text-sm text-nc-gray mt-1">Verifikasi permohonan logistik posko, pencocokan sumber daya, penugasan kurir, dan pelacakan pengiriman</p>
        </div>
        {/* Permission Banner if Denied */}
        {!canManageAid && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <div>
              <span className="font-bold block">Akses Terbatas: Hanya Baca</span>
              <p className="mt-0.5">
                Akun Anda tidak memiliki izin <code>aid.manage</code> untuk memverifikasi atau mengalokasikan bantuan.
              </p>
            </div>
          </div>
        )}

        {/* Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
          <div>
            <span className="text-xs text-nc-gray font-medium">Cakupan Operasi Aktif:</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-bold text-sm text-nc-navy">{activeScope?.name || "Nasional (Seluruh Indonesia)"}</span>
              <Badge variant="purple" size="sm">{activeScope?.type || "national"}</Badge>
            </div>
          </div>

          {canManageAid && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              leftIcon={<PlusCircle className="h-4 w-4" />}
            >
              Catat Permohonan Logistik
            </Button>
          )}
        </div>

        {/* Tabs Bar */}
        <div className="flex gap-1 overflow-x-auto border-b border-nc-border pb-px">
          {[
            { id: "all", label: "Semua Permohonan", count: requests.length },
            {
              id: "verification",
              label: "Perlu Verifikasi",
              count: requests.filter((r) => r.status === "SUBMITTED" || r.status === "UNDER_REVIEW" || r.status === "NEEDS_INFO").length,
            },
            {
              id: "matching",
              label: "Siap Dicocokkan (Match)",
              count: requests.filter((r) => r.status === "VERIFIED").length,
            },
            {
              id: "distribution",
              label: "Distribusi & Pengiriman",
              count: requests.filter((r) => r.status === "MATCHED" || r.status === "ASSIGNED" || r.status === "IN_DELIVERY").length,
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
                    ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/30"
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

        {/* Search & Filter Bar */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput
            placeholder="Cari ID bantuan, kategori, pemohon, posko..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />

          <Select
            options={[
              { value: "ALL", label: "Semua Status" },
              { value: "SUBMITTED", label: "Diajukan (Submitted)" },
              { value: "UNDER_REVIEW", label: "Dalam Tinjauan (Under Review)" },
              { value: "NEEDS_INFO", label: "Perlu Revisi / Info (Needs Info)" },
              { value: "VERIFIED", label: "Terverifikasi (Verified)" },
              { value: "MATCHED", label: "Dialokasikan (Matched)" },
              { value: "ASSIGNED", label: "Ditugaskan (Assigned)" },
              { value: "IN_DELIVERY", label: "Sedang Dikirim (In Delivery)" },
              { value: "DELIVERED", label: "Tiba di Posko (Delivered)" },
              { value: "RECEIVED", label: "Diterima Warga (Received)" },
              { value: "REJECTED", label: "Ditolak (Rejected)" },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />

          <Select
            options={[
              { value: "ALL", label: "Semua Urgensi" },
              { value: "CRITICAL", label: "Kritis (Critical)" },
              { value: "HIGH", label: "Tinggi (Mendesak)" },
              { value: "MEDIUM", label: "Sedang (Medium)" },
              { value: "LOW", label: "Rendah (Low)" },
            ]}
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
          />
        </div>

        {/* Operational Table */}
        <Card className="overflow-hidden border border-nc-border shadow-xs">
          {isLoading ? (
            <div className="p-8 space-y-3">
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="p-12 text-center text-xs text-nc-gray">
              <Package className="mx-auto mb-2 h-10 w-10 text-nc-gray/40" />
              <h4 className="text-sm font-bold text-nc-navy">Tidak Ada Data Permohonan Bantuan</h4>
              <p className="mt-1">Tidak ada permohonan logistik yang sesuai dengan filter atau cakupan wilayah aktif Anda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-nc-bg border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">ID Permohonan</th>
                    <th className="py-3 px-4">Kategori & Jumlah</th>
                    <th className="py-3 px-4">Titik Lokasi</th>
                    <th className="py-3 px-4">Pemohon</th>
                    <th className="py-3 px-4">Urgensi</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nc-border">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-nc-bg/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-nc-pink-600">
                        {req.id}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-nc-navy block">{req.category}</span>
                        <span className="text-nc-gray font-medium">{req.quantity} {req.unit}</span>
                      </td>
                      <td className="py-3 px-4 text-nc-navy/90 max-w-[200px] truncate">
                        {req.location}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-nc-navy block">{req.requesterName}</span>
                        <span className="text-nc-gray text-[11px]">{req.requesterRole}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={req.urgency === "CRITICAL" ? "critical" : req.urgency === "HIGH" ? "warning" : "neutral"}
                          size="sm"
                        >
                          {req.urgency}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedAidForDetail(req)}
                        >
                          Rincian & Aksi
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

      {/* Modal Aid Detail & Workflow Operations */}
      {selectedAidForDetail && (
        <AidDetailModal
          isOpen={!!selectedAidForDetail}
          onClose={() => setSelectedAidForDetail(null)}
          request={requests.find((r) => r.id === selectedAidForDetail.id) || selectedAidForDetail}
          isOfficer={canManageAid}
          currentUserId={user?.id}
          onVerify={async (id) => {
            await verifyAidRequest(id, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
          onRequestInfo={async (id, note) => {
            await requestAidInfo(id, note, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
          onReject={async (id, reason) => {
            await rejectAidRequest(id, reason, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
          onMatch={async (id, source) => {
            await matchAidRequest(id, source, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
          onAssign={async (id, courier) => {
            await assignAidDelivery(id, courier, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
          onStartDelivery={async (id) => {
            await startDelivery(id, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
          onDeliver={async (id, proofUrl) => {
            await deliver(id, proofUrl, { id: user?.id || "off-01", name: user?.name || "Officer" });
            await refresh();
          }}
        />
      )}

      {/* Modal Create Aid Request */}
      {isCreateModalOpen && (
        <CreateAidRequestModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          incidentId={incidents[0]?.id || "INC-2026-001"}
          incidentTitle={incidents[0]?.title || "Bencana"}
          onSubmit={async (dto) => {
            await createRequest(dto, {
              id: user?.id || "off-01",
              name: user?.name || "Officer",
              role: "Petugas Lapangan",
            });
            await refresh();
          }}
        />
      )}
    </DashboardShell>
  );
}
