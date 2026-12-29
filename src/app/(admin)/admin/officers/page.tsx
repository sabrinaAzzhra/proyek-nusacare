"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { AdminOfficer } from "@/types/administration";
import { CanonicalPermission, Scope } from "@/types/role";
import { UserCheck, Search, Plus, Edit } from "lucide-react";

const OFFICER_PERMISSIONS: CanonicalPermission[] = [
  "report.review",
  "report.verify",
  "evidence.request",
  "incident.create",
  "incident.manage",
  "assessment.manage",
  "donation_campaign.create",
  "donation_campaign.manage",
  "donation_finance.manage",
  "volunteer_campaign.create",
  "volunteer.manage",
  "aid.manage",
  "aid_tracking.update",
  "incident_update.create",
  "emergency_alert.create",
  "forum.moderate",
  "analytics.operational.view",
  "field_task.manage",
];

export default function AdminOfficersPage() {
  const { officers, createOfficer, updateOfficer, setOfficerStatus, isLoading } = useAdministration();
  const [activeTab, setActiveTab] = useState<"ALL" | "ACTIVE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOfficer, setEditingOfficer] = useState<AdminOfficer | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [scopeProvince, setScopeProvince] = useState("Jawa Barat");
  const [selectedPermissions, setSelectedPermissions] = useState<CanonicalPermission[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredOfficers = officers.filter((o) => {
    if (activeTab === "ACTIVE" && o.status !== "ACTIVE") return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.name.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.phone.includes(q) ||
        o.scopes.some((s) => s.name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleOpenCreateModal = () => {
    setEditingOfficer(null);
    setName("");
    setEmail("");
    setPhone("");
    setScopeProvince("Jawa Barat");
    setSelectedPermissions([
      "report.review",
      "report.verify",
      "incident.create",
      "incident.manage",
      "assessment.manage",
    ]);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (officer: AdminOfficer) => {
    setEditingOfficer(officer);
    setName(officer.name);
    setEmail(officer.email);
    setPhone(officer.phone);
    setScopeProvince(officer.scopes[0]?.name || "Jawa Barat");
    setSelectedPermissions(officer.permissions);
    setIsModalOpen(true);
  };

  const handleTogglePermission = (perm: CanonicalPermission) => {
    setSelectedPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSaveOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const scopes: Scope[] = [{ type: "province", name: scopeProvince }];
      if (editingOfficer) {
        await updateOfficer(editingOfficer.id, {
          name,
          email,
          phone,
          scopes,
          permissions: selectedPermissions,
        });
      } else {
        await createOfficer({
          id: `officer-${Date.now()}`,
          name,
          email,
          phone,
          role: "officer",
          status: "ACTIVE",
          permissions: selectedPermissions,
          scopes,
          assignedFunctions: ["Operasional Darurat"],
        });
      }
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (officer: AdminOfficer) => {
    const newStatus = officer.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await setOfficerStatus(officer.id, newStatus);
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Petugas NusaCare" }]}>
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="h-6 w-6 text-nc-pink-500" />
              <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                Tata Kelola Petugas NusaCare
              </h1>
            </div>
            <p className="mt-1 text-sm text-nc-gray">
              Penetapan hak akses operasional (permissions) dan yurisdiksi wilayah (scope) bagi seluruh petugas tanggap bencana.
            </p>
          </div>

          <Button onClick={handleOpenCreateModal} variant="primary" size="sm" className="text-xs">
            <Plus className="h-4 w-4 mr-1" /> Tambah Petugas Baru
          </Button>
        </div>

        {/* Tab & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex border-b border-nc-border">
            {(["ALL", "ACTIVE"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] ${
                  activeTab === tab
                    ? "border-nc-pink-500 text-nc-pink-500"
                    : "border-transparent text-nc-gray hover:text-nc-navy"
                }`}
              >
                {tab === "ALL" && `Semua Petugas (${officers.length})`}
                {tab === "ACTIVE" && `Aktif (${officers.filter((o) => o.status === "ACTIVE").length})`}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-nc-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, wilayah..."
              className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-pink-500 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Table */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Nama Petugas</th>
                  <th className="py-3 px-4">Kontak Resmi</th>
                  <th className="py-3 px-4">Wilayah Tugas (Scope)</th>
                  <th className="py-3 px-4">Wewenang (Permissions)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Memuat data petugas...
                    </td>
                  </tr>
                ) : filteredOfficers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Tidak ada petugas yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredOfficers.map((off) => (
                    <tr key={off.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-nc-navy">
                        <p>{off.name}</p>
                        <span className="font-mono text-[10px] text-nc-gray">{off.id}</span>
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        <p>{off.email}</p>
                        <p className="text-[11px] font-mono text-nc-navy">{off.phone}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {off.scopes.map((s, idx) => (
                            <Badge key={idx} variant="blue" size="sm">
                              {s.name}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-nc-navy">{off.permissions.length} wewenang</span>
                        <p className="text-[10px] text-nc-gray truncate max-w-xs">
                          {off.permissions.slice(0, 3).join(", ")}
                          {off.permissions.length > 3 ? ` +${off.permissions.length - 3}` : ""}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={off.status === "ACTIVE" ? "green" : "pink"} size="sm">
                          {off.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenEditModal(off)}
                            className="text-xs"
                          >
                            <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant={off.status === "ACTIVE" ? "outline" : "primary"}
                            onClick={() => handleToggleStatus(off)}
                            className={`text-xs ${
                              off.status === "ACTIVE" ? "text-red-600 border-red-200" : "text-green-600 border-green-200"
                            }`}
                          >
                            {off.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Create / Edit Officer Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl bg-white border border-nc-border shadow-xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-base font-bold text-nc-navy">
                  {editingOfficer ? "Edit Profil & Wewenang Petugas" : "Tambah Petugas NusaCare Baru"}
                </CardTitle>
              </CardHeader>
              <form onSubmit={handleSaveOfficer} className="p-4 space-y-4 text-xs text-nc-navy">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Nama Lengkap Petugas *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Nama lengkap..."
                      className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Email Resmi (@nusacare.id) *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="officer@nusacare.id"
                      className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-pink-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Nomor Kontak / WhatsApp *</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="0811..."
                      className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Wilayah Yurisdiksi (Scope) *</label>
                    <select
                      value={scopeProvince}
                      onChange={(e) => setScopeProvince(e.target.value)}
                      className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-pink-500"
                    >
                      <option value="Jawa Barat">Jawa Barat</option>
                      <option value="DKI Jakarta">DKI Jakarta</option>
                      <option value="Jawa Tengah">Jawa Tengah</option>
                      <option value="Jawa Timur">Jawa Timur</option>
                      <option value="Sumatera Barat">Sumatera Barat</option>
                    </select>
                  </div>
                </div>

                {/* Canonical Permissions Grid */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block font-bold">Wewenang Hak Akses (Permissions) *</label>
                    <span className="text-[11px] text-nc-gray">
                      {selectedPermissions.length} dipilih
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-nc-border max-h-48 overflow-y-auto">
                    {OFFICER_PERMISSIONS.map((perm) => (
                      <label
                        key={perm}
                        className="flex items-center gap-2 p-1.5 rounded hover:bg-white cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(perm)}
                          onChange={() => handleTogglePermission(perm)}
                          className="rounded border-nc-border text-nc-pink-500 focus:ring-nc-pink-500"
                        />
                        <span className="font-mono text-[11px]">{perm}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-nc-border flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsModalOpen(false)}
                    className="text-xs"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={isSubmitting || selectedPermissions.length === 0}
                    className="text-xs"
                  >
                    {isSubmitting ? "Menyimpan..." : "Simpan Data Petugas"}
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
