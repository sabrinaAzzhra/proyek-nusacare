import { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar Akun — NusaCare",
  description: "Daftarkan diri Anda dalam ekosistem tanggap darurat bencana NusaCare",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <RegisterForm />
    </div>
  );
}
