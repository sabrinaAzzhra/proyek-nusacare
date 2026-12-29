"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  User,
  LogOut,
  CheckCircle2,
  ShieldCheck,
  HeartHandshake,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Save,
  Award,
  Clock,
  Briefcase,
} from "lucide-react";

export default function UserProfilePage() {
  const router = useRouter();
  const { user, logout, role } = useAuth();

  const [name, setName] = useState(user?.name || "User");
  const [email] = useState(user?.email || "user@nusacare.id");
  const [phone, setPhone] = useState(user?.phone || "081234567890");
  const [profileArea, setProfileArea] = useState(user?.profileArea || "Kabupaten Bandung, Jawa Barat");

  // Volunteer Profile Foundation (Section M & PRD Section 21)
  const [skills, setSkills] = useState(
    user?.volunteerProfile?.skills?.join(", ") || "Pertolongan Pertama (P3K), Evakuasi Medis, Dapur Umum"
  );
  const [availability, setAvailability] = useState(
    user?.volunteerProfile?.availability || "Akhir pekan dan panggilan tanggap darurat 24 jam"
  );
  const [experience, setExperience] = useState(
    user?.volunteerProfile?.experience || "Pernah bertugas di posko banjir Dayeuhkolot 2024 dan gempa Cianjur."
  );

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <MobileShell title="Profil Pengguna">
      <div className="space-y-4 pb-16 text-left">
        {/* Profile Hero Header Card */}
        <div className="relative overflow-hidden rounded-3xl border border-nc-border/80 bg-gradient-to-br from-purple-50/80 via-white to-pink-50/40 p-6 text-center shadow-xs">
          <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-nc-purple-400/10 blur-xl" />
          <div className="pointer-events-none absolute -left-6 -bottom-6 h-32 w-32 rounded-full bg-nc-pink-400/10 blur-xl" />

          {/* Avatar with gradient ring */}
          <div className="relative mx-auto mb-3.5 flex h-20 w-20 items-center justify-center rounded-full bg-nc-gradient p-1 shadow-md shadow-pink-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-nc-purple-600">
              <User className="h-10 w-10 text-nc-purple-600" />
            </div>
            <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs ring-2 ring-white">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
          </div>

          <h1 className="text-xl font-black tracking-tight text-nc-navy">{name}</h1>
          <p className="mt-0.5 text-xs font-medium text-nc-gray flex items-center justify-center gap-1">
            <Mail className="h-3 w-3 text-slate-400" />
            {email}
          </p>

          <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
            <Badge variant="purple" size="sm" className="font-extrabold uppercase px-2.5 py-0.5 shadow-2xs">
              Role: {role}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Akun Aktif
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-700">
              <Sparkles className="h-3 w-3 text-blue-500" />
              Warga Tanggap Bencana
            </span>
          </div>
        </div>

        {isSaved && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800 shadow-xs"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Profil berhasil diperbarui dan tersimpan di sistem.</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Section 1: Informasi Personal */}
          <Card className="space-y-3.5 border border-nc-border/80 p-5 rounded-2xl shadow-xs bg-white">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2.5">
              <ShieldCheck className="h-4 w-4 text-nc-pink-500" /> Data Pribadi
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="prof-name" className="mb-1 block text-xs font-bold text-nc-navy">
                  Nama Lengkap
                </label>
                <Input
                  id="prof-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-10 text-xs rounded-xl shadow-xs font-semibold"
                />
              </div>

              <div>
                <label htmlFor="prof-email" className="mb-1 block text-xs font-bold text-nc-navy">
                  Alamat Email (Akun)
                </label>
                <Input
                  id="prof-email"
                  value={email}
                  disabled
                  className="h-10 text-xs rounded-xl bg-slate-50 text-nc-gray font-medium cursor-not-allowed border-slate-200"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="mb-1 block text-xs font-bold text-nc-navy flex items-center gap-1">
                  <Phone className="h-3 w-3 text-nc-gray" />
                  Nomor Telepon / WhatsApp
                </label>
                <Input
                  id="prof-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 text-xs rounded-xl shadow-xs font-semibold"
                />
              </div>

              <div>
                <label htmlFor="prof-area" className="mb-1 block text-xs font-bold text-nc-navy flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-nc-pink-500" />
                  Wilayah Domisili
                </label>
                <Input
                  id="prof-area"
                  value={profileArea}
                  onChange={(e) => setProfileArea(e.target.value)}
                  className="h-10 text-xs rounded-xl shadow-xs font-semibold"
                />
              </div>
            </div>
          </Card>

          {/* Section 2: Profil Relawan (Foundation) */}
          <Card className="space-y-3.5 border border-nc-border/80 p-5 rounded-2xl shadow-xs bg-white">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-nc-navy flex items-center gap-1.5 border-b border-nc-border/60 pb-2">
                <HeartHandshake className="h-4 w-4 text-nc-blue-500" /> Profil Relawan (Foundation)
              </h2>
              <p className="mt-1.5 text-[11px] text-nc-gray leading-relaxed font-normal">
                Satu akun NusaCare dapat berfungsi untuk pelaporan, donasi, dan relawan tanpa perlu membuat akun terpisah.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="vol-skills" className="mb-1 block text-xs font-bold text-nc-navy flex items-center gap-1">
                  <Award className="h-3 w-3 text-nc-purple-500" />
                  Keahlian / Keterampilan Khusus
                </label>
                <Input
                  id="vol-skills"
                  placeholder="Pisahkan dengan koma (misal: P3K, Dapur Umum, Driver)"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="h-10 text-xs rounded-xl shadow-xs"
                />
              </div>

              <div>
                <label htmlFor="vol-avail" className="mb-1 block text-xs font-bold text-nc-navy flex items-center gap-1">
                  <Clock className="h-3 w-3 text-nc-blue-500" />
                  Ketersediaan Waktu
                </label>
                <Input
                  id="vol-avail"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="h-10 text-xs rounded-xl shadow-xs"
                />
              </div>

              <div>
                <label htmlFor="vol-exp" className="mb-1 block text-xs font-bold text-nc-navy flex items-center gap-1">
                  <Briefcase className="h-3 w-3 text-amber-500" />
                  Riwayat Pengalaman Lapangan
                </label>
                <Textarea
                  id="vol-exp"
                  rows={2}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="text-xs rounded-xl shadow-xs resize-none"
                />
              </div>
            </div>
          </Card>

          {/* Primary Save Button */}
          <Button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 text-white font-bold h-11 text-xs sm:text-sm shadow-md shadow-pink-500/25 transition-all hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Simpan Perubahan Profil</span>
          </Button>
        </form>

        {/* Logout */}
        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            className="w-full rounded-xl border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 h-10 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar dari Akun (Logout)</span>
          </Button>
        </div>
      </div>
    </MobileShell>
  );
}
