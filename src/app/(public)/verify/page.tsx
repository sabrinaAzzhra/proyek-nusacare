import { Metadata } from "next";
import { Suspense } from "react";
import { VerifyOtpForm } from "@/features/auth/components/VerifyOtpForm";
import { LoadingScreen } from "@/components/feedback/LoadingScreen";

export const metadata: Metadata = {
  title: "Verifikasi OTP — NusaCare",
  description: "Verifikasi kode OTP akun NusaCare Anda",
};

export default function VerifyPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <Suspense fallback={<LoadingScreen text="Memuat halaman verifikasi..." />}>
        <VerifyOtpForm />
      </Suspense>
    </div>
  );
}
