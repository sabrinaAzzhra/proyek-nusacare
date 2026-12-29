"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePartners } from "@/features/partners/hooks/usePartners";
import { PartnerOrganization, PartnerStatus } from "@/types/partner";
import { CanonicalPermission } from "@/types/role";
import {
  Building2,
  Search,
  Key,
  Eye,
} from "lucide-react";

const PARTNER_CANONICAL_PERMISSIONS: CanonicalPermission[] = [
  "partner.verification",
  "partner.assessment",
  "partner.volunteer",
  "partner.distribution",
  "partner.update",
  "partner.aid_fulfillment",
];

export default function AdminPartnersPage() {
  const {
    partners,
    verifyPartner,
    updatePermissions,
    setStatus,
    isLoading,
  } = usePartners();

  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "ACTIVE" | "SUSPENDED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedPartner, setSelectedPartner] = useState<PartnerOrganization | null>(null);
  const [modalMode, setModalMode] = useState<"DETAIL" | "VERIFY" | "PERMISSIONS" | "STATUS" | null>(null);

  // Form states for modals
  const [verificationNotes, setVerificationNotes] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<CanonicalPermission[]>([]);
  const [targetStatus, setTargetStatus] = useState<PartnerStatus>("ACTIVE");
  const [statusReason, setStatusReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredPartners = partners.filter((p) => {
    if (activeTab === "PENDING" && p.status !== "PENDING_VERIFICATION") return false;
    if (activeTab === "ACTIVE" && p.status !== "ACTIVE") return false;
    if (activeTab === "SUSPENDED" && p.status !== "SUSPENDED") return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.contactPerson.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.province.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenVerifyModal = (partner: PartnerOrganization) => {
    setSelectedPartner(partner);
    setVerificationNotes("");
    setSelectedPerms([
      "partner.verification",
      "partner.assessment",
      "partner.distribution",
    ]);
    setModalMode("VERIFY");
  };

  const handleOpenPermissionsModal = (partner: PartnerOrganization) => {
    setSelectedPartner(partner);
    setSelectedPerms(partner.permissions);
    setModalMode("PERMISSIONS");
  };

  const handleOpenStatusModal = (partner: PartnerOrganization, status: PartnerStatus) => {
    setSelectedPartner(partner);
    setTargetStatus(status);
    setStatusReason("");
    setModalMode("STATUS");
  };

  const handleConfirmVerification = async (approved: boolean) => {
    if (!selectedPartner) return;
    setIsSubmitting(true);
    try {
      await verifyPartner({
        partnerId: selectedPartner.id,
        approved,
        notes: verificationNotes || (approved ? "Terverifikasi memenuhi syarat legalitas dan kapabilitas respon bencana." : "Berkas belum memenuhi kriteria."),
        permissions: approved ? selectedPerms : [],
      });
      setModalMode(null);
      setSelectedPartner(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedPartner) return;
    setIsSubmitting(true);
    try {
      await updatePermissions(selectedPartner.id, selectedPerms);
      setModalMode(null);
      setSelectedPartner(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedPartner) return;
    setIsSubmitting(true);
    try {
      await setStatus(selectedPartner.id, targetStatus, statusReason);
      setModalMode(null);
      setSelectedPartner(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Organisasi Mitra" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-nc-purple-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Tata Kelola Mitra Kemanusiaan (Partners)
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Pengawasan permohonan kemitraan, verifikasi legalitas organisasi, penetapan wewenang operasional, dan penangguhan akses.
          </p>
        </div>

        {/* Tab & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex border-b border-nc-border">
            {(["ALL", "PENDING", "ACTIVE", "SUSPENDED"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] ${
                  activeTab === tab
                    ? "border-nc-purple-500 text-nc-purple-500"
                    : "border-transparent text-nc-gray hover:text-nc-navy"
                }`}
              >
                {tab === "ALL" && `Semua Mitra (${partners.length})`}
                {tab === "PENDING" && `Menunggu Verifikasi (${partners.filter((p) => p.status === "PENDING_VERIFICATION").length})`}
                {tab === "ACTIVE" && `Aktif (${partners.filter((p) => p.status === "ACTIVE").length})`}
                {tab === "SUSPENDED" && `Ditangguhkan (${partners.filter((p) => p.status === "SUSPENDED").length})`}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-nc-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari organisasi, kontak, wilayah..."
              className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-purple-500 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Partners Table */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Organisasi Mitra</th>
                  <th className="py-3 px-4">Tipe & Legalitas</th>
                  <th className="py-3 px-4">Wilayah & Kontak</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Wewenang Operasional</th>
                  <th className="py-3 px-4 text-right">Aksi Tata Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Memuat data mitra...
                    </td>
                  </tr>
                ) : filteredPartners.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Tidak ada data mitra yang sesuai.
                    </td>
                  </tr>
                ) : (
                  filteredPartners.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-nc-navy">
                        <p>{p.name}</p>
                        <span className="font-mono text-[10px] text-nc-gray">{p.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="purple" size="sm">{p.type}</Badge>
                        <p className="text-[11px] font-mono text-nc-gray mt-0.5">{p.registrationNumber}</p>
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        <p className="font-bold text-nc-navy">{p.province}</p>
                        <p className="text-[11px]">{p.contactPerson} ({p.phone})</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            p.status === "ACTIVE"
                              ? "green"
                              : p.status === "PENDING_VERIFICATION"
                              ? "purple"
                              : "pink"
                          }
                          size="sm"
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-nc-navy">{p.permissions.length} wewenang</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.permissions.slice(0, 2).map((perm, idx) => (
                            <Badge key={idx} variant="default" size="sm">
                              {perm.replace("partner.", "")}
                            </Badge>
                          ))}
                          {p.permissions.length > 2 && (
                            <span className="text-[10px] text-nc-gray">+{p.permissions.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedPartner(p);
                              setModalMode("DETAIL");
                            }}
                            className="text-xs p-1.5"
                            title="Detail Mitra"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {p.status === "PENDING_VERIFICATION" ? (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleOpenVerifyModal(p)}
                              className="text-xs"
                            >
                              Verifikasi Berkas
                            </Button>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenPermissionsModal(p)}
                                className="text-xs"
                              >
                                <Key className="h-3.5 w-3.5 mr-1" /> Wewenang
                              </Button>

                              {p.status === "ACTIVE" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenStatusModal(p, "SUSPENDED")}
                                  className="text-xs text-red-600 border-red-200"
                                >
                                  Tangguhkan
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenStatusModal(p, "ACTIVE")}
                                  className="text-xs text-green-600 border-green-200"
                                >
                                  Aktifkan
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Modal: Verification / Detail / Permissions / Status */}
        {selectedPartner && modalMode && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-white border border-nc-border shadow-xl">
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-base font-bold text-nc-navy">
                  {modalMode === "DETAIL" && "Detail Profil Organisasi Mitra"}
                  {modalMode === "VERIFY" && "Verifikasi Permohonan Kemitraan"}
                  {modalMode === "PERMISSIONS" && "Atur Wewenang Hak Akses Mitra"}
                  {modalMode === "STATUS" && `Ubah Status Menjadi ${targetStatus}`}
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-4 space-y-4 text-xs text-nc-navy">
                <div className="bg-slate-50 p-3 rounded-lg space-y-1">
                  <p><strong>Nama:</strong> {selectedPartner.name}</p>
                  <p><strong>Tipe:</strong> {selectedPartner.type}</p>
                  <p><strong>No. Registrasi:</strong> {selectedPartner.registrationNumber}</p>
                  <p><strong>Kontak PIC:</strong> {selectedPartner.contactPerson} ({selectedPartner.email})</p>
                  <p><strong>Wilayah:</strong> {selectedPartner.province}</p>
                </div>

                {/* VERIFY MODE */}
                {modalMode === "VERIFY" && (
                  <div className="space-y-3">
                    <div>
                      <p className="font-bold mb-1">Pilih Hak Akses Operasional Awal:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-nc-border">
                        {PARTNER_CANONICAL_PERMISSIONS.map((perm) => (
                          <label key={perm} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedPerms.includes(perm)}
                              onChange={() =>
                                setSelectedPerms((prev) =>
                                  prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
                                )
                              }
                              className="rounded border-nc-border text-nc-purple-500 focus:ring-nc-purple-500"
                            />
                            <span className="font-mono text-[11px]">{perm}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold mb-1">Catatan Hasil Verifikasi Organisasi:</label>
                      <textarea
                        value={verificationNotes}
                        onChange={(e) => setVerificationNotes(e.target.value)}
                        placeholder="Contoh: Dokumen legalitas dan akreditasi respon darurat telah divalidasi..."
                        rows={3}
                        className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-purple-500"
                      />
                    </div>
                  </div>
                )}

                {/* PERMISSIONS MODE */}
                {modalMode === "PERMISSIONS" && (
                  <div className="space-y-3">
                    <p className="text-nc-gray">
                      Centang wewenang khusus yang didelegasikan kepada organisasi mitra ini:
                    </p>
                    <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-nc-border">
                      {PARTNER_CANONICAL_PERMISSIONS.map((perm) => (
                        <label key={perm} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                          <input
                            type="checkbox"
                            checked={selectedPerms.includes(perm)}
                            onChange={() =>
                              setSelectedPerms((prev) =>
                                prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
                              )
                            }
                            className="rounded border-nc-border text-nc-purple-500 focus:ring-nc-purple-500"
                          />
                          <div>
                            <span className="font-mono font-bold text-xs">{perm}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* STATUS MODE */}
                {modalMode === "STATUS" && (
                  <div className="space-y-2">
                    <p className="text-nc-gray">
                      Perubahan status ke <strong>{targetStatus}</strong> akan langsung mempengaruhi izin akses operasional akun mitra. Catatan penugasan historis tetap dipertahankan.
                    </p>
                    <textarea
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                      placeholder="Alasan perubahan status..."
                      rows={2}
                      className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-purple-500"
                    />
                  </div>
                )}

                {/* DETAIL MODE */}
                {modalMode === "DETAIL" && (
                  <div className="space-y-2 border-t border-nc-border pt-2">
                    <p><strong>Alamat:</strong> {selectedPartner.address}</p>
                    <p><strong>Catatan Verifikasi:</strong> {selectedPartner.verificationNotes || "Belum ada catatan"}</p>
                    <p><strong>Terdaftar Pada:</strong> {new Date(selectedPartner.createdAt).toLocaleDateString("id-ID")}</p>
                    <div>
                      <strong>Wewenang Aktif:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedPartner.permissions.map((pm, idx) => (
                          <Badge key={idx} variant="default" size="sm">{pm}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal Buttons */}
                <div className="pt-3 border-t border-nc-border flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setModalMode(null);
                      setSelectedPartner(null);
                    }}
                    disabled={isSubmitting}
                    className="text-xs"
                  >
                    Tutup
                  </Button>

                  {modalMode === "VERIFY" && (
                    <>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleConfirmVerification(false)}
                        disabled={isSubmitting}
                        className="text-xs"
                      >
                        Tolak Permohonan
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleConfirmVerification(true)}
                        disabled={isSubmitting}
                        className="text-xs"
                      >
                        Setujui & Aktifkan
                      </Button>
                    </>
                  )}

                  {modalMode === "PERMISSIONS" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={handleSavePermissions}
                      disabled={isSubmitting}
                      className="text-xs"
                    >
                      Simpan Perubahan Wewenang
                    </Button>
                  )}

                  {modalMode === "STATUS" && (
                    <Button
                      size="sm"
                      variant={targetStatus === "SUSPENDED" ? "danger" : "primary"}
                      onClick={handleConfirmStatusChange}
                      disabled={isSubmitting}
                      className="text-xs"
                    >
                      Konfirmasi Ubah Status
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
