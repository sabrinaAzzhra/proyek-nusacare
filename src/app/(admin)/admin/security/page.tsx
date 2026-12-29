"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Unlock,
  Users,
  Activity,
  CheckCircle2,
  Clock,
  KeyRound,
} from "lucide-react";

export default function AdminSecurityPage() {
  const { securityPolicy, unlockAccount, updateSecurity, logAudit, isLoading } = useAdministration();
  const { user } = useAuth();

  const [unlockingUserId, setUnlockingUserId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Rate limit edit state
  const [isEditingRateLimit, setIsEditingRateLimit] = useState(false);
  const [apiLimit, setApiLimit] = useState<number>(securityPolicy?.rateLimitConfig.apiRequestsPerMin || 120);
  const [reportLimit, setReportLimit] = useState<number>(securityPolicy?.rateLimitConfig.reportRateLimitPerHour || 10);
  const [isSavingRateLimit, setIsSavingRateLimit] = useState(false);

  if (isLoading || !securityPolicy) {
    return (
      <DashboardShell>
        <div className="flex flex-col items-center justify-center p-12 space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Memuat status keamanan platform...</p>
        </div>
      </DashboardShell>
    );
  }

  const handleUnlock = async (userId: string, email: string) => {
    try {
      setUnlockingUserId(userId);
      setErrorMessage(null);
      await unlockAccount(userId);

      await logAudit({
        actorId: user?.id || "admin-01",
        actorName: user?.name || "Super Admin",
        actorRole: user?.role || "admin",
        action: "ACCOUNT_UNLOCK",
        objectType: "User",
        objectId: userId,
        oldValue: "LOCKED",
        newValue: "ACTIVE",
        result: "SUCCESS",
      });

      setSuccessMessage(`Akun ${email} berhasil dipulihkan dari status lockout.`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal membuka kunci akun");
    } finally {
      setUnlockingUserId(null);
    }
  };

  const handleSaveRateLimit = async () => {
    try {
      setIsSavingRateLimit(true);
      setErrorMessage(null);

      await updateSecurity({
        rateLimitConfig: {
          apiRequestsPerMin: Number(apiLimit),
          reportRateLimitPerHour: Number(reportLimit),
        },
      });

      await logAudit({
        actorId: user?.id || "admin-01",
        actorName: user?.name || "Super Admin",
        actorRole: user?.role || "admin",
        action: "CONFIG_CHANGE",
        objectType: "SecurityPolicy",
        objectId: "rate_limit",
        newValue: JSON.stringify({ apiRequestsPerMin: apiLimit, reportRateLimitPerHour: reportLimit }),
        result: "SUCCESS",
      });

      setIsEditingRateLimit(false);
      setSuccessMessage("Konfigurasi rate-limiting berhasil diperbarui.");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal memperbarui konfigurasi");
    } finally {
      setIsSavingRateLimit(false);
    }
  };

  const statusBadge = () => {
    switch (securityPolicy.status) {
      case "OPTIMAL":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 gap-1.5 py-1 px-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Keamanan Optimal (Terkendali)
          </Badge>
        );
      case "ATTENTION":
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-200 gap-1.5 py-1 px-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Perlu Perhatian (Attention)
          </Badge>
        );
      case "ALERT":
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-200 gap-1.5 py-1 px-3">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            Siaga Keamanan (Security Alert)
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-slate-600">
            Tersedia
          </Badge>
        );
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pusat Keamanan & Akses (Security Governance)</h1>
            <p className="text-sm text-slate-500 mt-1">
              Pemantauan status keamanan autentikasi, lockout akun, kebijakan laju permintaan, dan insiden keamanan.
            </p>
          </div>
          <div>{statusBadge()}</div>
        </div>

        {/* Feedback Messages */}
        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card>
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Sesi Aktif Saat Ini</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{securityPolicy.activeSessionsCount}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Petugas, Mitra, dan Pengguna aktif</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Akun Terkunci (Lockout)</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{securityPolicy.lockedAccounts.length}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Melebihi batas kegagalan sandi</p>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <Lock className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Insiden Keamanan Terbaru</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{securityPolicy.recentSecurityEvents.length}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Terdeteksi dalam 24 jam terakhir</p>
              </div>
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <Activity className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Locked Accounts Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lock className="w-5 h-5 text-amber-600" />
                  Daftar Akun Terkunci (Account Lockout)
                </CardTitle>
                <p className="text-xs text-slate-500 mt-1">
                  Pengguna yang terkunci otomatis akibat proteksi brute-force sandi. Super Admin dapat memulihkan akses secara manual.
                </p>
              </div>
              <Badge variant="outline" className="text-xs text-slate-600">
                {securityPolicy.lockedAccounts.length} Terkunci
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {securityPolicy.lockedAccounts.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="font-medium text-slate-700">Tidak ada akun yang sedang terkunci</p>
                <p className="text-xs text-slate-400 mt-1">Semua akun pengguna saat ini berada dalam status normal.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Pengguna</th>
                      <th className="py-3 px-4">Waktu Terkunci</th>
                      <th className="py-3 px-4">Alasan Lockout</th>
                      <th className="py-3 px-4 text-right">Aksi Tata Kelola</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {securityPolicy.lockedAccounts.map((acc) => (
                      <tr key={acc.userId} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800">{acc.email}</p>
                          <p className="text-xs text-slate-400">ID: {acc.userId}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-xs">
                          {new Date(acc.lockedAt).toLocaleString("id-ID")}
                        </td>
                        <td className="py-3 px-4 text-slate-700 text-xs">
                          <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 font-normal">
                            {acc.reason}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={unlockingUserId === acc.userId}
                            onClick={() => handleUnlock(acc.userId, acc.email)}
                            className="gap-1.5 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          >
                            {unlockingUserId === acc.userId ? (
                              <div className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
                            )}
                            Buka Kunci (Unlock)
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rate Limiting & API Security Configuration */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-primary" />
                  Konfigurasi Pembatasan Laju Permintaan (Rate Limiting)
                </CardTitle>
                <p className="text-xs text-slate-500 mt-1">
                  Proteksi anti-DDoS dan pembatasan frekuensi pelaporan bencana untuk menjaga stabilitas infrastruktur.
                </p>
              </div>
              {!isEditingRateLimit && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEditingRateLimit(true)}
                  className="text-xs"
                >
                  Ubah Parameter
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Maksimal Permintaan API Global (/min)
                </p>
                {isEditingRateLimit ? (
                  <Input
                    type="number"
                    min={10}
                    max={1000}
                    value={apiLimit}
                    onChange={(e) => setApiLimit(parseInt(e.target.value) || 120)}
                  />
                ) : (
                  <p className="text-2xl font-bold text-slate-900">{securityPolicy.rateLimitConfig.apiRequestsPerMin}</p>
                )}
                <p className="text-xs text-slate-500">Batas frekuensi request per menit per alamat IP pengguna.</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Batas Pembuatan Laporan Warga (/jam)
                </p>
                {isEditingRateLimit ? (
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={reportLimit}
                    onChange={(e) => setReportLimit(parseInt(e.target.value) || 10)}
                  />
                ) : (
                  <p className="text-2xl font-bold text-slate-900">
                    {securityPolicy.rateLimitConfig.reportRateLimitPerHour}
                  </p>
                )}
                <p className="text-xs text-slate-500">Maksimal pengiriman laporan darurat baru oleh tiap akun per jam.</p>
              </div>
            </div>

            {isEditingRateLimit && (
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isSavingRateLimit}
                  onClick={() => {
                    setApiLimit(securityPolicy.rateLimitConfig.apiRequestsPerMin);
                    setReportLimit(securityPolicy.rateLimitConfig.reportRateLimitPerHour);
                    setIsEditingRateLimit(false);
                  }}
                >
                  Batal
                </Button>
                <Button
                  size="sm"
                  disabled={isSavingRateLimit}
                  onClick={handleSaveRateLimit}
                  className="bg-primary text-white"
                >
                  {isSavingRateLimit ? "Menyimpan..." : "Simpan Konfigurasi"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Security Events */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  Log Insiden & Anomali Keamanan Terbaru
                </CardTitle>
                <p className="text-xs text-slate-500 mt-1">
                  Catatan telemetri autentikasi dan kejadian berisiko yang terdeteksi oleh sistem pengawas keamanan.
                </p>
              </div>
              <Badge variant="outline" className="text-xs text-slate-600">
                {securityPolicy.recentSecurityEvents.length} Peristiwa
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {securityPolicy.recentSecurityEvents.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="font-medium text-slate-700">Tidak ada insiden keamanan mencurigakan</p>
                <p className="text-xs text-slate-400 mt-1">Sistem beroperasi aman tanpa ada anomali terdeteksi.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {securityPolicy.recentSecurityEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2 rounded-lg mt-0.5 ${
                          evt.severity === "HIGH"
                            ? "bg-rose-100 text-rose-700"
                            : evt.severity === "MEDIUM"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        <ShieldAlert className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{evt.type}</p>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] uppercase font-bold py-0.5 px-2 ${
                              evt.severity === "HIGH"
                                ? "bg-rose-100 text-rose-800 border-rose-200"
                                : evt.severity === "MEDIUM"
                                ? "bg-amber-100 text-amber-800 border-amber-200"
                                : "bg-blue-100 text-blue-800 border-blue-200"
                            }`}
                          >
                            {evt.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{evt.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(evt.timestamp).toLocaleTimeString("id-ID")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
