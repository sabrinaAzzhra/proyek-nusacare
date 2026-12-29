"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { AlertCircle, CheckCircle2, Lock, ArrowLeft } from "lucide-react";

export function ForgotPasswordForm() {
  const [step, setStep] = useState<"identity" | "verify" | "newPassword" | "success">("identity");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIdentitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Masukkan email akun Anda.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep("verify");
    }, 600);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== "123456" && otp !== "888888") {
      setError("Kode OTP salah. Gunakan demo OTP: 123456");
      return;
    }
    setError(null);
    setStep("newPassword");
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep("success");
    }, 600);
  };

  if (step === "success") {
    return (
      <Card className="mx-auto w-full max-w-md border border-nc-border p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-nc-navy">Password Berhasil Diubah</h2>
        <p className="mt-2 text-sm text-nc-gray">
          Silakan masuk kembali dengan password baru Anda.
        </p>
        <div className="mt-6">
          <Link href="/login">
            <Button className="w-full bg-nc-pink-500 text-white hover:bg-nc-pink-600">
              Masuk ke Akun
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-md border border-nc-border p-6 shadow-sm sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-nc-pink-500/10 text-nc-pink-500">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-nc-navy">Pemulihan Password</h1>
        <p className="mt-1 text-sm text-nc-gray">
          {step === "identity" && "Masukkan email terdaftar untuk menerima kode pemulihan"}
          {step === "verify" && `Masukkan kode OTP yang dikirim ke ${email}`}
          {step === "newPassword" && "Tentukan password baru untuk akun Anda"}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {step === "identity" && (
        <form onSubmit={handleIdentitySubmit} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="mb-1 block text-xs font-semibold text-nc-navy">
              Alamat Email Akun
            </label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-nc-pink-500 text-white hover:bg-nc-pink-600"
            isLoading={isSubmitting}
          >
            Kirim Kode Pemulihan
          </Button>
        </form>
      )}

      {step === "verify" && (
        <form onSubmit={handleOtpSubmit} className="space-y-4">
          <div>
            <label htmlFor="forgot-otp" className="mb-1 block text-xs font-semibold text-nc-navy">
              Kode OTP (Demo: 123456)
            </label>
            <Input
              id="forgot-otp"
              type="text"
              maxLength={6}
              placeholder="123456"
              className="text-center font-mono text-lg tracking-widest"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full bg-nc-pink-500 text-white hover:bg-nc-pink-600">
            Lanjut
          </Button>
        </form>
      )}

      {step === "newPassword" && (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-pw" className="mb-1 block text-xs font-semibold text-nc-navy">
              Password Baru
            </label>
            <Input
              id="new-pw"
              type="password"
              placeholder="Minimal 8 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>
          <div>
            <label htmlFor="confirm-new-pw" className="mb-1 block text-xs font-semibold text-nc-navy">
              Ulangi Password Baru
            </label>
            <Input
              id="confirm-new-pw"
              type="password"
              placeholder="Konfirmasi password baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-nc-pink-500 text-white hover:bg-nc-pink-600"
            isLoading={isSubmitting}
          >
            Simpan Password Baru
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-nc-gray hover:text-nc-navy">
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Halaman Masuk
        </Link>
      </div>
    </Card>
  );
}
