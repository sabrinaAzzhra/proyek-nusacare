import { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Lupa Password — NusaCare",
  description: "Pulihkan akses ke akun NusaCare Anda",
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <ForgotPasswordForm />
    </div>
  );
}
