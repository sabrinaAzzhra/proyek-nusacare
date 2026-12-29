"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { useOfficialUpdates } from "@/features/incidents/hooks/useOfficialUpdates";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAuth } from "@/lib/auth/AuthContext";
import { CreateOfficialUpdateModal } from "@/features/incidents/components/CreateOfficialUpdateModal";
import {
  Radio,
  PlusCircle,
  AlertTriangle,
} from "lucide-react";

export default function OfficerIncidentUpdatesPage() {
  const { user, hasPermission, activeScope, isInScope } = useAuth();
  const canManageUpdates = hasPermission("incident_update.create");

  const {
    updates,
    isLoading,
    refresh,
    createUpdate,
    publishUpdate,
  } = useOfficialUpdates();

  const { incidents } = useIncidents("ALL");

  const [activeTab, setActiveTab] = useState<"all" | "published" | "draft">("all");
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Scope & filter check
  const filteredUpdates = updates.filter((upd) => {
    if (activeScope && activeScope.type !== "national") {
      const parentInc = incidents.find((i) => i.id === upd.incidentId);
      if (parentInc && !isInScope(parentInc.scope)) {
        return false;
      }
    }

    if (activeTab === "published" && upd.status !== "PUBLISHED") return false;
    if (activeTab === "draft" && upd.status !== "DRAFT") return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        upd.id.toLowerCase().includes(q) ||
        upd.title.toLowerCase().includes(q) ||
        upd.authorName.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  return (
    <DashboardShell>
      <div className="space-y-6 text-left">
        <div>
          <h1 className="text-xl font-bold text-nc-navy">Pembaruan Resmi Insiden (Official Incident Updates)</h1>
          <p className="text-sm text-nc-gray mt-1">Publikasikan rilis data terverifikasi dan laporan perkembangan penanganan bencana dari posko komando</p>
        </div>
        {!canManageUpdates && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <div>
              <span className="font-bold block">Akses Terbatas: Hanya Baca</span>
              <p className="mt-0.5">
                Akun Anda tidak memiliki izin <code>incident_update.create</code> untuk menerbitkan rilis resmi.
              </p>
            </div>
          </div>
        )}

        {/* Operational Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
          <div>
            <span className="text-xs text-nc-gray font-medium">Cakupan Wilayah Operasi:</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-bold text-sm text-nc-navy">{activeScope?.name || "Nasional (Seluruh Indonesia)"}</span>
              <Badge variant="purple" size="sm">{activeScope?.type || "national"}</Badge>
            </div>
          </div>

          {canManageUpdates && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              leftIcon={<PlusCircle className="h-4 w-4" />}
            >
              Terbitkan Update Resmi
            </Button>
          )}
        </div>

        {/* Tabs Bar */}
        <div className="flex gap-1 overflow-x-auto border-b border-nc-border pb-px">
          {[
            { id: "all", label: "Semua Update", count: updates.length },
            {
              id: "published",
              label: "Dipublikasikan Resmi",
              count: updates.filter((u) => u.status === "PUBLISHED").length,
            },
            {
              id: "draft",
              label: "Draf Pembaruan",
              count: updates.filter((u) => u.status === "DRAFT").length,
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

        {/* Search */}
        <div className="max-w-md">
          <SearchInput
            placeholder="Cari ID, judul rilis, atau nama petugas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />
        </div>

        {/* Table of Updates */}
        <Card className="overflow-hidden border border-nc-border shadow-xs">
          {isLoading ? (
            <div className="p-8 space-y-3">
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
              <div className="h-10 rounded bg-nc-navy/5 animate-pulse" />
            </div>
          ) : filteredUpdates.length === 0 ? (
            <div className="p-12 text-center text-xs text-nc-gray">
              <Radio className="mx-auto mb-2 h-10 w-10 text-nc-gray/40" />
              <h4 className="text-sm font-bold text-nc-navy">Tidak Ada Rilis Update Resmi</h4>
              <p className="mt-1">Belum ada pembaruan situasi yang sesuai dengan filter wilayah aktif.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-nc-bg border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">ID Update</th>
                    <th className="py-3 px-4">Judul Pembaruan Resmi</th>
                    <th className="py-3 px-4">Insiden Terkait</th>
                    <th className="py-3 px-4">Otoritas Pembuat</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Waktu Publikasi</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nc-border">
                  {filteredUpdates.map((upd) => (
                    <tr key={upd.id} className="hover:bg-nc-bg/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-nc-pink-600">
                        {upd.id}
                      </td>
                      <td className="py-3 px-4 max-w-[280px]">
                        <span className="font-bold text-nc-navy block leading-snug">{upd.title}</span>
                        <span className="text-nc-gray text-[11px] line-clamp-1 mt-0.5">{upd.content}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-nc-gray font-medium">
                        {upd.incidentId}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-nc-navy block">{upd.authorName}</span>
                        <span className="text-nc-gray text-[11px]">{upd.authorRole}</span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={upd.status} />
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        {new Date(upd.publishedAt || upd.createdAt).toLocaleString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {canManageUpdates && upd.status === "DRAFT" && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={async () => {
                              await publishUpdate(upd.id, {
                                id: user?.id || "off-01",
                                name: user?.name || "Officer",
                                role: "NusaCare Officer",
                              });
                              await refresh();
                            }}
                          >
                            Publikasikan
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Modal Create Update */}
      {isCreateModalOpen && (
        <CreateOfficialUpdateModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          incidentId={incidents[0]?.id || "INC-2026-001"}
          incidentTitle={incidents[0]?.title || "Bencana"}
          onSubmit={async (dto) => {
            await createUpdate(dto, {
              id: user?.id || "off-01",
              name: user?.name || "Officer",
              role: "NusaCare Officer",
            });
            await refresh();
          }}
        />
      )}
    </DashboardShell>
  );
}
