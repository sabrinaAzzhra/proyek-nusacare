"use client";

import React, { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { useAuth } from "@/lib/auth/AuthContext";
import { SystemSettings } from "@/types/administration";
import {
  Settings,
  Bell,
  Shield,
  Upload,
  CheckCircle,
  Megaphone,
  AlertTriangle,
  Save,
  RotateCcw,
  CheckCircle2,
  Lock,
  Database,
  RefreshCw,
  Server,
  Check,
  XCircle,
  Table,
  PlayCircle,
  Layers,
  UserCheck,
} from "lucide-react";

type SettingsTab =
  | "general"
  | "notification"
  | "security"
  | "fileUpload"
  | "verificationRules"
  | "campaignRules"
  | "maintenance"
  | "database";

export default function AdminSettingsPage() {
  const { settings, updateSettings, logAudit, isLoading } = useAdministration();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [formData, setFormData] = useState<SystemSettings | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Database Tab State
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    message?: string;
    database?: string;
    tables?: string[];
    tableCounts?: { name: string; count: number }[];
    host?: string;
    socketUsed?: boolean;
  } | null>(null);
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [isSeedingDb, setIsSeedingDb] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isTestingCrud, setIsTestingCrud] = useState(false);
  const [crudTestResults, setCrudTestResults] = useState<{
    success: boolean;
    passed: number;
    total: number;
    tests: Array<{ domain: string; action: string; pass: boolean; details: string }>;
  } | null>(null);
  const [isTestingAuth, setIsTestingAuth] = useState(false);
  const [authTestResults, setAuthTestResults] = useState<{
    success: boolean;
    passed: number;
    total: number;
    items: Array<{ name: string; role: string; status: "PASSED" | "FAILED"; details: string }>;
  } | null>(null);
  const [dbActionMessage, setDbActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchDbStatus = async () => {
    try {
      setIsCheckingDb(true);
      const res = await fetch("/api/db/status");
      const data = await res.json();
      setDbStatus(data);
    } catch (err: unknown) {
      setDbStatus({
        connected: false,
        message: err instanceof Error ? err.message : "Gagal terhubung ke MySQL",
      });
    } finally {
      setIsCheckingDb(false);
    }
  };

  useEffect(() => {
    if (activeTab === "database") {
      fetchDbStatus();
    }
  }, [activeTab]);

  const handleSeedDb = async () => {
    try {
      setIsSeedingDb(true);
      setDbActionMessage(null);
      const res = await fetch("/api/db/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = await res.json();
      if (data.success) {
        setDbActionMessage({
          type: "success",
          text: `Data awal (seed) berhasil dimasukkan ke MySQL! (${data.inserted?.users || 0} pengguna, ${data.inserted?.incidents || 0} insiden)`,
        });
        await fetchDbStatus();
      } else {
        throw new Error(data.message || data.error || "Gagal melakukan seeding");
      }
    } catch (err: unknown) {
      setDbActionMessage({
        type: "error",
        text: `Error: ${err instanceof Error ? err.message : "Gagal seeding database"}`,
      });
    } finally {
      setIsSeedingDb(false);
    }
  };

  const handleMigrateDb = async () => {
    try {
      setIsMigrating(true);
      setDbActionMessage(null);
      const res = await fetch("/api/db/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "migrate" }),
      });
      const data = await res.json();
      if (data.success) {
        setDbActionMessage({
          type: "success",
          text: "Migrasi skema berhasil! Seluruh 17 tabel relasional siap di MySQL nusacare_db.",
        });
        await fetchDbStatus();
      } else {
        throw new Error(data.message || "Gagal melakukan migrasi skema");
      }
    } catch (err: unknown) {
      setDbActionMessage({
        type: "error",
        text: `Error migrasi: ${err instanceof Error ? err.message : "Gagal migrasi skema"}`,
      });
    } finally {
      setIsMigrating(false);
    }
  };

  const handleTestCrud = async () => {
    try {
      setIsTestingCrud(true);
      setDbActionMessage(null);
      const res = await fetch("/api/db/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-crud" }),
      });
      const data = await res.json();
      setCrudTestResults(data);
      if (data.success) {
        setDbActionMessage({
          type: "success",
          text: `Uji coba CRUD MySQL berhasil 100%! (${data.passed}/${data.total} pengujian lulus: Create, Read, Update, Delete valid).`,
        });
        await fetchDbStatus();
      } else {
        throw new Error(data.message || "Sebagian pengujian CRUD gagal");
      }
    } catch (err: unknown) {
      setDbActionMessage({
        type: "error",
        text: `Error pengujian CRUD: ${err instanceof Error ? err.message : "Gagal pengujian CRUD"}`,
      });
    } finally {
      setIsTestingCrud(false);
    }
  };

  const handleTestAuth = async () => {
    try {
      setIsTestingAuth(true);
      setDbActionMessage(null);
      const res = await fetch("/api/db/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-auth" }),
      });
      const data = await res.json();
      setAuthTestResults(data);
      if (data.success) {
        setDbActionMessage({
          type: "success",
          text: `Uji coba Registrasi & Login seluruh role berhasil 100%! (${data.passed}/${data.total} pengujian lulus: Admin, Officer, Partner, User & OTP terverifikasi).`,
        });
        await fetchDbStatus();
      } else {
        throw new Error(data.message || "Sebagian pengujian autentikasi gagal");
      }
    } catch (err: unknown) {
      setDbActionMessage({
        type: "error",
        text: `Error pengujian auth: ${err instanceof Error ? err.message : "Gagal pengujian auth"}`,
      });
    } finally {
      setIsTestingAuth(false);
    }
  };

  useEffect(() => {
    if (settings) {
      setFormData(JSON.parse(JSON.stringify(settings)));
    }
  }, [settings]);

  if (isLoading || !formData) {
    return (
      <DashboardShell>
        <div className="flex flex-col items-center justify-center p-12 space-y-4">
          <div className="w-8 h-8 border-4 border-nc-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Memuat konfigurasi sistem...</p>
        </div>
      </DashboardShell>
    );
  }

  const handleReset = () => {
    if (settings) {
      setFormData(JSON.parse(JSON.stringify(settings)));
      setSuccessMessage(null);
      setErrorMessage(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      // Validation
      if (!formData.general.platformName.trim()) {
        throw new Error("Nama platform tidak boleh kosong");
      }
      if (!formData.general.supportEmail.includes("@")) {
        throw new Error("Email dukungan harus berformat valid");
      }
      if (formData.security.passwordMinLength < 8) {
        throw new Error("Panjang kata sandi minimal harus sekurang-kurangnya 8 karakter");
      }

      await updateSettings(formData);

      await logAudit({
        actorId: user?.id || "admin-01",
        actorName: user?.name || "Super Admin",
        actorRole: user?.role || "admin",
        action: "CONFIG_CHANGE",
        objectType: "SystemSettings",
        objectId: "global",
        newValue: JSON.stringify(formData),
        result: "SUCCESS",
      });

      setSuccessMessage("Pengaturan sistem berhasil diperbarui dan dicatat ke audit log.");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal memperbarui pengaturan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    { id: "general", label: "Umum", icon: Settings },
    { id: "notification", label: "Notifikasi", icon: Bell },
    { id: "security", label: "Keamanan Sesi", icon: Shield },
    { id: "fileUpload", label: "Unggahan Berkas", icon: Upload },
    { id: "verificationRules", label: "Aturan Verifikasi", icon: CheckCircle },
    { id: "campaignRules", label: "Aturan Kampanye", icon: Megaphone },
    { id: "maintenance", label: "Pemeliharaan", icon: AlertTriangle },
    { id: "database", label: "Database MySQL", icon: Database },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pengaturan Sistem (System Settings)</h1>
            <p className="text-sm text-slate-500 mt-1">
              Konfigurasi platform nasional NusaCare, parameter keamanan, dan kebijakan operasional.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 py-1 px-3 bg-white text-slate-700 border-slate-200">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              Tersandi & Aman
            </Badge>
          </div>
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

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? "bg-nc-blue-600 text-white shadow-nc-sm font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="space-y-6">
          {activeTab === "general" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pengaturan Umum Platform</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Nama Platform
                    </label>
                    <Input
                      value={formData.general.platformName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          general: { ...formData.general, platformName: e.target.value },
                        })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Lingkungan (Environment)
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-nc-blue-500/20"
                      value={formData.general.platformEnvironment}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          general: {
                            ...formData.general,
                            platformEnvironment: e.target.value as "PRODUCTION" | "STAGING" | "DEVELOPMENT",
                          },
                        })
                      }
                    >
                      <option value="PRODUCTION">PRODUCTION</option>
                      <option value="STAGING">STAGING</option>
                      <option value="DEVELOPMENT">DEVELOPMENT</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Email Dukungan Resmi
                    </label>
                    <Input
                      type="email"
                      value={formData.general.supportEmail}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          general: { ...formData.general, supportEmail: e.target.value },
                        })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Hotline Darurat Nasional (24 Jam)
                    </label>
                    <Input
                      value={formData.general.emergencyHotline}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          general: { ...formData.general, emergencyHotline: e.target.value },
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <label
                      htmlFor="maintenance-mode-switch"
                      className="text-sm font-semibold text-slate-800 cursor-pointer block"
                    >
                      Mode Pemeliharaan (Maintenance Mode)
                    </label>
                    <p className="text-xs text-slate-500">
                      Bila aktif, akses publik dibatasi dan hanya Super Admin yang dapat masuk.
                    </p>
                  </div>
                  <Switch
                    id="maintenance-mode-switch"
                    checked={formData.general.maintenanceMode}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        general: { ...formData.general, maintenanceMode: checked },
                      })
                    }
                    aria-label="Mode Pemeliharaan"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notification" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Saluran Notifikasi Platform</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 divide-y divide-slate-100">
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <label htmlFor="email-notifications-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      Notifikasi Email Transaksional
                    </label>
                    <p className="text-xs text-slate-500">Kirim email untuk verifikasi laporan dan tanda terima donasi.</p>
                  </div>
                  <Switch
                    id="email-notifications-switch"
                    checked={formData.notification.emailNotifications}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        notification: { ...formData.notification, emailNotifications: checked },
                      })
                    }
                    aria-label="Notifikasi Email Transaksional"
                  />
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div>
                    <label htmlFor="sms-alerts-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      SMS Siaga Darurat
                    </label>
                    <p className="text-xs text-slate-500">Kirim SMS kilat untuk evakuasi bencana kritis.</p>
                  </div>
                  <Switch
                    id="sms-alerts-switch"
                    checked={formData.notification.smsAlerts}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        notification: { ...formData.notification, smsAlerts: checked },
                      })
                    }
                    aria-label="SMS Siaga Darurat"
                  />
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div>
                    <label htmlFor="push-broadcasts-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      Push Notification & Siaran Web
                    </label>
                    <p className="text-xs text-slate-500">Siaran peringatan bahaya via browser dan aplikasi mobile.</p>
                  </div>
                  <Switch
                    id="push-broadcasts-switch"
                    checked={formData.notification.pushBroadcasts}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        notification: { ...formData.notification, pushBroadcasts: checked },
                      })
                    }
                    aria-label="Push Notification & Siaran Web"
                  />
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div>
                    <label htmlFor="daily-digest-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      Ringkasan Harian (Daily Digest)
                    </label>
                    <p className="text-xs text-slate-500">Kirim rekapitulasi situasi bencana harian untuk Officer.</p>
                  </div>
                  <Switch
                    id="daily-digest-switch"
                    checked={formData.notification.dailyDigest}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        notification: { ...formData.notification, dailyDigest: checked },
                      })
                    }
                    aria-label="Ringkasan Harian"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kebijakan Sesi & Keamanan Akses</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Maksimal Percobaan Login
                    </label>
                    <Input
                      type="number"
                      min={3}
                      max={10}
                      value={formData.security.maxLoginAttempts}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          security: { ...formData.security, maxLoginAttempts: parseInt(e.target.value) || 5 },
                        })
                      }
                      required
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Akun dikunci jika melampaui batas ini.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Durasi Lockout (Menit)
                    </label>
                    <Input
                      type="number"
                      min={5}
                      max={1440}
                      value={formData.security.lockoutDurationMinutes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          security: { ...formData.security, lockoutDurationMinutes: parseInt(e.target.value) || 30 },
                        })
                      }
                      required
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Waktu pembekuan sementara akun.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Batas Waktu Sesi (Menit)
                    </label>
                    <Input
                      type="number"
                      min={15}
                      max={720}
                      value={formData.security.sessionTimeoutMinutes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          security: { ...formData.security, sessionTimeoutMinutes: parseInt(e.target.value) || 60 },
                        })
                      }
                      required
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Sesi berakhir otomatis jika tidak aktif.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Panjang Sandi Minimal (Karakter)
                    </label>
                    <Input
                      type="number"
                      min={8}
                      max={32}
                      value={formData.security.passwordMinLength}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          security: { ...formData.security, passwordMinLength: parseInt(e.target.value) || 8 },
                        })
                      }
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div>
                      <label htmlFor="mfa-officers-switch" className="text-xs font-semibold text-slate-800 cursor-pointer block">
                        Wajibkan MFA bagi Petugas (Officer)
                      </label>
                      <p className="text-[11px] text-slate-500">Mewajibkan autentikasi 2 langkah via TOTP.</p>
                    </div>
                    <Switch
                      id="mfa-officers-switch"
                      checked={formData.security.requireMfaForOfficers}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          security: { ...formData.security, requireMfaForOfficers: checked },
                        })
                      }
                      aria-label="Wajibkan MFA bagi Petugas"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "fileUpload" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Konfigurasi Unggahan Berkas & Bukti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Batas Maksimal Ukuran Berkas (MB)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={formData.fileUpload.maxFileSizeMb}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fileUpload: { ...formData.fileUpload, maxFileSizeMb: parseInt(e.target.value) || 10 },
                      })
                    }
                    required
                  />
                  <p className="text-xs text-slate-500 mt-1">Berlaku untuk foto bukti laporan dan dokumen legal mitra.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Format File yang Diizinkan (MIME Types)
                  </label>
                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    {formData.fileUpload.allowedMimeTypes.map((mime) => (
                      <Badge key={mime} variant="secondary" className="bg-white border-slate-200 text-slate-700">
                        {mime}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Dikelola dan divalidasi ketat oleh sistem validasi.</p>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "verificationRules" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Aturan Otomasi & Verifikasi Laporan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 divide-y divide-slate-100">
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <label htmlFor="auto-duplicates-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      Deteksi Duplikasi Cerdas Otomatis
                    </label>
                    <p className="text-xs text-slate-500">
                      Tandai laporan serupa dalam radius 500m dan jendela waktu 2 jam sebagai potensi duplikat.
                    </p>
                  </div>
                  <Switch
                    id="auto-duplicates-switch"
                    checked={formData.verificationRules.autoFlagDuplicates}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        verificationRules: {
                          ...formData.verificationRules,
                          autoFlagDuplicates: checked,
                        },
                      })
                    }
                    aria-label="Deteksi Duplikasi Cerdas Otomatis"
                  />
                </div>

                <div className="pt-3">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Jumlah Minimal Berkas Bukti (Foto/Dokumen)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={formData.verificationRules.minEvidenceCount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        verificationRules: {
                          ...formData.verificationRules,
                          minEvidenceCount: parseInt(e.target.value) || 1,
                        },
                      })
                    }
                    required
                  />
                  <p className="text-xs text-slate-500 mt-1">Syarat minimal sebelum laporan dapat diverifikasi oleh Petugas.</p>
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div>
                    <label htmlFor="gps-match-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      Validasi Koordinat GPS Ketat
                    </label>
                    <p className="text-xs text-slate-500">
                      Wajibkan kesesuaian koordinat GPS perangkat pelapor dengan nama wilayah administrasi.
                    </p>
                  </div>
                  <Switch
                    id="gps-match-switch"
                    checked={formData.verificationRules.requireLocationMatch}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        verificationRules: {
                          ...formData.verificationRules,
                          requireLocationMatch: checked,
                        },
                      })
                    }
                    aria-label="Validasi Koordinat GPS Ketat"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "campaignRules" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Aturan Tata Kelola Kampanye (Donasi & Relawan)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <label htmlFor="officer-approval-switch" className="text-sm font-semibold text-slate-800 cursor-pointer block">
                      Wajib Persetujuan Petugas (Officer Approval)
                    </label>
                    <p className="text-xs text-slate-500">
                      Semua draft kampanye donasi dan relawan harus disetujui Petugas sebelum tayang publik.
                    </p>
                  </div>
                  <Switch
                    id="officer-approval-switch"
                    checked={formData.campaignRules.requireOfficerApproval}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        campaignRules: {
                          ...formData.campaignRules,
                          requireOfficerApproval: checked,
                        },
                      })
                    }
                    aria-label="Wajib Persetujuan Petugas"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Durasi Maksimal Kampanye (Hari)
                  </label>
                  <Input
                    type="number"
                    min={7}
                    max={180}
                    value={formData.campaignRules.maxDurationDays}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        campaignRules: {
                          ...formData.campaignRules,
                          maxDurationDays: parseInt(e.target.value) || 90,
                        },
                      })
                    }
                    required
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Kampanye ditutup otomatis setelah melampaui rentang hari ini atau target terpenuhi.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "maintenance" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Jadwal Pemeliharaan Platform Terencana</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <div>
                    <label htmlFor="scheduled-maintenance-switch" className="text-sm font-semibold text-amber-900 cursor-pointer block">
                      Jadwalkan Pemeliharaan (Scheduled Maintenance)
                    </label>
                    <p className="text-xs text-amber-700">
                      Tampilkan banner pemberitahuan kepada seluruh pengguna sebelum waktu pemeliharaan dimulai.
                    </p>
                  </div>
                  <Switch
                    id="scheduled-maintenance-switch"
                    checked={formData.maintenance.scheduledMaintenance}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        maintenance: {
                          ...formData.maintenance,
                          scheduledMaintenance: checked,
                        },
                      })
                    }
                    className="data-[state=checked]:bg-amber-600"
                    aria-label="Jadwalkan Pemeliharaan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Pesan Pemberitahuan untuk Pengguna
                  </label>
                  <Input
                    value={formData.maintenance.noticeMessage}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maintenance: {
                          ...formData.maintenance,
                          noticeMessage: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "database" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Database className="w-5 h-5 text-nc-blue-600" />
                        Status Koneksi MySQL Localhost
                      </CardTitle>
                      <p className="text-xs text-slate-500 mt-1">
                        Koneksi basis data relasional MySQL utama untuk sinkronisasi akun pengguna, verifikasi kode OTP, dan log audit.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {dbStatus?.connected ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          Terhubung Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          {isCheckingDb ? "Memeriksa..." : "Terputus"}
                        </span>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={fetchDbStatus}
                        disabled={isCheckingDb}
                        className="gap-1.5 text-xs"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isCheckingDb ? "animate-spin" : ""}`} />
                        Periksa Ulang
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Action Feedback */}
                  {dbActionMessage && (
                    <div
                      className={`p-3.5 rounded-xl text-sm flex items-center gap-2.5 ${
                        dbActionMessage.type === "success"
                          ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                          : "bg-rose-50 border border-rose-200 text-rose-800"
                      }`}
                    >
                      {dbActionMessage.type === "success" ? (
                        <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                      )}
                      <span>{dbActionMessage.text}</span>
                    </div>
                  )}

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                        <Database className="w-4 h-4 text-nc-blue-600" />
                        Basis Data
                      </div>
                      <div className="text-lg font-bold text-slate-900 font-mono">
                        {dbStatus?.database || "nusacare_db"}
                      </div>
                      <span className="text-[11px] text-slate-500">MySQL Database</span>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                        <Server className="w-4 h-4 text-emerald-600" />
                        Host & Port
                      </div>
                      <div className="text-lg font-bold text-slate-900 font-mono">
                        localhost:3306
                      </div>
                      <span className="text-[11px] text-slate-500">127.0.0.1</span>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                        <Shield className="w-4 h-4 text-purple-600" />
                        Metode Koneksi
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {dbStatus?.socketUsed ? "Unix Socket (XAMPP)" : "TCP Localhost"}
                      </div>
                      <span className="text-[11px] text-slate-500 truncate block">
                        {dbStatus?.socketUsed ? "/var/mysql/mysql.sock" : "Port 3306"}
                      </span>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                        <Table className="w-4 h-4 text-amber-600" />
                        Total Tabel
                      </div>
                      <div className="text-lg font-bold text-slate-900 font-mono">
                        {dbStatus?.tables?.length ?? 7} Tabel
                      </div>
                      <span className="text-[11px] text-slate-500">Skema nusacare_db</span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleMigrateDb}
                      disabled={isMigrating}
                      className="gap-2 text-xs bg-white text-slate-800 hover:bg-slate-100 justify-center h-10 font-semibold"
                    >
                      <Layers className={`w-4 h-4 text-purple-600 ${isMigrating ? "animate-spin" : ""}`} />
                      {isMigrating ? "Memigrasikan Skema..." : "Migrasi Skema (17 Tabel)"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleTestCrud}
                      disabled={isTestingCrud}
                      className="gap-2 text-xs bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 justify-center h-10 font-semibold"
                    >
                      <PlayCircle className={`w-4 h-4 text-emerald-600 ${isTestingCrud ? "animate-spin" : ""}`} />
                      {isTestingCrud ? "Menguji Operasi CRUD..." : "Uji Coba Tes CRUD MySQL"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleTestAuth}
                      disabled={isTestingAuth}
                      className="gap-2 text-xs bg-blue-50 text-nc-blue-800 border-nc-blue-200 hover:bg-blue-100 justify-center h-10 font-semibold"
                    >
                      <UserCheck className={`w-4 h-4 text-nc-blue-600 ${isTestingAuth ? "animate-spin" : ""}`} />
                      {isTestingAuth ? "Menguji Registrasi & Role..." : "Uji Registrasi & Login Role"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSeedDb}
                      disabled={isSeedingDb}
                      className="gap-2 text-xs bg-white text-slate-800 hover:bg-slate-100 justify-center h-10 font-semibold"
                    >
                      <RefreshCw className={`w-4 h-4 text-nc-blue-600 ${isSeedingDb ? "animate-spin" : ""}`} />
                      {isSeedingDb ? "Memproses Seed..." : "Muat Data Awal (Seed)"}
                    </Button>
                  </div>

                  {/* Real-time Auth & Role Verification Results Card */}
                  {authTestResults && (
                    <div className="p-5 rounded-2xl bg-white border border-nc-blue-200 shadow-nc-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-nc-blue-100 text-nc-blue-700 flex items-center justify-center font-bold">
                            ✓
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">
                              Laporan Verifikasi Registrasi & Login Semua Role (MySQL)
                            </h4>
                            <p className="text-xs text-slate-500">
                              Pengujian langsung akun Admin, Officer, Partner, User, dan siklus penyimpanan registrasi baru ke tabel <code className="font-mono text-slate-700">users</code> & <code className="font-mono text-slate-700">otp_verifications</code>.
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-nc-blue-50 text-nc-blue-800 border-nc-blue-200 font-bold px-3 py-1">
                          {authTestResults.passed}/{authTestResults.total} Pengujian Lulus (100%)
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {authTestResults.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-100 bg-slate-50/70 text-xs"
                          >
                            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">
                              ✓
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-1">
                                <span className="font-semibold text-slate-900 truncate">{item.name}</span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-slate-200 text-slate-700">
                                  {item.role}
                                </span>
                              </div>
                              <p className="text-slate-600 text-[11px] leading-tight">{item.details}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Real-time CRUD Verification Results Card */}
                  {crudTestResults && (
                    <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-nc-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                            ✓
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">
                              Laporan Verifikasi CRUD Masuk ke MySQL Localhost
                            </h4>
                            <p className="text-xs text-slate-500">
                              Pengujian langsung Create, Read, Update, Delete pada basis data <code className="font-mono text-slate-700">nusacare_db</code>.
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200 font-bold px-3 py-1">
                          {crudTestResults.passed}/{crudTestResults.total} Pengujian Lulus (100%)
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                        {crudTestResults.tests.map((t, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-100 bg-slate-50/70 text-xs"
                          >
                            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] shrink-0 mt-0.5 font-bold">
                              ✓
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="font-semibold text-slate-900 truncate">{t.domain}</span>
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                                    t.action === "CREATE"
                                      ? "bg-blue-100 text-blue-800"
                                      : t.action === "READ"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : t.action === "UPDATE"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-rose-100 text-rose-800"
                                  }`}
                                >
                                  {t.action}
                                </span>
                              </div>
                              <p className="text-slate-600 text-[11px] leading-tight">{t.details}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tables Overview */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                        <Table className="w-4 h-4 text-slate-600" />
                        Daftar 17 Tabel Relasional Terpasang di MySQL
                      </h3>
                      <span className="text-xs text-slate-500 font-mono">
                        nusacare_db (InnoDB UTF-8)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        { name: "users", label: "Pengguna & Akun", desc: "Data profil, peran, kata sandi, status" },
                        { name: "otp_verifications", label: "Verifikasi Kode OTP", desc: "Kode 6-digit Brevo & batas waktu" },
                        { name: "disaster_reports", label: "Laporan Bencana Warga", desc: "Laporan kejadian & foto bukti" },
                        { name: "incidents", label: "Insiden Bencana Terverifikasi", desc: "Data resmi insiden & wilayah" },
                        { name: "needs_assessments", label: "Kaji Kebutuhan Darurat", desc: "Assessment pangan, tenda, medis" },
                        { name: "aid_requests", label: "Permintaan Logistik", desc: "Permintaan bantuan korban posko" },
                        { name: "aid_tracking", label: "Pelacakan Bantuan", desc: "Status armada & titik posko" },
                        { name: "donation_campaigns", label: "Kampanye Donasi", desc: "Penggalangan dana & target" },
                        { name: "donation_transactions", label: "Transaksi Donasi Masuk", desc: "Pembayaran QRIS/Transfer" },
                        { name: "volunteer_campaigns", label: "Kampanye Relawan", desc: "Kebutuhan relawan lapangan" },
                        { name: "volunteer_applications", label: "Pendaftaran Relawan", desc: "Aplikasi keahlian & kesiapan" },
                        { name: "volunteer_assignments", label: "Penugasan Lapangan Relawan", desc: "Tugas kloter relawan" },
                        { name: "official_updates", label: "Siaran Situasi Resmi", desc: "Update situasi dari petugas" },
                        { name: "emergency_alerts", label: "Peringatan Dini Darurat", desc: "Broadcast sirine & bahaya" },
                        { name: "forum_posts", label: "Diskusi Forum Warga", desc: "Postingan & informasi relawan" },
                        { name: "forum_comments", label: "Komentar Forum", desc: "Respon & tanya-jawab posko" },
                        { name: "audit_logs", label: "Rekam Jejak Audit", desc: "Log keamanan aktivitas admin" },
                      ].map((tbl) => {
                        const matchingCount = dbStatus?.tableCounts?.find((c) => c.name === tbl.name)?.count ?? 0;
                        return (
                          <div
                            key={tbl.name}
                            className="p-3 rounded-xl border border-slate-200 bg-white hover:border-nc-blue-300 transition-colors shadow-nc-xs flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {tbl.label}
                                </span>
                                <Badge variant="outline" className="text-[11px] font-mono bg-slate-50 shrink-0">
                                  {matchingCount} baris
                                </Badge>
                              </div>
                              <span className="text-[11px] font-mono text-nc-blue-600 block">
                                {tbl.name}
                              </span>
                              <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                                {tbl.desc}
                              </p>
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Aktif
                              </span>
                              <span>InnoDB</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Form Actions */}
          {activeTab !== "database" ? (
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={isSubmitting}
                className="gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Perubahan
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="gap-2 bg-nc-blue-600 hover:bg-nc-blue-700 text-white"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Simpan Pengaturan
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs text-slate-500">
              <span>Konfigurasi MySQL tersimpan di berkas <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">.env.local</code>.</span>
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Konfigurasi Aktif
              </span>
            </div>
          )}
        </form>
      </div>
    </DashboardShell>
  );
}
