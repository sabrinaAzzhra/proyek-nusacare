"use client";

import React, { useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Bell,
  Lock,
  PhoneCall,
  EyeOff,
  Accessibility,
  CheckCircle2,
  Settings,
  Sparkles,
  Save,
  KeyRound,
  UserCheck,
  Phone,
} from "lucide-react";

export default function UserSettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [smsEmergency, setSmsEmergency] = useState(true);

  const [emergencyContactName, setEmergencyContactName] = useState("Budi Santoso");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("081298765432");

  const [hidePhoneInForum, setHidePhoneInForum] = useState(true);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage("Pengaturan preferensi berhasil disimpan.");
    setTimeout(() => setSavedMessage(null), 3000);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    setSavedMessage("Kata sandi berhasil diperbarui.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => setSavedMessage(null), 3000);
  };

  return (
    <MobileShell title="Pengaturan">
      <div className="space-y-4 text-left pb-16">
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-nc-border/80 bg-gradient-to-br from-purple-50/80 via-white to-pink-50/40 p-5 sm:p-6 shadow-xs">
          <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-nc-purple-400/10 blur-xl" />
          <div className="flex items-start gap-3 relative z-10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-nc-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/20">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-100/80 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-nc-purple-700">
                <Sparkles className="h-2.5 w-2.5" /> Preferensi Sistem
              </span>
              <h1 className="mt-1 text-lg sm:text-xl font-black tracking-tight text-nc-navy">
                Pengaturan Akun & Preferensi
              </h1>
              <p className="mt-0.5 text-xs text-nc-gray leading-relaxed font-normal">
                Sesuaikan preferensi peringatan darurat, kontak keluarga, privasi forum, dan keamanan akun Anda.
              </p>
            </div>
          </div>
        </div>

        {savedMessage && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800 shadow-xs"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{savedMessage}</span>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-4">
          {/* Section 1: Notifikasi & Peringatan Darurat */}
          <Card className="p-4 sm:p-5 border border-nc-border/80 rounded-2xl shadow-xs space-y-3 bg-white">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2.5">
              <Bell className="h-4 w-4 text-nc-pink-500" /> Preferensi Notifikasi & Peringatan
            </h2>

            <div className="space-y-2">
              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200/60 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={pushAlerts}
                  onChange={(e) => setPushAlerts(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-nc-pink-500 focus:ring-nc-pink-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-nc-navy block">Notifikasi Push Aplikasi</span>
                  <span className="text-[11px] text-nc-gray block mt-0.5 leading-relaxed">
                    Terima pembaruan status laporan bencana, verifikasi, dan status pelacakan bantuan logistik.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200/60 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-nc-pink-500 focus:ring-nc-pink-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-nc-navy block">Pemberitahuan Email</span>
                  <span className="text-[11px] text-nc-gray block mt-0.5 leading-relaxed">
                    Kuitansi tanda terima donasi resmi dan ringkasan penugasan posko relawan.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-rose-100 bg-rose-50/40 hover:bg-rose-50/70 transition-colors cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={smsEmergency}
                  onChange={(e) => setSmsEmergency(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-nc-pink-500 focus:ring-nc-pink-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-nc-navy block">Peringatan Bahaya Darurat (Emergency Alert)</span>
                  <span className="text-[11px] text-nc-gray block mt-0.5 leading-relaxed">
                    Peringatan evakuasi instan saat terjadi bencana tingkat bahaya kritis di dekat wilayah Anda.
                  </span>
                </div>
              </label>
            </div>
          </Card>

          {/* Section 2: Kontak Darurat */}
          <Card className="p-4 sm:p-5 border border-nc-border/80 rounded-2xl shadow-xs space-y-3 bg-white">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2">
                <PhoneCall className="h-4 w-4 text-nc-blue-500" /> Kontak Darurat Kerabat
              </h2>
              <p className="text-[11px] text-nc-gray mt-1 leading-relaxed">
                Nomor yang dapat dihubungi oleh petugas penyelamat jika Anda berada di zona evakuasi bencana.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
              <div>
                <label className="text-xs font-bold text-nc-navy block mb-1 flex items-center gap-1">
                  <UserCheck className="h-3 w-3 text-nc-gray" />
                  Nama Kerabat / Keluarga
                </label>
                <Input
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder="Nama kerabat"
                  className="h-10 text-xs rounded-xl shadow-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-nc-navy block mb-1 flex items-center gap-1">
                  <Phone className="h-3 w-3 text-nc-gray" />
                  Nomor Telepon / WhatsApp
                </label>
                <Input
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  placeholder="08..."
                  className="h-10 text-xs rounded-xl shadow-xs font-semibold"
                />
              </div>
            </div>
          </Card>

          {/* Section 3: Privasi & Data Publik */}
          <Card className="p-4 sm:p-5 border border-nc-border/80 rounded-2xl shadow-xs space-y-3 bg-white">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2.5">
              <EyeOff className="h-4 w-4 text-nc-purple-500" /> Privasi & Keamanan Data
            </h2>

            <div className="space-y-2">
              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200/60 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hidePhoneInForum}
                  onChange={(e) => setHidePhoneInForum(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-nc-pink-500 focus:ring-nc-pink-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-nc-navy block">Sembunyikan Nomor Telepon di Forum</span>
                  <span className="text-[11px] text-nc-gray block mt-0.5 leading-relaxed">
                    Nomor kontak Anda tidak akan ditampilkan kepada warga lain dalam diskusi forum komunitas.
                  </span>
                </div>
              </label>
            </div>
          </Card>

          {/* Section 4: Aksesibilitas */}
          <Card className="p-4 sm:p-5 border border-nc-border/80 rounded-2xl shadow-xs space-y-3 bg-white">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2.5">
              <Accessibility className="h-4 w-4 text-nc-blue-600" /> Aksesibilitas UI
            </h2>

            <div className="space-y-2">
              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200/60 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-nc-pink-500 focus:ring-nc-pink-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-nc-navy block">Kurangi Animasi (Reduced Motion)</span>
                  <span className="text-[11px] text-nc-gray block mt-0.5 leading-relaxed">
                    Menghilangkan animasi transisi besar untuk kenyamanan visual dan penghematan daya baterai.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200/60 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-nc-pink-500 focus:ring-nc-pink-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-nc-navy block">Mode Kontras Tinggi</span>
                  <span className="text-[11px] text-nc-gray block mt-0.5 leading-relaxed">
                    Meningkatkan ketajaman batas warna kartu dan tombol agar mudah dibaca di bawah sinar matahari.
                  </span>
                </div>
              </label>
            </div>
          </Card>

          <Button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 text-white font-bold h-11 text-xs sm:text-sm shadow-md shadow-pink-500/25 transition-all hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Simpan Pengaturan</span>
          </Button>
        </form>

        {/* Section 5: Ganti Kata Sandi */}
        <form onSubmit={handleSavePassword} className="space-y-4">
          <Card className="p-4 sm:p-5 border border-nc-border/80 rounded-2xl shadow-xs space-y-3.5 bg-white">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2.5">
              <Lock className="h-4 w-4 text-nc-pink-500" /> Ganti Kata Sandi
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-nc-navy block mb-1">Kata Sandi Saat Ini</label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="h-10 text-xs rounded-xl shadow-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-nc-navy block mb-1">Kata Sandi Baru</label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    required
                    className="h-10 text-xs rounded-xl shadow-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-nc-navy block mb-1">Konfirmasi Kata Sandi Baru</label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    required
                    className="h-10 text-xs rounded-xl shadow-xs"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              variant="outline"
              className="w-full rounded-xl border-slate-200 text-nc-navy hover:bg-slate-50 font-bold h-10 text-xs shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-nc-blue-500" />
              <span>Perbarui Kata Sandi</span>
            </Button>
          </Card>
        </form>
      </div>
    </MobileShell>
  );
}
