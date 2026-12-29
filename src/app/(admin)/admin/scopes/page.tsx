"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { ScopeType } from "@/types/role";
import { Globe, Plus, Trash2, ShieldCheck, MapPin } from "lucide-react";

interface ManagedScopeEntry {
  id: string;
  entityName: string;
  entityType: "OFFICER" | "PARTNER";
  scopeType: ScopeType;
  scopeValue: string;
  isActive: boolean;
  assignedAt: string;
}

const INITIAL_SCOPES: ManagedScopeEntry[] = [
  { id: "scp-1", entityName: "Rian Hidayat (Petugas)", entityType: "OFFICER", scopeType: "province", scopeValue: "Jawa Barat", isActive: true, assignedAt: "2026-08-01" },
  { id: "scp-2", entityName: "Siti Rahmawati (Petugas)", entityType: "OFFICER", scopeType: "province", scopeValue: "DKI Jakarta", isActive: true, assignedAt: "2026-08-10" },
  { id: "scp-3", entityName: "PMI Kota Bandung (Mitra)", entityType: "PARTNER", scopeType: "regency", scopeValue: "Kabupaten Bandung", isActive: true, assignedAt: "2026-08-15" },
  { id: "scp-4", entityName: "Yayasan Medis Tanggap Bencana", entityType: "PARTNER", scopeType: "national", scopeValue: "Indonesia", isActive: true, assignedAt: "2026-07-20" },
  { id: "scp-5", entityName: "Logistik Nusantara Peduli", entityType: "PARTNER", scopeType: "incident", scopeValue: "INC-2026-001 (Banjir Dayeuhkolot)", isActive: false, assignedAt: "2026-09-01" },
];

export default function AdminScopesPage() {
  const { logAudit } = useAdministration();
  const [scopes, setScopes] = useState<ManagedScopeEntry[]>(INITIAL_SCOPES);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [entityName, setEntityName] = useState("");
  const [entityType, setEntityType] = useState<"OFFICER" | "PARTNER">("OFFICER");
  const [scopeType, setScopeType] = useState<ScopeType>("province");
  const [scopeValue, setScopeValue] = useState("");

  const handleCreateScope = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityName || !scopeValue) return;

    const newScope: ManagedScopeEntry = {
      id: `scp-${Date.now()}`,
      entityName,
      entityType,
      scopeType,
      scopeValue,
      isActive: true,
      assignedAt: new Date().toISOString().split("T")[0],
    };

    setScopes((prev) => [newScope, ...prev]);

    logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "ASSIGN_SCOPE",
      objectType: "SCOPE",
      objectId: newScope.id,
      newValue: `${newScope.entityType}:${newScope.entityName} -> ${newScope.scopeType}:${newScope.scopeValue}`,
      result: "SUCCESS",
    });

    setIsModalOpen(false);
    setEntityName("");
    setScopeValue("");
  };

  const handleToggleScope = (scopeId: string) => {
    setScopes((prev) =>
      prev.map((s) => {
        if (s.id !== scopeId) return s;
        const updated = { ...s, isActive: !s.isActive };
        logAudit({
          actorId: "admin-super",
          actorName: "Super Admin NusaCare",
          actorRole: "admin",
          action: updated.isActive ? "ACTIVATE_SCOPE" : "DEACTIVATE_SCOPE",
          objectType: "SCOPE",
          objectId: scopeId,
          oldValue: s.isActive ? "ACTIVE" : "INACTIVE",
          newValue: updated.isActive ? "ACTIVE" : "INACTIVE",
          result: "SUCCESS",
        });
        return updated;
      })
    );
  };

  const handleDeleteScope = (scopeId: string) => {
    const target = scopes.find((s) => s.id === scopeId);
    if (!target) return;

    setScopes((prev) => prev.filter((s) => s.id !== scopeId));

    logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "REMOVE_SCOPE",
      objectType: "SCOPE",
      objectId: scopeId,
      oldValue: `${target.scopeType}:${target.scopeValue}`,
      newValue: "DELETED",
      result: "SUCCESS",
    });
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Scope Management" }]}>
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="h-6 w-6 text-nc-blue-500" />
              <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                Tata Kelola Wilayah Yurisdiksi (Scope Management)
              </h1>
            </div>
            <p className="mt-1 text-sm text-nc-gray">
              Pengaturan batas teritorial dan lingkup akses entitas operasional (Nasional, Provinsi, Kab/Kota, Kasus Insiden, Kampanye, Penugasan).
            </p>
          </div>

          <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm" className="text-xs">
            <Plus className="h-4 w-4 mr-1" /> Alokasikan Scope Baru
          </Button>
        </div>

        {/* Scope Principles Card */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-nc-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Prinsip Integritas Wilayah (In-Scope ALLOW, Out-of-Scope DENY)</p>
            <p className="text-nc-gray mt-0.5">
              Setiap aksi operasional wajib melewati evaluasi wilayah. Petugas dengan scope Jawa Barat tidak dapat mengesahkan laporan di Jawa Tengah. Mitra hanya dapat melihat kasus yang berada dalam lingkup penugasan resminya.
            </p>
          </div>
        </div>

        {/* Table of Scopes */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Subjek / Entitas</th>
                  <th className="py-3 px-4">Tipe Aktor</th>
                  <th className="py-3 px-4">Tipe Scope</th>
                  <th className="py-3 px-4">Nilai Teritorial / Kasus</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {scopes.map((sc) => (
                  <tr key={sc.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-nc-navy">
                      <p>{sc.entityName}</p>
                      <span className="font-mono text-[10px] text-nc-gray">{sc.id}</span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={sc.entityType === "OFFICER" ? "pink" : "purple"} size="sm">
                        {sc.entityType}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono uppercase font-bold text-[11px] text-nc-blue-600">
                        {sc.scopeType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-nc-navy">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" />
                        <span>{sc.scopeValue}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={sc.isActive ? "green" : "default"} size="sm">
                        {sc.isActive ? "AKTIF" : "NONAKTIF"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleScope(sc.id)}
                          className="text-xs"
                        >
                          {sc.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteScope(sc.id)}
                          className="text-xs text-red-600 hover:bg-red-50 p-1.5"
                          title="Hapus Scope"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add Scope Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white border border-nc-border shadow-xl">
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-base font-bold text-nc-navy">
                  Alokasi Scope Yurisdiksi Baru
                </CardTitle>
              </CardHeader>
              <form onSubmit={handleCreateScope} className="p-4 space-y-3.5 text-xs text-nc-navy">
                <div>
                  <label className="block font-bold mb-1">Nama Subjek / Entitas *</label>
                  <input
                    type="text"
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    required
                    placeholder="Nama Petugas atau Nama Mitra..."
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Tipe Entitas *</label>
                  <select
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value as "OFFICER" | "PARTNER")}
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                  >
                    <option value="OFFICER">Petugas Operasional (NusaCare Officer)</option>
                    <option value="PARTNER">Organisasi Mitra Kemanusiaan (Partner)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Tingkat / Jenis Scope *</label>
                  <select
                    value={scopeType}
                    onChange={(e) => setScopeType(e.target.value as ScopeType)}
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                  >
                    <option value="national">National (Seluruh Indonesia)</option>
                    <option value="province">Province (Tingkat Provinsi)</option>
                    <option value="regency">Regency/City (Tingkat Kabupaten/Kota)</option>
                    <option value="incident">Incident (Spesifik Kasus Bencana)</option>
                    <option value="campaign">Campaign (Spesifik Penggalangan)</option>
                    <option value="assignment">Assignment (Berdasarkan Surat Tugas)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Nilai Scope Teritorial / ID Kasus *</label>
                  <input
                    type="text"
                    value={scopeValue}
                    onChange={(e) => setScopeValue(e.target.value)}
                    required
                    placeholder="Contoh: Jawa Barat, Kabupaten Bandung, atau INC-2026-001..."
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                  />
                </div>

                <div className="pt-2 border-t border-nc-border flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsModalOpen(false)}
                    className="text-xs"
                  >
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" size="sm" className="text-xs">
                    Simpan Alokasi Scope
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
