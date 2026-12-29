import { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk ke Akun — NusaCare",
  description: "Masuk ke portal tanggap bencana NusaCare",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <LoginForm />
    </div>
  );
}
