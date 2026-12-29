"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { mockStore } from "@/lib/data/mockStore";

export function RegisterForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.name.trim()) {
      errs.name = "Nama lengkap wajib diisi.";
    }

    if (!formData.email.trim()) {
      errs.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = "Format email tidak valid.";
    }

    if (!formData.phone.trim()) {
      errs.phone = "Nomor telepon wajib diisi.";
    } else if (!/^[0-9+]{10,14}$/.test(formData.phone)) {
      errs.phone = "Nomor telepon harus berupa angka (10-14 digit).";
    }

    if (!formData.password) {
      errs.password = "Password wajib diisi.";
    } else if (formData.password.length < 8) {
      errs.password = "Password minimal 8 karakter.";
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = "Konfirmasi password tidak cocok.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) return;

    // Check duplicate simulation
    const normalizedEmail = formData.email.trim().toLowerCase();
    const existingUser = typeof window !== "undefined" ? mockStore.getAdminUserByEmail(normalizedEmail) : null;
    if (existingUser && existingUser.status === "ACTIVE") {
      setGeneralError("Email sudah terdaftar. Silakan gunakan email lain atau masuk.");
      return;
    }
    if (formData.email.toLowerCase() === "existing@nusacare.id") {
      setGeneralError("Email sudah terdaftar. Silakan gunakan email lain atau masuk.");
      return;
    }
    if (formData.phone === "081111111111") {
      setGeneralError("Nomor telepon sudah terdaftar pada akun lain.");
      return;
    }

    setIsSubmitting(true);

    // Save pending registration into database (will be deleted if OTP is not entered/verified)
    if (typeof window !== "undefined") {
      try {
        mockStore.addOrUpdatePendingUser({
          name: formData.name,
          email: normalizedEmail,
          phone: formData.phone,
        });
      } catch {
        // safe fallback
      }
    }

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (data && !data.success) {
        setGeneralError(data.message || "Gagal mengirimkan kode OTP ke email.");
        setIsSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        if (data?.devOtp) {
          sessionStorage.setItem("nc_dev_otp", data.devOtp);
        } else {
          sessionStorage.removeItem("nc_dev_otp");
        }
      }
    } catch {
      // Fallback for offline or test environment without live HTTP server
      console.warn("Could not reach /api/auth/send-otp, using offline fallback");
    }

    if (typeof window !== "undefined") {
      sessionStorage.setItem("nc_pending_reg", JSON.stringify(formData));
    }

    setIsSubmitting(false);
    setIsSuccess(true);

    setTimeout(() => {
      router.push("/verify?email=" + encodeURIComponent(formData.email));
    }, 1200);
  };

  if (isSuccess) {
    return (
      <Card className="mx-auto w-full max-w-md border border-nc-border p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-nc-navy">Akun Berhasil Didaftarkan</h2>
        <p className="mt-2 text-sm text-nc-gray">
          Kode verifikasi (OTP) telah dikirimkan ke <strong>{formData.email}</strong>. Mengalihkan ke halaman verifikasi...
        </p>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-md border border-nc-border p-6 shadow-sm sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex justify-center">
          <Logo size="lg" variant="card" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-nc-navy">Daftar Akun Baru</h1>
        <p className="mt-1 text-sm text-nc-gray">
          Bergabung dalam jaringan tanggap darurat bencana NusaCare
        </p>
      </div>

      {generalError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{generalError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-nc-navy">
            Nama Lengkap <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <Input
            id="reg-name"
            placeholder="Contoh: Sabrina Azzahra"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={isSubmitting}
            required
            error={errors.name}
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-nc-navy">
            Alamat Email <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <Input
            id="reg-email"
            type="email"
            placeholder="nama@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={isSubmitting}
            required
            error={errors.email}
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className="mb-1 block text-xs font-semibold text-nc-navy">
            Nomor Telepon / WhatsApp <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <Input
            id="reg-phone"
            type="tel"
            placeholder="081234567890"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={isSubmitting}
            required
            error={errors.phone}
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-nc-navy">
            Password <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <Input
            id="reg-password"
            type="password"
            placeholder="Minimal 8 karakter"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            disabled={isSubmitting}
            required
            error={errors.password}
          />
        </div>

        <div>
          <label htmlFor="reg-confirm-password" className="mb-1 block text-xs font-semibold text-nc-navy">
            Konfirmasi Password <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <Input
            id="reg-confirm-password"
            type="password"
            placeholder="Ulangi password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            disabled={isSubmitting}
            required
            error={errors.confirmPassword}
          />
        </div>

        <Button
          type="submit"
          className="w-full bg-nc-pink-500 text-white hover:bg-nc-pink-600"
          isLoading={isSubmitting}
        >
          Lanjut ke Verifikasi OTP
        </Button>

        <p className="text-center text-xs text-nc-gray">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-nc-blue-500 hover:underline">
            Masuk di sini
          </Link>
        </p>
      </form>
    </Card>
  );
}
