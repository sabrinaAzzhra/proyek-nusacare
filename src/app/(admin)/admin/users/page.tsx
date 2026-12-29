"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { AdminUser } from "@/types/administration";
import { Users, Search, Eye, UserX, UserCheck, Trash2, Sparkles } from "lucide-react";

export default function AdminUsersPage() {
  const { users, setUserStatus, deleteUser, purgeExpiredUsers, isLoading } = useAdministration();
  const [activeTab, setActiveTab] = useState<"ALL" | "ACTIVE" | "PENDING" | "SUSPENDED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [actionType, setActionType] = useState<"SUSPEND" | "ACTIVATE" | "VIEW" | "DELETE" | null>(null);
  const [suspensionReason, setSuspensionReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [purgeNotice, setPurgeNotice] = useState<string | null>(null);

  const filteredUsers = users.filter((u) => {
    if (activeTab === "ACTIVE" && u.status !== "ACTIVE") return false;
    if (activeTab === "PENDING" && u.status !== "PENDING_VERIFICATION") return false;
    if (activeTab === "SUSPENDED" && u.status !== "SUSPENDED") return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q)
      );
    }
    return true;
  });

  const handleConfirmAction = async () => {
    if (!selectedUser || !actionType) return;
    setIsProcessing(true);
    try {
      if (actionType === "SUSPEND") {
        await setUserStatus(selectedUser.id, "SUSPENDED", suspensionReason || "Penangguhan administratif oleh Super Admin");
      } else if (actionType === "ACTIVATE") {
        await setUserStatus(selectedUser.id, "ACTIVE");
      } else if (actionType === "DELETE") {
        await deleteUser(selectedUser.id);
      }
      setSelectedUser(null);
      setActionType(null);
      setSuspensionReason("");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePurgeExpired = async () => {
    setIsProcessing(true);
    try {
      const count = await purgeExpiredUsers();
      setPurgeNotice(
        count > 0
          ? `Berhasil membersihkan ${count} email pendaftaran yang belum/tidak memasukkan OTP.`
          : "Database bersih. Tidak ada email pendaftaran kedaluwarsa yang tersisa."
      );
      setTimeout(() => setPurgeNotice(null), 4000);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Pengguna" }]}>
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6 text-nc-blue-500" />
              <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                Manajemen Pengguna Warga
              </h1>
            </div>
            <p className="mt-1 text-sm text-nc-gray">
              Pengawasan status akun publik, penghapusan email belum verifikasi OTP, dan pemulihan akses warga.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handlePurgeExpired}
            disabled={isProcessing}
            className="text-xs self-start sm:self-auto border-nc-border"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5 text-nc-red" />
            Bersihkan Email Belum OTP
          </Button>
        </div>

        {purgeNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-xs text-emerald-800 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{purgeNotice}</span>
          </div>
        )}

        {/* Tab Selection and Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex border-b border-nc-border overflow-x-auto">
            {(["ALL", "ACTIVE", "PENDING", "SUSPENDED"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] whitespace-nowrap ${
                  activeTab === tab
                    ? "border-nc-blue-500 text-nc-blue-500"
                    : "border-transparent text-nc-gray hover:text-nc-navy"
                }`}
              >
                {tab === "ALL" && `Semua Pengguna (${users.length})`}
                {tab === "ACTIVE" && `Aktif (${users.filter((u) => u.status === "ACTIVE").length})`}
                {tab === "PENDING" && `Menunggu OTP (${users.filter((u) => u.status === "PENDING_VERIFICATION").length})`}
                {tab === "SUSPENDED" && `Ditangguhkan (${users.filter((u) => u.status === "SUSPENDED").length})`}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-nc-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, no HP..."
              className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-blue-500 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Table of Users */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Pengguna</th>
                  <th className="py-3 px-4">Kontak (Privasi)</th>
                  <th className="py-3 px-4">Role Baku</th>
                  <th className="py-3 px-4">Status Akun</th>
                  <th className="py-3 px-4">Terdaftar</th>
                  <th className="py-3 px-4 text-right">Aksi Tata Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Memuat data pengguna...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-nc-gray">
                      Tidak ada pengguna yang cocok dengan kriteria filter.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-nc-navy">
                        <div>
                          <p>{u.name}</p>
                          <span className="font-mono text-[10px] text-nc-gray">{u.id}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        <div>
                          <p>{u.email}</p>
                          <p className="text-[11px] font-mono text-nc-navy">{u.phone.slice(0, 4)}****{u.phone.slice(-3)}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="blue" size="sm">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            u.status === "ACTIVE"
                              ? "green"
                              : u.status === "PENDING_VERIFICATION"
                              ? "warning"
                              : "pink"
                          }
                          size="sm"
                        >
                          {u.status === "PENDING_VERIFICATION" ? "Menunggu OTP" : u.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-nc-gray">
                        {new Date(u.joinedAt).toLocaleDateString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedUser(u);
                              setActionType("VIEW");
                            }}
                            className="text-xs p-1.5"
                            title="Lihat Detail"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {u.status === "PENDING_VERIFICATION" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(u);
                                setActionType("DELETE");
                              }}
                              className="text-xs text-red-600 border-red-200 hover:bg-red-50"
                              title="Hapus email yang belum verifikasi OTP dari database"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" /> Hapus Email
                            </Button>
                          ) : u.status === "ACTIVE" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(u);
                                setActionType("SUSPEND");
                                setSuspensionReason("");
                              }}
                              className="text-xs text-red-600 border-red-200 hover:bg-red-50"
                            >
                              <UserX className="h-3.5 w-3.5 mr-1" /> Tangguhkan
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(u);
                                setActionType("ACTIVATE");
                              }}
                              className="text-xs text-green-600 border-green-200 hover:bg-green-50"
                            >
                              <UserCheck className="h-3.5 w-3.5 mr-1" /> Pulihkan
                            </Button>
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

        {/* Action Confirmation Modal */}
        {selectedUser && actionType && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white border border-nc-border shadow-xl">
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-base font-bold text-nc-navy flex items-center gap-2">
                  {actionType === "SUSPEND" && <UserX className="h-5 w-5 text-red-600" />}
                  {actionType === "ACTIVATE" && <UserCheck className="h-5 w-5 text-green-600" />}
                  {actionType === "DELETE" && <Trash2 className="h-5 w-5 text-red-600" />}
                  {actionType === "VIEW" && <Users className="h-5 w-5 text-nc-blue-500" />}
                  {actionType === "SUSPEND" && "Konfirmasi Penangguhan Akun"}
                  {actionType === "ACTIVATE" && "Konfirmasi Pemulihan Akun"}
                  {actionType === "DELETE" && "Hapus Email Belum Terverifikasi"}
                  {actionType === "VIEW" && "Detail Profil Pengguna"}
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-4 space-y-4 text-xs text-nc-navy">
                <div className="bg-slate-50 p-3 rounded-lg space-y-1">
                  <p><strong>Nama:</strong> {selectedUser.name}</p>
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Status Saat Ini:</strong> {selectedUser.status}</p>
                  {selectedUser.suspensionReason && (
                    <p className="text-red-600"><strong>Alasan Ditangguhkan:</strong> {selectedUser.suspensionReason}</p>
                  )}
                </div>

                {actionType === "DELETE" && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800 leading-relaxed">
                    <p className="font-semibold text-red-900 mb-1">🗑️ Hapus dari Database:</p>
                    <p>
                      Apakah Anda yakin ingin menghapus pendaftaran untuk email <strong>{selectedUser.email}</strong>? Pengguna belum memasukkan kode OTP dan akun ini belum aktif. Email akan sepenuhnya dibersihkan dari database.
                    </p>
                  </div>
                )}

                {actionType === "SUSPEND" && (
                  <div>
                    <label className="block font-bold text-nc-navy mb-1">
                      Alasan Penangguhan Akun <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={suspensionReason}
                      onChange={(e) => setSuspensionReason(e.target.value)}
                      placeholder="Masukkan alasan penangguhan (misal: penyalahgunaan laporan palsu)..."
                      required
                      rows={3}
                      className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                    />
                  </div>
                )}

                {actionType === "ACTIVATE" && (
                  <p className="text-nc-gray leading-relaxed">
                    Apakah Anda yakin ingin memulihkan status akun pengguna ini menjadi <strong>AKTIF</strong>? Pengguna akan dapat membuat laporan dan berpartisipasi kembali.
                  </p>
                )}

                <div className="pt-2 flex justify-end gap-2 border-t border-nc-border">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSelectedUser(null);
                      setActionType(null);
                    }}
                    disabled={isProcessing}
                    className="text-xs"
                  >
                    Batal
                  </Button>

                  {actionType !== "VIEW" && (
                    <Button
                      size="sm"
                      variant={actionType === "SUSPEND" || actionType === "DELETE" ? "danger" : "primary"}
                      onClick={handleConfirmAction}
                      disabled={isProcessing || (actionType === "SUSPEND" && !suspensionReason)}
                      className="text-xs"
                    >
                      {isProcessing
                        ? "Memproses..."
                        : actionType === "SUSPEND"
                        ? "Tangguhkan Akun"
                        : actionType === "DELETE"
                        ? "Hapus dari Database"
                        : "Pulihkan Akun"}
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
